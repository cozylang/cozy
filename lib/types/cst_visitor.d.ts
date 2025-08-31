import { CstNode, IToken } from 'chevrotain';
declare const BaseCstVisitor: new (...args: any[]) => import("chevrotain").ICstVisitor<any, any>;
declare class ToJsVisitor extends BaseCstVisitor {
    constructor();
    program(ctx: {
        statement?: CstNode[];
    }): string;
    statement(ctx: {
        variableDeclaration?: CstNode[];
        functionDeclaration?: CstNode[];
        expressionStatement?: CstNode[];
    }): string;
    variableDeclaration(ctx: {
        Var: IToken[];
        Identifier: IToken[];
        expression?: CstNode[];
    }): string;
    functionDeclaration(ctx: {
        Fn: IToken[];
        Identifier: IToken[];
        parameterList?: CstNode[];
        body: CstNode[];
    }): string;
    parameterList(ctx: {
        param: IToken[];
    }): string;
    expressionStatement(ctx: {
        expression: CstNode[];
    }): string;
    expression(ctx: {
        equalityExpression: CstNode[];
    }): string;
    equalityExpression(ctx: {
        lhs: CstNode[];
        rhs?: CstNode[];
        Equal?: IToken[];
    }): string;
    primaryExpression(ctx: {
        Identifier?: IToken[];
        StringLiteral?: IToken[];
        NumberLiteral?: IToken[];
        Null?: IToken[];
        expression?: CstNode[];
    }): string;
}
export declare const toJsVisitor: ToJsVisitor;
export {};
//# sourceMappingURL=cst_visitor.d.ts.map