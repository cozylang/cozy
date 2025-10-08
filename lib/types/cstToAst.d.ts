import * as A from "./ast.js";
declare const ToAstVisitor_base: new (...args: any[]) => import("chevrotain").ICstVisitor<any, any>;
export declare class ToAstVisitor extends ToAstVisitor_base {
    constructor();
    program(ctx: any): A.Program;
    statement(ctx: any): A.Statement;
    block(ctx: any): A.BlockStmt;
    varDecl(ctx: any): A.VarDecl;
    fnDecl(ctx: any): A.FnDecl;
    ifStmt(ctx: any): A.IfStmt;
    whileStmt(ctx: any): A.WhileStmt;
    returnStmt(ctx: any): A.ReturnStmt;
    exprStmt(ctx: any): A.ExprStmt;
    expression(ctx: any): A.Expression;
    assignment(ctx: any): A.Expression;
    equality(ctx: any): A.Expression;
    relation(ctx: any): A.Expression;
    addition(ctx: any): A.Expression;
    multiplication(ctx: any): A.Expression;
    unary(ctx: any): A.Expression;
    call(ctx: any): A.Expression;
    callSuffix(ctx: any): A.Expression[];
    argList(ctx: any): A.Expression[];
    primary(ctx: any): A.Expression;
    private _paramList;
}
export {};
//# sourceMappingURL=cstToAst.d.ts.map