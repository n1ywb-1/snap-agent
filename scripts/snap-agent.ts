#!/usr/bin/env node
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { Agent, setGlobalDispatcher } from 'undici';

setGlobalDispatcher(
  new Agent({
    headersTimeout: 30 * 60 * 1000,
    bodyTimeout: 15 * 60 * 1000,
  })
);

const execFileAsync = promisify(execFile);
const __dirname = dirname(fileURLToPath(import.meta.url));

interface AgentOptions {
  ollamaUrl: string;
  model: string;
  think: boolean;
  schemaPath: string;
  templatePath: string;
  manifestPath: string | null;
  jingBin: string;
  gateScript: string;
  maxRetries: number;
  outPath: string;
}

interface OllamaGenerateResponse {
  response?: string;
  context?: number[];
  error?: string;
}

interface GateRunResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

const SYSTEM_PROMPT = [
  "You are a Snap! XML generator.",
  "Emit ONLY a single valid Snap! <project>...</project> XML document.",
  "Do NOT include markdown code fences, explanations, or prose outside the XML.",
  "Use valid Snap! selectors, scopes (stage vs sprite), variable declarations, and input arities.",
].join(" ");

function parseArgs(argv: string[]): AgentOptions {
  let ollamaUrl = "http://127.0.0.1:11434";
  let model = "qwen2.5-coder:1.5b";
  let think = false;
  let schemaPath = "snap.rnc";
  let templatePath = "template.xml";
  let manifestPath: string | null = "snap-10.manifest.json";
  let jingBin = "jing";
  let gateScript = resolve(__dirname, "snap-gate.ts");
  let maxRetries = 3;
  let outPath = "generated-project.xml";

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg) continue;
    if (arg === "--ollama") ollamaUrl = (argv[++i] ?? ollamaUrl).replace(/\/+$/, "");
    else if (arg === "--model") model = argv[++i] ?? model;
    else if (arg === "--think") think = true;
    else if (arg === "--nothink") think = false;
    else if (arg === "--schema") schemaPath = argv[++i] ?? schemaPath;
    else if (arg === "--template") templatePath = argv[++i] ?? templatePath;
    else if (arg === "--manifest") manifestPath = argv[++i] ?? null;
    else if (arg === "--no-manifest") manifestPath = null;
    else if (arg === "--jing") jingBin = argv[++i] ?? jingBin;
    else if (arg === "--gate") gateScript = resolve(argv[++i] ?? gateScript);
    else if (arg === "--retries") maxRetries = Number.parseInt(argv[++i] ?? "3", 10);
    else if (arg === "--out") outPath = argv[++i] ?? outPath;
    else throw new Error(`Unknown argument: ${arg}`);
  }

  return {
    ollamaUrl,
    model,
    schemaPath,
    templatePath,
    manifestPath,
    jingBin,
    gateScript,
    maxRetries: Number.isFinite(maxRetries) && maxRetries >= 0 ? maxRetries : 3,
    outPath,
    think
  };
}

function extractXml(raw: string): string {
  const trimmed = raw.trim();
  const fenced = /^```(?:xml)?\s*\r?\n([\s\S]*?)\r?\n```$/i.exec(trimmed);
  const candidate = fenced?.[1] ? fenced[1].trim() : trimmed;
  const start = candidate.indexOf("<project");
  const end = candidate.lastIndexOf("</project>");
  if (start !== -1 && end !== -1 && end >= start) {
    return candidate.slice(start, end + "</project>".length);
  }
  return candidate;
}

interface OllamaStreamChunk {
  response?: string;
  thinking?: string;
  context?: number[];
  done?: boolean;
  error?: string;
}

function normalizeOllamaUrl(raw: string): string {
  const trimmed = raw.trim();
  const mdMatch = /^\[[^\]]*\]\(([^)]+)\)$/.exec(trimmed);
  const unwrapped = (mdMatch?.[1] ?? trimmed).replace(/\/+$/, "");
  const parsed = new URL(unwrapped);
  return parsed.toString().replace(/\/+$/, "");
}

