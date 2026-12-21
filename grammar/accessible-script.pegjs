// Accessible Script View syntax grammar
//
// Program tokens are tested in their canonical lowercase form. A production lexer
// performs locale-aware case folding before applying this grammar.

Program = EOL* (ScriptOrDefinition EOL*)* !.

ScriptOrDefinition
  = HatScript
  / CustomDefinition

HatScript = WHEN HatEvent EOL Block END

HatEvent
  = GREEN FLAG CLICKED
  / KEY Name PRESSED
  / THIS SPRITE CLICKED

CustomDefinition
  = TO REPORT? CustomHeader EOL Block END

CustomHeader = CustomName (FirstDefinitionSlot WithDefinitionSlot*)?
FirstDefinitionSlot = (OF / IN / UPTO) Identifier _
WithDefinitionSlot = WITH Identifier _

Block = (Statement EOL+)*

Statement = _ StatementCore

StatementCore
  = ControlStatement
  / VariableStatement
  / ReportStatement
  / StopStatement
  / MoveStatement
  / TurnStatement
  / SayStatement
  / CustomCommand

ControlStatement
  = IfStatement
  / RepeatStatement
  / ForStatement
  / ForeverStatement
  / RepeatUntilStatement

IfStatement
  = IF Expression EOL Block
    (ELSE IF Expression EOL Block)*
    (ELSE EOL Block)?
    END

RepeatStatement = REPEAT Expression EOL Block END

ForStatement = FOR Name FROM Expression TO Expression EOL Block END

ForeverStatement = FOREVER EOL Block END

RepeatUntilStatement = REPEAT UNTIL Expression EOL Block END

VariableStatement
  = SET Name TO Expression
  / CHANGE Name BY Expression

ReportStatement = REPORT Expression

StopStatement = STOP (THIS SCRIPT / ALL)?

MoveStatement = MOVE Expression STEPS

TurnStatement = (TURN RIGHT / TURN LEFT / RIGHT / LEFT) Angle

Angle
  = SpokenFraction TURN
  / Expression DEGREES

SpokenFraction
  = ONE (QUARTER / HALF / THIRD / FULL)
  / THREE QUARTERS

SayStatement = SAY Expression (FOR Expression SECONDS)?

CustomCommand = CustomName CallInputs

CustomCall = CustomName FirstCallSlot WithCallSlot*

CallInputs = (FirstCallSlot WithCallSlot*)?
FirstCallSlot = (OF / IN / UPTO) CallSlotValue
WithCallSlot = WITH CallSlotValue
CallSlotValue
  = NamedCallSlot
  / Primary
NamedCallSlot = Identifier _ Primary

Expression = LogicExpression

LogicExpression = Relation (AND Relation / OR Relation)*

Relation
  = AddExpression
    ((EQUALS / LESS_THAN / GREATER_THAN / NOT_EQUAL) AddExpression)?

AddExpression
  = MultiplyExpression ((PLUS / MINUS) MultiplyExpression)*

MultiplyExpression
  = Primary ((TIMES / DIVIDED_BY / MOD) Primary)*

Primary
  = Number
  / LiteralText
  / ListExpression
  / HigherOrderExpression
  / RingExpression
  / CustomCall
  / VariableReference

Number = $([0-9]+) _

LiteralText = TEXT (!EndTextMarker !EOL .)+ EndText

ListExpression = LIST (Expression (NEXT Expression)*)? END

HigherOrderExpression
  = (KEEP ITEMS / MAP / COMBINE WITH)
    RingExpression FROM Expression

RingExpression = RING (EOL Block / Expression) END

VariableReference = THE? Name

CustomName = Name

Name = NameWord (_ NameWord)* _
NameWord = !ReservedWord Identifier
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
AND = "and" !WordCharacter _
BY = "by" !WordCharacter _
CHANGE = "change" !WordCharacter _
CLICKED = "clicked" !WordCharacter _
COMBINE = "combine" !WordCharacter _
DEGREES = "degrees" !WordCharacter _
DIVIDED_BY = "divided" _ "by" !WordCharacter _
ELSE = _ "else" !WordCharacter _
END = _ "end" !WordCharacter _
EQUALS = "equals" !WordCharacter _
FLAG = "flag" !WordCharacter _
FOR = "for" !WordCharacter _
FOREVER = "forever" !WordCharacter _
FROM = "from" !WordCharacter _
FULL = "full" !WordCharacter _
GREATER_THAN = "greater" _ "than" !WordCharacter _
GREEN = "green" !WordCharacter _
HALF = "half" !WordCharacter _
IF = "if" !WordCharacter _
IN = "in" !WordCharacter _
ITEMS = "items" !WordCharacter _
KEEP = "keep" !WordCharacter _
KEY = "key" !WordCharacter _
LEFT = "left" !WordCharacter _
LESS_THAN = "less" _ "than" !WordCharacter _
LIST = "list" !WordCharacter _
MAP = "map" !WordCharacter _
MINUS = "minus" !WordCharacter _
MOD = "mod" !WordCharacter _
MOVE = "move" !WordCharacter _
NEXT = "next" !WordCharacter _
NOT_EQUAL = "not" _ "equal" _ "to" !WordCharacter _
OF = "of" !WordCharacter _
ONE = "one" !WordCharacter _
OR = "or" !WordCharacter _
PLUS = "plus" !WordCharacter _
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
TIMES = "times" !WordCharacter _
TO = "to" !WordCharacter _
TURN = "turn" !WordCharacter _
UNTIL = "until" !WordCharacter _
UPTO = "up" _ "to" !WordCharacter _
WHEN = "when" !WordCharacter _
WITH = "with" !WordCharacter _

EndText = "end" !WordCharacter _ "text" !WordCharacter _
EndTextMarker = "end" !WordCharacter [ \t]+ "text" !WordCharacter

_ = [ \t]*
EOL = _ ("\r\n" / "\n" / "\r")
