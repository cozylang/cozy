import { CstParser } from "chevrotain";
export declare class MiniParser extends CstParser {
    constructor();
    program: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
    statement: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
    block: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
    varDecl: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
    fnDecl: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
    paramList: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
    ifStmt: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
    whileStmt: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
    returnStmt: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
    exprStmt: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
    expression: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
    assignment: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
    equality: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
    relation: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
    addition: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
    multiplication: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
    unary: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
    call: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
    callSuffix: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
    argList: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
    primary: import("chevrotain").ParserMethod<[], import("chevrotain").CstNode>;
}
//# sourceMappingURL=parser.d.ts.map