async function callOllamaGenerate(
  opts: AgentOptions,
  prompt: string,
  context: number[] | undefined
): Promise<{ text: string; context: number[] | undefined }> {
  const baseUrl = normalizeOllamaUrl(opts.ollamaUrl);
  const endpoint = new URL("/api/generate", `${baseUrl}/`);

  const body: Record<string, unknown> = {
    model: opts.model,
    system: SYSTEM_PROMPT
      + "Snap! XML RELAX-NG Compact Schema:\n"
      + "```rnc\n"
      + await readFile(opts.schemaPath, "utf8")
      + "\n```\n"
      + "\n Snap! Function Manifest:\n"
      + "```json\n"
      + await readFile(opts.manifestPath || "", "utf8")
      + "\n```\n"
      + "\n Snap! XML Template:\n"
      + "```xml\n"
      + await readFile(opts.templatePath, "utf8")
      + "\n```\n"
    ,
    prompt,
    stream: true,
    think: opts.think,
    options: {
      temperature: 0.2,
    },
  };
  if (context && context.length > 0) {
    body.context = context;
  }

  // Optional: if you have `undici` installed, pass a dispatcher with headersTimeout: 0
  // to disable undici's headers timeout during slow local 4B cold starts.
  const longAgent = new Agent({
    // headersTimeout: 15 * 60 * 1000, // 15 minutes (use 0 for no limit)
    headersTimeout: 0, // 0 for no limit
    bodyTimeout: 15 * 60 * 1000,    // Max pause between streamed body chunks
  });

  const controller = new AbortController();
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: controller.signal,
  }).catch((err: unknown) => {
    console.trace(err);
    throw err;
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Ollama HTTP ${res.status}: ${errText}`);
  }
  if (!res.body) {
    throw new Error("Ollama response had no body stream");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let fullText = "";
  let finalContext: number[] | undefined = context;

  for (; ;) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    let nlIdx = buffer.indexOf("\n");
    while (nlIdx !== -1) {
      const line = buffer.slice(0, nlIdx).trim();
      buffer = buffer.slice(nlIdx + 1);
      nlIdx = buffer.indexOf("\n");

      if (!line) continue;
      const chunk = JSON.parse(line) as OllamaStreamChunk;
      if (chunk.error) {
        throw new Error(`Ollama error: ${chunk.error}`);
      }
      if (chunk.response) {
        fullText += chunk.response;
        process.stderr.write(chunk.response);
      }
      if (chunk.done) {
        if (chunk.context) finalContext = chunk.context;
        process.stderr.write("\n");
      }
    }
  }

  const tail = buffer.trim();
  if (tail) {
    const chunk = JSON.parse(tail) as OllamaStreamChunk;
    if (chunk.error) throw new Error(`Ollama error: ${chunk.error}`);
    if (chunk.response) {
      fullText += chunk.response;
      process.stderr.write(chunk.response);
    }
    if (chunk.context) finalContext = chunk.context;
  }

  return { text: fullText, context: finalContext };
}

async function runSnapGate(opts: AgentOptions, xmlText: string): Promise<GateRunResult> {
  const workDir = await mkdtemp(join(tmpdir(), "snap-agent-"));
  const xmlFile = join(workDir, "candidate.xml");

  try {
    await writeFile(xmlFile, xmlText, "utf8");

    const args: string[] = [
      opts.gateScript,
      "--schema",
      opts.schemaPath,
      "--jing",
      opts.jingBin,
      "--json",
    ];
    if (opts.manifestPath) {
      args.push("--manifest", opts.manifestPath);
    }
    args.push(xmlFile);

    await execFileAsync(process.execPath, args, {
      timeout: 30_000,
      maxBuffer: 8 * 1024 * 1024,
    });

    return { exitCode: 0, stdout: "", stderr: "" };
  } catch (err: unknown) {
    const e = err as { code?: number; stdout?: string; stderr?: string; message?: string };
    return {
      exitCode: typeof e.code === "number" ? e.code : 1,
      stdout: typeof e.stdout === "string" ? e.stdout : "",
      stderr: typeof e.stderr === "string" ? e.stderr : e.message ?? "",
    };
  } finally {
    await rm(workDir, { recursive: true, force: true }).catch(() => undefined);
  }
}

function buildRepairPrompt(xmlText: string, gate: GateRunResult): string {
  return [
    `Your Snap! XML failed snap-gate (exit code ${gate.exitCode}).`,
    "Fix ONLY the reported syntactic and semantic errors and return ONLY the corrected <project>...</project> XML.",
    "Diagnostics:",
    gate.stderr.trim() || "(no stderr)",
    "Current XML:",
    xmlText,
  ].join("\n\n");
}

async function generateAndGate(
  opts: AgentOptions,
  userPrompt: string,
  initialContext: number[] | undefined
): Promise<{ accepted: boolean; xml: string; context: number[] | undefined; attempts: number }> {
  let context = initialContext;
  let prompt = `Create a Snap! project for: ${userPrompt}`;
  let lastXml = "";

  for (let attempt = 0; attempt <= opts.maxRetries; attempt += 1) {
    const gen = await callOllamaGenerate(opts, prompt, context);
    context = gen.context;
    lastXml = extractXml(gen.text);

    const gate = await runSnapGate(opts, lastXml);
    if (gate.exitCode === 0) {
      await writeFile(opts.outPath, `${lastXml}\n`, "utf8");
      return { accepted: true, xml: lastXml, context, attempts: attempt + 1 };
    }

    process.stderr.write(
      `[attempt ${attempt + 1}/${opts.maxRetries + 1}] snap-gate exit=${gate.exitCode}\n${gate.stderr.trim()}\n`
    );
    prompt = buildRepairPrompt(lastXml, gate);
  }

  return { accepted: false, xml: lastXml, context, attempts: opts.maxRetries + 1 };
}

async function main(): Promise<void> {
  const opts = parseArgs(process.argv.slice(2));
  const rl = createInterface({ input: process.stdin, output: process.stdout });

  process.stdout.write(
    `Snap! agent ready (model=${opts.model}, ollama=${opts.ollamaUrl}, out=${opts.outPath}). Type a prompt or /quit.\n`
  );

  let sessionContext: number[] | undefined;

  try {
    for (; ;) {
      const line = (await rl.question("\nsnap> ")).trim();
      if (!line) continue;
      if (line === "/quit" || line === "/exit") break;
      if (line === "/reset") {
        sessionContext = undefined;
        process.stdout.write("Cleared Ollama session context.\n");
        continue;
      }
      if (line === "/show") {
        const current = await readFile(opts.outPath, "utf8").catch(() => "(no output file yet)");
        process.stdout.write(`${current}\n`);
        continue;
      }

      const result = await generateAndGate(opts, line, sessionContext);
      sessionContext = result.context;

      if (result.accepted) {
        process.stdout.write(`Accepted in ${result.attempts} attempt(s); wrote ${opts.outPath}.\n`);
      } else {
        process.stdout.write(
          `Failed after ${result.attempts} attempt(s). Last candidate not written to ${opts.outPath}.\n`
        );
      }
    }
  } finally {
    rl.close();
  }
}

main().catch((err: unknown) => {
  const msg = err instanceof Error ? err.message : String(err);
  process.stderr.write(`${msg}\n`);
  process.exitCode = 1;
});