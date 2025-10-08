import { MiniParser } from "./parser.js";
function tokImage(tok) {
    return tok?.image ?? "";
}
const binaryOperatorOrder = ["Less", "LessEq", "Greater", "GreaterEq"];
function first(arr) {
    return arr && arr.length ? arr[0] : undefined;
}
// Helper to convert numeric/string token images
function parseStringLiteral(img) {
    const inner = img.slice(1, -1);
    let result = "";
    for (let i = 0; i < inner.length; i++) {
        const ch = inner[i];
        if (ch === "\\") {
            i++;
            const next = inner[i];
            switch (next) {
                case "\\":
                    result += "\\";
                    break;
                case '"':
                    result += '"';
                    break;
                case "'":
                    result += "'";
                    break;
                case "n":
                    result += "\n";
                    break;
                case "r":
                    result += "\r";
                    break;
                case "t":
                    result += "\t";
                    break;
                case "b":
                    result += "\b";
                    break;
                case "f":
                    result += "\f";
                    break;
                case "v":
                    result += "\v";
                    break;
                case "0":
                    result += "\0";
                    break;
                case "u": {
                    const hex = inner.slice(i + 1, i + 5);
                    if (/^[0-9a-fA-F]{4}$/.test(hex)) {
                        result += String.fromCharCode(parseInt(hex, 16));
                        i += 4;
                    }
                    else {
                        result += "u";
                    }
                    break;
                }
                case "x": {
                    const hex = inner.slice(i + 1, i + 3);
                    if (/^[0-9a-fA-F]{2}$/.test(hex)) {
                        result += String.fromCharCode(parseInt(hex, 16));
                        i += 2;
                    }
                    else {
                        result += "x";
                    }
                    break;
                }
                default: result += next ?? "";
            }
        }
        else {
            result += ch;
        }
    }
    return result;
}
function pickBinaryOperator(ctx, keys, index) {
    for (const key of keys) {
        const tokens = ctx[key];
        if (tokens && tokens[index]) {
            return tokens[index].image;
        }
    }
    throw new Error("Missing operator token");
}
export class ToAstVisitor extends (new (class Dummy extends MiniParser {
})()).getBaseCstVisitorConstructorWithDefaults() {
    constructor() {
        super();
        this.validateVisitor();
    }
    program(ctx) {
        const body = [];
        (ctx.statement ?? []).forEach((st) => {
            body.push(this.visit(st));
        });
        return { kind: "Program", body };
    }
    statement(ctx) {
        if (ctx.varDecl)
            return this.visit(ctx.varDecl);
        if (ctx.fnDecl)
            return this.visit(ctx.fnDecl);
        if (ctx.ifStmt)
            return this.visit(ctx.ifStmt);
        if (ctx.whileStmt)
            return this.visit(ctx.whileStmt);
        if (ctx.returnStmt)
            return this.visit(ctx.returnStmt);
        if (ctx.block)
            return this.visit(ctx.block);
        if (ctx.exprStmt)
            return this.visit(ctx.exprStmt);
        throw new Error("Unknown statement");
    }
    block(ctx) {
        const body = [];
        (ctx.statement ?? []).forEach((st) => body.push(this.visit(st)));
        return { kind: "BlockStmt", body };
    }
    varDecl(ctx) {
        const name = tokImage(ctx.Identifier?.[0]);
        const initNode = first(ctx.expression);
        const init = initNode ? this.visit(initNode) : undefined;
        return { kind: "VarDecl", name, init };
    }
    fnDecl(ctx) {
        const name = tokImage(ctx.Identifier?.[0]);
        const params = this._paramList(ctx.paramList[0]);
        const body = this.visit(ctx.block);
        return { kind: "FnDecl", name, params, body: body.body };
    }
    ifStmt(ctx) {
        const test = this.visit(ctx.expression[0]);
        const consequent = this.visit(ctx.block[0]);
        const alternate = ctx.block[1] ? this.visit(ctx.block[1]) : undefined;
        return { kind: "IfStmt", test, consequent, alternate };
    }
    whileStmt(ctx) {
        const test = this.visit(ctx.expression[0]);
        const body = this.visit(ctx.block);
        return { kind: "WhileStmt", test, body };
    }
    returnStmt(ctx) {
        const argumentNode = first(ctx.expression);
        const argument = argumentNode ? this.visit(argumentNode) : undefined;
        return { kind: "ReturnStmt", argument };
    }
    exprStmt(ctx) {
        return { kind: "ExprStmt", expression: this.visit(ctx.expression[0]) };
    }
    expression(ctx) {
        return this.visit(ctx.assignment[0]);
    }
    assignment(ctx) {
        if (ctx.Assign) {
            const left = this.visit(ctx.equality[0]);
            if (left.kind !== "Identifier") {
                throw new Error("Left-hand side of assignment는 식별자여야 합니다.");
            }
            const value = this.visit(ctx.expression[0]);
            return { kind: "AssignmentExpr", name: left.name, value };
        }
        return this.visit(ctx.equality[0]);
    }
    equality(ctx) {
        let expr = this.visit(ctx.relation[0]);
        for (let i = 1; i < (ctx.relation ?? []).length; i++) {
            const opTok = (ctx.EqEq?.[i - 1] ?? ctx.NotEq?.[i - 1]);
            const right = this.visit(ctx.relation[i]);
            const op = opTok.image;
            expr = { kind: "BinaryExpr", left: expr, op, right };
        }
        return expr;
    }
    relation(ctx) {
        let expr = this.visit(ctx.addition[0]);
        for (let i = 1; i < (ctx.addition ?? []).length; i++) {
            const op = pickBinaryOperator(ctx, binaryOperatorOrder, i - 1);
            const right = this.visit(ctx.addition[i]);
            expr = { kind: "BinaryExpr", left: expr, op, right };
        }
        return expr;
    }
    addition(ctx) {
        let expr = this.visit(ctx.multiplication[0]);
        for (let i = 1; i < (ctx.multiplication ?? []).length; i++) {
            const opTok = (ctx.Plus?.[i - 1] ?? ctx.Minus?.[i - 1]);
            const op = opTok?.image;
            const right = this.visit(ctx.multiplication[i]);
            expr = { kind: "BinaryExpr", left: expr, op, right };
        }
        return expr;
    }
    multiplication(ctx) {
        let expr = this.visit(ctx.unary[0]);
        for (let i = 1; i < (ctx.unary ?? []).length; i++) {
            const opTok = (ctx.Star?.[i - 1] ?? ctx.Slash?.[i - 1]);
            const op = opTok?.image;
            const right = this.visit(ctx.unary[i]);
            expr = { kind: "BinaryExpr", left: expr, op, right };
        }
        return expr;
    }
    unary(ctx) {
        if (ctx.Bang || ctx.Plus || ctx.Minus) {
            const opTok = (ctx.Bang?.[0] ?? ctx.Plus?.[0] ?? ctx.Minus?.[0]);
            const op = opTok.image;
            const arg = this.visit(ctx.unary[0]);
            return { kind: "UnaryExpr", op, argument: arg };
        }
        return this.visit(ctx.call);
    }
    call(ctx) {
        let expr = this.visit(ctx.primary);
        const suffixes = ctx.callSuffix ?? [];
        suffixes.forEach((suffix) => {
            const args = this.visit(suffix);
            expr = { kind: "CallExpr", callee: expr, args };
        });
        return expr;
    }
    callSuffix(ctx) {
        if (!ctx.argList) {
            return [];
        }
        return this.visit(ctx.argList[0]);
    }
    argList(ctx) {
        const args = [];
        const firstExpr = first(ctx.expression);
        if (firstExpr) {
            args.push(this.visit(firstExpr));
        }
        const rest = ctx.expression2 ?? [];
        rest.forEach((node) => {
            args.push(this.visit(node));
        });
        return args;
    }
    primary(ctx) {
        if (ctx.NumberLiteral) {
            return { kind: "NumberLiteral", value: Number(tokImage(ctx.NumberLiteral[0])) };
        }
        if (ctx.StringLiteral) {
            return { kind: "StringLiteral", value: parseStringLiteral(tokImage(ctx.StringLiteral[0])) };
        }
        if (ctx.True)
            return { kind: "BooleanLiteral", value: true };
        if (ctx.False)
            return { kind: "BooleanLiteral", value: false };
        if (ctx.Null)
            return { kind: "NullLiteral" };
        if (ctx.LParen) {
            const e = this.visit(ctx.expression[0]);
            return { kind: "ParenExpr", expression: e };
        }
        if (ctx.Fn) {
            const params = this._paramList(ctx.paramList[0]);
            const body = this.visit(ctx.block);
            return { kind: "FnExpr", params, body: body.body };
        }
        if (ctx.Identifier) {
            return { kind: "Identifier", name: tokImage(ctx.Identifier[0]) };
        }
        throw new Error("Unknown primary");
    }
    _paramList(node) {
        const ids = node?.children.Identifier ?? [];
        return ids.map((t) => t.image);
    }
}
//# sourceMappingURL=cstToAst.js.map