export function generate(program) {
    const lines = [];
    const indentStr = (lvl) => "  ".repeat(lvl);
    function emitStmt(stmt, lvl, sink = lines) {
        const indent = indentStr(lvl);
        switch (stmt.kind) {
            case "VarDecl": {
                const init = stmt.init ? ` = ${emitExpr(stmt.init, lvl)}` : "";
                sink.push(`${indent}let ${stmt.name}${init};`);
                return;
            }
            case "FnDecl": {
                sink.push(`${indent}const ${stmt.name} = (${stmt.params.join(", ")}) => {`);
                stmt.body.forEach(child => emitStmt(child, lvl + 1, sink));
                sink.push(`${indent}};`);
                return;
            }
            case "IfStmt": {
                sink.push(`${indent}if (${emitExpr(stmt.test, lvl)}) {`);
                stmt.consequent.body.forEach(child => emitStmt(child, lvl + 1, sink));
                sink.push(`${indent}}`);
                if (stmt.alternate) {
                    sink.push(`${indent}else {`);
                    stmt.alternate.body.forEach(child => emitStmt(child, lvl + 1, sink));
                    sink.push(`${indent}}`);
                }
                return;
            }
            case "WhileStmt": {
                sink.push(`${indent}while (${emitExpr(stmt.test, lvl)}) {`);
                stmt.body.body.forEach(child => emitStmt(child, lvl + 1, sink));
                sink.push(`${indent}}`);
                return;
            }
            case "ReturnStmt": {
                const arg = stmt.argument ? ` ${emitExpr(stmt.argument, lvl)}` : "";
                sink.push(`${indent}return${arg};`);
                return;
            }
            case "BlockStmt": {
                sink.push(`${indent}{`);
                stmt.body.forEach(child => emitStmt(child, lvl + 1, sink));
                sink.push(`${indent}}`);
                return;
            }
            case "ExprStmt": {
                sink.push(`${indent}${emitExpr(stmt.expression, lvl)};`);
                return;
            }
        }
    }
    function emitExpr(expr, lvl) {
        switch (expr.kind) {
            case "Identifier":
                return expr.name;
            case "NumberLiteral":
                return String(expr.value);
            case "StringLiteral":
                return JSON.stringify(expr.value);
            case "BooleanLiteral":
                return expr.value ? "true" : "false";
            case "NullLiteral":
                return "undefined";
            case "UnaryExpr":
                return `${expr.op}${parenIfNeeded(expr.argument)}`;
            case "BinaryExpr": {
                const op = expr.op === "==" ? "===" : expr.op === "!=" ? "!==" : expr.op;
                return `${parenIfNeeded(expr.left)} ${op} ${parenIfNeeded(expr.right)}`;
            }
            case "AssignmentExpr":
                return `${expr.name} = ${emitExpr(expr.value, lvl)}`;
            case "CallExpr":
                return `${emitExpr(expr.callee, lvl)}(${expr.args.map(arg => emitExpr(arg, lvl)).join(", ")})`;
            case "FnExpr": {
                const body = blockToString(expr.body, lvl);
                return `(${expr.params.join(", ")}) => ${body}`;
            }
            case "ParenExpr":
                return `(${emitExpr(expr.expression, lvl)})`;
        }
    }
    function parenIfNeeded(expr) {
        switch (expr.kind) {
            case "Identifier":
            case "NumberLiteral":
            case "StringLiteral":
            case "BooleanLiteral":
            case "NullLiteral":
            case "CallExpr":
                return emitExpr(expr, 0);
            default:
                return `(${emitExpr(expr, 0)})`;
        }
    }
    function blockToString(stmts, lvl) {
        if (stmts.length === 1 && stmts[0].kind === "ReturnStmt" && stmts[0].argument) {
            return emitExpr(stmts[0].argument, lvl);
        }
        const buffer = [];
        buffer.push("{");
        stmts.forEach(stmt => emitStmt(stmt, lvl + 1, buffer));
        buffer.push(`${indentStr(lvl)}}`);
        return buffer.join("\n");
    }
    program.body.forEach(stmt => emitStmt(stmt, 0, lines));
    return lines.join("\n");
}
//# sourceMappingURL=codegen.js.map