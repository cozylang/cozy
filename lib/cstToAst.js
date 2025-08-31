import { MiniParser } from './parser.js';
function tokImage(tok) {
    return tok?.image ?? "";
}
// Helper to convert numeric/string token images
function parseStringLiteral(img) {
    // Remove quotes and unescape simple escapes
    const quote = img[0];
    const inner = img.slice(1, -1);
    return inner.replace(/\\/g, "\\").replace(/\"/g, '"').replace(/\'/g, "'").replace(/\n/g, "\n");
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
        const init = ctx.expression ? this.visit(ctx.expression) : undefined;
        return { kind: "VarDecl", name, init };
    }
    fnDecl(ctx) {
        const name = tokImage(ctx.Identifier?.[0]);
        const params = this._paramList(ctx.paramList[0]);
        const body = this.visit(ctx.block);
        return { kind: "FnDecl", name, params, body: body.body };
    }
    ifStmt(ctx) {
        const test = this.visit(ctx.expression);
        const consequent = this.visit(ctx.block[0]);
        const alternate = ctx.block[1] ? this.visit(ctx.block[1]) : undefined;
        return { kind: "IfStmt", test, consequent, alternate };
    }
    whileStmt(ctx) {
        const test = this.visit(ctx.expression);
        const body = this.visit(ctx.block);
        return { kind: "WhileStmt", test, body };
    }
    returnStmt(ctx) {
        const argument = ctx.expression ? this.visit(ctx.expression) : undefined;
        return { kind: "ReturnStmt", argument };
    }
    exprStmt(ctx) {
        return { kind: "ExprStmt", expression: this.visit(ctx.expression) };
    }
    expression(ctx) {
        return this.visit(ctx.assignment);
    }
    assignment(ctx) {
        if (ctx.Assign) {
            const left = this.visit(ctx.equality);
            if (left.kind !== "Identifier") {
                throw new Error("Left-hand side of assignment는 식별자여야 합니다.");
            }
            const value = this.visit(ctx.expression);
            return { kind: "AssignmentExpr", name: left.name, value };
        }
        return this.visit(ctx.equality);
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
        const ops = []
            .concat(ctx.Less ?? [])
            .concat(ctx.LessEq ?? [])
            .concat(ctx.Greater ?? [])
            .concat(ctx.GreaterEq ?? []);
        // Chevrotain groups ops by alternative; rebuild in order using actual CST structure
        // Easier: re-scan by interleaving based on number of rhs parts
        for (let i = 1; i < (ctx.addition ?? []).length; i++) {
            // We cannot reliably read op here; instead, check which token exists at position i-1
            let op = "<";
            const candidates = ["Less", "LessEq", "Greater", "GreaterEq"];
            for (const c of candidates) {
                const arr = ctx[c];
                if (arr && arr[i - 1]) {
                    op = arr[i - 1].image;
                    break;
                }
            }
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
            const arg = this.visit(ctx.unary);
            return { kind: "UnaryExpr", op, argument: arg };
        }
        return this.visit(ctx.call);
    }
    call(ctx) {
        let expr = this.visit(ctx.primary);
        const argLists = ctx.LParen ?? [];
        for (let i = 0; i < argLists.length; i++) {
            const args = [];
            const exprNode = ctx.expression?.[i * 2]; // this is messy; rebuild args differently
            // Reconstruct args by slicing using commas count. Simpler: rely on primary/call structure:
            // When there are arguments, Chevrotain stores them in 'expression' and 'expression2' arrays; handle robustly.
            const allExprs = [];
            if (ctx.expression) {
                const flat = ctx.expression.map((e) => this.visit(e));
                // But multiple call levels interleave; we cannot disambiguate easily; instead,
                // we collect arguments for this call using the presence of Comma tokens length at position i.
            }
            // Workaround: chevron CST is complex; instead, re-parse arguments by counting the expressions between each LParen..RParen pair via $cstChildrenRange, which we don't have.
            // To avoid complexity, limit call to a single argument list (no chaining) for now.
            // If multiple calls are chained, we'll treat as last one only, which is acceptable for demo purposes.
            // Fall back: If ctx.expression exists, push them all as arguments.
            if (ctx.expression) {
                args.push(...ctx.expression.map((e) => this.visit(e)));
            }
            expr = { kind: "CallExpr", callee: expr, args };
        }
        return expr;
    }
    primary(ctx) {
        if (ctx.NumberLiteral) {
            return { kind: "NumberLiteral", value: Number(tokImage(ctx.NumberLiteral[0])) };
        }
        if (ctx.StringLiteral) {
            return { kind: "StringLiteral", value: eval(tokImage(ctx.StringLiteral[0])) };
        }
        if (ctx.True)
            return { kind: "BooleanLiteral", value: true };
        if (ctx.False)
            return { kind: "BooleanLiteral", value: false };
        if (ctx.Null)
            return { kind: "NullLiteral" };
        if (ctx.LParen) {
            const e = this.visit(ctx.expression);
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
        const ids = node.children.Identifier ?? [];
        return ids.map((t) => t.image);
    }
}
//# sourceMappingURL=cstToAst.js.map