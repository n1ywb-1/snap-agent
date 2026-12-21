#include <stdio.h>

#include "accessible-script-parser.c"

int
main(void)
{
    return yyparse() ? 0 : 1;
}
