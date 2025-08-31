export function generate(program) {
    const b = [];
    const push = (s = "") => b.push(s);
    const indentStr = (lvl) => "  ".repeat(lvl);
    function emitStmt(s, lvl) {
        switch (s.kind) {
            case "VarDecl": {
                const init = s.init ? " = " + emitExpr(s.init, lvl) : "";
                push(`${indentStr(lvl)}let ${s.name}${init};`);
                break;
            }
            case "FnDecl": {
                push(`${indentStr(lvl)}const ${s.name} = (${s.params.join(", ")}) => {`);
                s.body.forEach(child => emitStmt(child, lvl + 1));
                push(`${indentStr(lvl)}};`);
                break;
            }
            case "IfStmt": {
                push(`${indentStr(lvl)}if (${emitExpr(s.test, lvl)}) {`);
                s.consequent.body.forEach(child => emitStmt(child, lvl + 1));
                push(`${indentStr(lvl)}}`);
                if (s.alternate) {
                    push(`${indentStr(lvl)}else {`);
                    s.alternate.body.forEach(child => emitStmt(child, lvl + 1));
                    push(`${indentStr(lvl)}}`);
                }
                break;
            }
            case "WhileStmt": {
                push(`${indentStr(lvl)}while (${emitExpr(s.test, lvl)}) {`);
                s.body.body.forEach(child => emitStmt(child, lvl + 1));
                push(`${indentStr(lvl)}}`);
                break;
            }
            case "ReturnStmt": {
                const arg = s.argument ? " " + emitExpr(s.argument, lvl) : "";
                push(`${indentStr(lvl)}return${arg};`);
                break;
            }
            case "BlockStmt": {
                push(`${indentStr(lvl)}{`);
                s.body.forEach(child => emitStmt(child, lvl + 1));
                push(`${indentStr(lvl)}}`);
                break;
            }
            case "ExprStmt": {
                push(`${indentStr(lvl)}${emitExpr(s.expression, lvl)};`);
                break;
            }
        }
    }
    function emitExpr(e, lvl) {
        switch (e.kind) {
            case "Identifier": return e.name;
            case "NumberLiteral": return String(e.value);
            case "StringLiteral": return JSON.stringify(e.value);
            case "BooleanLiteral": return e.value ? "true" : "false";
            case "NullLiteral": return "undefined"; // compile-time rewrite
            case "UnaryExpr": return `${e.op}${parenIfNeeded(e.argument)}`;
            case "BinaryExpr": {
                const op = e.op === "==" ? "===" : e.op === "!=" ? "!==" : e.op;
                return `${parenIfNeeded(e.left)} ${op} ${parenIfNeeded(e.right)}`;
            }
            case "AssignmentExpr": return `${e.name} = ${emitExpr(e.value, lvl)}`;
            case "CallExpr": return `${emitExpr(e.callee, lvl)}(${e.args.map(a => emitExpr(a, lvl)).join(", ")})`;
            case "FnExpr": {
                const body = blockToString(e.body, lvl);
                return `(${e.params.join(", ")}) => ${body}`;
            }
            case "ParenExpr": return `(${emitExpr(e.expression, lvl)})`;
        }
    }
    function parenIfNeeded(e) {
        if (e.kind === "Identifier" || e.kind === "NumberLiteral" || e.kind === "StringLiteral" || e.kind === "BooleanLiteral" || e.kind === "NullLiteral" || e.kind === "CallExpr") {
            return emitExpr(e, 0);
        }
        return `(${emitExpr(e, 0)})`;
    }
    function blockToString(stmts, lvl) {
        if (stmts.length === 1 && stmts[0].kind === "ReturnStmt" && stmts[0].argument) {
            // Concise body
            return emitExpr(stmts[0].argument, lvl);
        }
        const inner = ["{"];
        stmts.forEach(s => emitStmt(s, lvl + 1));
        inner.push(`${"  ".repeat(lvl)}}`);
        return inner.join("\n");
    }
    program.body.forEach(s => emitStmt(s, 0));
    return b.join("\n");
}
//# sourceMappingURL=codegen.js.map