// Accessible Script View syntax grammar
//
// Program tokens are tested in their canonical lowercase form. A production lexer
// performs locale-aware case folding before applying this grammar.

{
  const ast = (kind, fields = {}) => ({ kind, ...fields });
  const foldBinary = (head, tail) => tail.reduce(
    (left, [operator, right]) => ast("binary", { operator, left, right }),
    head,
  );
}

Program
  = EOL* scripts:(script:ScriptOrDefinition EOL* { return script; })* !.
  { return scripts; }

ScriptOrDefinition
  = HatScript
  / CustomDefinition

HatScript
  = WHEN event:HatEvent EOL body:Block END
  { return ast("hatScript", { event, body }); }

HatEvent
  = GREEN FLAG CLICKED
  { return ast("greenFlag"); }
  / KEY name:Name PRESSED
  { return ast("keyPressed", { name }); }
  / THIS SPRITE CLICKED
  { return ast("spriteClicked"); }

CustomDefinition
  = TO reporter:REPORT? header:CustomHeader EOL body:Block END
  {
    return ast("definition", {
      name: header.name,
      reporter: reporter !== null,
      inputs: header.inputs,
      body,
    });
  }

CustomHeader
  = name:CustomName
    slots:(first:FirstDefinitionSlot rest:WithDefinitionSlot* {
      return [first, ...rest];
    })?
  {
    return ast("header", {
      name,
      inputs: slots === null ? [] : slots,
    });
  }
FirstDefinitionSlot
  = (OF / IN / UPTO) name:Identifier _
  { return name; }
WithDefinitionSlot
  = WITH name:Identifier _
  { return name; }

Block
  = statements:(statement:Statement EOL+ { return statement; })*
  { return statements; }

Statement = _ statement:StatementCore { return statement; }

StatementCore
  = ControlStatement
  / VariableStatement
  / ReportStatement
  / StopStatement
  / MoveStatement
  / TurnStatement
  / PenStatement
  / SayStatement
  / CustomCommand

ControlStatement
  = IfStatement
  / RepeatStatement
  / ForStatement
  / ForeverStatement
  / RepeatUntilStatement

IfStatement
  = IF condition:Expression EOL thenBody:Block
    elseIfs:(ELSE IF branchCondition:Expression EOL branchBody:Block {
      return ast("ifBranch", {
        condition: branchCondition,
        body: branchBody,
      });
    })*
    elseBody:(ELSE EOL body:Block { return body; })?
    END
  {
    return ast("if", {
      condition,
      thenBody,
      elseIfs,
      elseBody: elseBody === null ? [] : elseBody,
    });
  }

RepeatStatement
  = REPEAT count:Expression EOL body:Block END
  { return ast("repeat", { count, body }); }

ForStatement = FOR variable:Name FROM start:Expression TO end:Expression EOL body:Block END
  { return ast("for", { variable, start, end, body }); }

ForeverStatement = FOREVER EOL Block END

RepeatUntilStatement = REPEAT UNTIL Expression EOL Block END

VariableStatement
  = SET name:Name TO value:Expression
  { return ast("set", { name, value }); }
  / CHANGE name:Name BY value:Expression
  { return ast("change", { name, value }); }

ReportStatement
  = REPORT value:Expression
  { return ast("report", { value }); }

StopStatement
  = STOP scope:(
      THIS SCRIPT { return "this script"; }
    / ALL { return "all"; }
    )?
  { return ast("stop", { scope: scope === null ? "this script" : scope }); }

MoveStatement
  = MOVE distance:Expression STEPS
  { return ast("move", { distance }); }

TurnStatement
  = direction:(
      TURN RIGHT { return "right"; }
    / TURN LEFT { return "left"; }
    / RIGHT { return "right"; }
    / LEFT { return "left"; }
    ) angle:Angle
  { return ast("turn", { direction, angle }); }

PenStatement
  = PEN state:(
      DOWN { return "down"; }
    / UP { return "up"; }
    )
  { return ast("pen", { state }); }

