import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import peggy from "peggy";

const repositoryRoot = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
);
const grammarPath = join(
  repositoryRoot,
  "grammar",
  "accessible-script.pegjs",
);
const fixturesPath = join(repositoryRoot, "tests");
const grammarSource = await readFile(grammarPath, "utf8");
const parser = peggy.generate(grammarSource);
const validSource = await readFile(
  join(fixturesPath, "grammar-valid.asv"),
  "utf8",
);

parser.parse(validSource);

const invalidFixtures = (await readdir(fixturesPath))
  .filter((name) => name.startsWith("grammar-invalid-") && name.endsWith(".asv"))
  .sort();

if (invalidFixtures.length === 0) {
  throw new Error("No invalid grammar fixtures were found");
}

for (const fixture of invalidFixtures) {
  const source = await readFile(join(fixturesPath, fixture), "utf8");
  let accepted = false;

  try {
    parser.parse(source);
    accepted = true;
  } catch (error) {
    if (
      error?.name !== "SyntaxError"
      || error?.location?.start === undefined
      || error?.location?.end === undefined
    ) {
      throw error;
    }
  }

  if (accepted) {
    throw new Error(`Invalid fixture was accepted: ${fixture}`);
  }
}
