import { childExpressions } from "./childExpressions";
import type { Expression } from "./Expression";
import type { Statement } from "./Statement";
import { statementParts } from "./statementParts";

const expandExpression = (expression: Expression): Expression[] => [
  expression,
  ...childExpressions(expression).flatMap(expandExpression),
];

/** Every expression anywhere inside these statements, at any depth. */
export const allExpressions = (statements: Statement[]): Expression[] =>
  statements.flatMap((statement) => {
    const { expressions, bodies } = statementParts(statement);

    return [
      ...expressions.flatMap(expandExpression),
      ...bodies.flatMap(allExpressions),
    ];
  });