Angle
  = amount:SpokenFraction TURN
  { return ast("angle", { amount, unit: "turn" }); }
  / amount:Expression DEGREES
  { return ast("angle", { amount, unit: "degrees" }); }

SpokenFraction
  = ONE QUARTER { return 0.25; }
  / ONE HALF { return 0.5; }
  / ONE THIRD { return 1 / 3; }
  / ONE FULL { return 1; }
  / THREE QUARTERS
  { return 0.75; }

SayStatement
  = SAY value:Expression
    duration:(FOR seconds:Expression SECONDS { return seconds; })?
  {
    return ast("say", {
      value,
      duration: duration === null ? [] : duration,
    });
  }

CustomCommand = call:CustomCall { return call; }

CustomCall
  = name:CustomName inputs:CallInputs
  { return ast("call", { name, inputs }); }

CallInputs
  = slots:(first:FirstCallSlot rest:WithCallSlot* {
    return [first, ...rest];
  })?
  { return slots === null ? [] : slots; }
FirstCallSlot
  = (OF / IN / UPTO) value:CallSlotValue
  { return value; }
WithCallSlot
  = WITH value:CallSlotValue
  { return value; }
CallSlotValue
  = NamedCallSlot
  / Primary
NamedCallSlot
  = Identifier _ value:Primary
  { return value; }

Expression = LogicExpression

LogicExpression
  = head:Relation
    tail:(
      AND right:Relation { return ["and", right]; }
      / OR right:Relation { return ["or", right]; }
    )*
  { return foldBinary(head, tail); }

Relation
  = left:AddExpression
    tail:(
      op:(EQUALS / LESS_THAN / GREATER_THAN / NOT_EQUAL)
      right:AddExpression
      { return [op, right]; }
    )?
  {
    return tail === null
      ? left
      : ast("binary", { operator: tail[0], left, right: tail[1] });
  }

AddExpression
  = head:MultiplyExpression
    tail:(
      op:(PLUS / MINUS) right:MultiplyExpression
      { return [op, right]; }
    )*
  { return foldBinary(head, tail); }

MultiplyExpression
  = head:Primary
    tail:(
      op:(TIMES / DIVIDED_BY / MOD) right:Primary
      { return [op, right]; }
    )*
  { return foldBinary(head, tail); }

Primary
  = Number
  / LiteralText
  / ListExpression
  / HigherOrderExpression
  / RingExpression
  / CustomCall
  / VariableReference

Number = value:$([0-9]+) _ { return ast("number", { value: Number(value) }); }

LiteralText
  = TEXT value:$((!EndTextMarker !EOL .)+) EndText
  { return ast("text", { value: value.trimEnd() }); }

ListExpression = LIST (Expression (NEXT Expression)*)? END

HigherOrderExpression
  = (KEEP ITEMS / MAP / COMBINE WITH)
    RingExpression FROM Expression

RingExpression = RING (EOL Block / Expression) END

VariableReference
  = prefix:THE? name:Name
  { return ast("variable", { name, explicit: prefix !== null }); }

CustomName = Name

Name
  = first:NameWord rest:(_ word:NameWord { return word; })* _
  { return [first, ...rest].join(" "); }
NameWord = !ReservedWord value:Identifier { return value; }
Identifier = $(WordStart WordContinue*)
WordStart = [A-Za-z_] / [\u0080-\uFFFF]
WordContinue = WordStart / [0-9]
WordCharacter = WordStart / [0-9]

ReservedWord
  = (
      "all"
    / "and"
    / "by"
    / "change"
    / "clicked"
    / "combine"
    / "degrees"
    / "divided"
    / "down"
    / "else"
    / "end"
    / "equals"
    / "flag"
    / "for"
    / "forever"
    / "from"
    / "full"
    / "greater"
    / "green"
    / "half"
    / "if"
    / "in"
    / "items"
    / "keep"
    / "key"
    / "left"
    / "less"
    / "list"
    / "map"
    / "minus"
    / "mod"
    / "move"
    / "next"
    / "not"
    / "of"
    / "one"
    / "or"
    / "pen"
    / "plus"
    / "pressed"
    / "quarter"
    / "quarters"
    / "repeat"
    / "report"
    / "right"
    / "ring"
    / "say"
    / "script"
    / "seconds"
    / "set"
    / "sprite"
    / "steps"
    / "stop"
    / "text"
    / "than"
    / "the"
    / "third"
    / "this"
    / "three"
    / "times"
    / "to"
    / "turn"
    / "until"
    / "up"
    / "when"
    / "with"
    ) !WordCharacter

