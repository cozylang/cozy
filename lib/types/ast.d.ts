export type Program = {
    kind: "Program";
    body: Statement[];
};
export type Statement = VarDecl | FnDecl | IfStmt | WhileStmt | ReturnStmt | BlockStmt | ExprStmt;
export type VarDecl = {
    kind: "VarDecl";
    name: string;
    init?: Expression;
};
export type FnDecl = {
    kind: "FnDecl";
    name: string;
    params: string[];
    body: Statement[];
};
export type IfStmt = {
    kind: "IfStmt";
    test: Expression;
    consequent: BlockStmt;
    alternate?: BlockStmt;
};
export type WhileStmt = {
    kind: "WhileStmt";
    test: Expression;
    body: BlockStmt;
};
export type ReturnStmt = {
    kind: "ReturnStmt";
    argument?: Expression;
};
export type BlockStmt = {
    kind: "BlockStmt";
    body: Statement[];
};
export type ExprStmt = {
    kind: "ExprStmt";
    expression: Expression;
};
export type Expression = Identifier | NumberLiteral | StringLiteral | BooleanLiteral | NullLiteral | BinaryExpr | UnaryExpr | AssignmentExpr | CallExpr | FnExpr | ParenExpr;
export type Identifier = {
    kind: "Identifier";
    name: string;
};
export type NumberLiteral = {
    kind: "NumberLiteral";
    value: number;
};
export type StringLiteral = {
    kind: "StringLiteral";
    value: string;
};
export type BooleanLiteral = {
    kind: "BooleanLiteral";
    value: boolean;
};
export type NullLiteral = {
    kind: "NullLiteral";
};
export type BinaryOperator = "==" | "!=" | "<" | "<=" | ">" | ">=" | "+" | "-" | "*" | "/";
export type UnaryOperator = "!" | "+" | "-";
export type BinaryExpr = {
    kind: "BinaryExpr";
    left: Expression;
    op: BinaryOperator;
    right: Expression;
};
export type UnaryExpr = {
    kind: "UnaryExpr";
    op: UnaryOperator;
    argument: Expression;
};
export type AssignmentExpr = {
    kind: "AssignmentExpr";
    name: string;
    value: Expression;
};
export type CallExpr = {
    kind: "CallExpr";
    callee: Expression;
    args: Expression[];
};
export type FnExpr = {
    kind: "FnExpr";
    params: string[];
    body: Statement[];
};
export type ParenExpr = {
    kind: "ParenExpr";
    expression: Expression;
};
//# sourceMappingURL=ast.d.ts.map