ALL = "all" !WordCharacter _
AND = "and" !WordCharacter _ { return "and"; }
BY = "by" !WordCharacter _
CHANGE = "change" !WordCharacter _
CLICKED = "clicked" !WordCharacter _
COMBINE = "combine" !WordCharacter _
DEGREES = "degrees" !WordCharacter _
DOWN = "down" !WordCharacter _
DIVIDED_BY = "divided" _ "by" !WordCharacter _ { return "divided by"; }
ELSE = _ "else" !WordCharacter _
END = _ "end" !WordCharacter _
EQUALS = "equals" !WordCharacter _ { return "equals"; }
FLAG = "flag" !WordCharacter _
FOR = "for" !WordCharacter _
FOREVER = "forever" !WordCharacter _
FROM = "from" !WordCharacter _
FULL = "full" !WordCharacter _
GREATER_THAN = "greater" _ "than" !WordCharacter _ { return "greater than"; }
GREEN = "green" !WordCharacter _
HALF = "half" !WordCharacter _
IF = "if" !WordCharacter _
IN = "in" !WordCharacter _
ITEMS = "items" !WordCharacter _
KEEP = "keep" !WordCharacter _
KEY = "key" !WordCharacter _
LEFT = "left" !WordCharacter _
LESS_THAN = "less" _ "than" !WordCharacter _ { return "less than"; }
LIST = "list" !WordCharacter _
MAP = "map" !WordCharacter _
MINUS = "minus" !WordCharacter _ { return "minus"; }
MOD = "mod" !WordCharacter _ { return "mod"; }
MOVE = "move" !WordCharacter _
NEXT = "next" !WordCharacter _
NOT_EQUAL = "not" _ "equal" _ "to" !WordCharacter _ { return "not equal to"; }
OF = "of" !WordCharacter _
ONE = "one" !WordCharacter _
OR = "or" !WordCharacter _ { return "or"; }
PEN = "pen" !WordCharacter _
PLUS = "plus" !WordCharacter _ { return "plus"; }
PRESSED = "pressed" !WordCharacter _
QUARTER = "quarter" !WordCharacter _
QUARTERS = "quarters" !WordCharacter _
REPEAT = "repeat" !WordCharacter _
REPORT = "report" !WordCharacter _
RIGHT = "right" !WordCharacter _
RING = "ring" !WordCharacter _
SAY = "say" !WordCharacter _
SCRIPT = "script" !WordCharacter _
SECONDS = "seconds" !WordCharacter _
SET = "set" !WordCharacter _
SPRITE = "sprite" !WordCharacter _
STEPS = "steps" !WordCharacter _
STOP = "stop" !WordCharacter _
TEXT = "text" !WordCharacter _
THE = "the" !WordCharacter _
THIRD = "third" !WordCharacter _
THIS = "this" !WordCharacter _
THREE = "three" !WordCharacter _
TIMES = "times" !WordCharacter _ { return "times"; }
TO = "to" !WordCharacter _
TURN = "turn" !WordCharacter _
UNTIL = "until" !WordCharacter _
UP = "up" !WordCharacter _
UPTO = "up" _ "to" !WordCharacter _
WHEN = "when" !WordCharacter _
WITH = "with" !WordCharacter _

EndText = "end" !WordCharacter _ "text" !WordCharacter _
EndTextMarker = "end" !WordCharacter [ \t]+ "text" !WordCharacter

_ = [ \t]*
EOL = _ ("\r\n" / "\n" / "\r")
