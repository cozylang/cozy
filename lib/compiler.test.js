import { compile } from "./compiler.js";
describe("compile", () => {
    it("compiles chained calls without duplicating arguments", () => {
        const source = [
            "fn foo(a) {",
            "  return fn(b) {",
            "    return a + b;",
            "  };",
            "}",
            "var x = foo(1)(2);"
        ].join("\n");
        const { js } = compile(source);
        expect(js).toContain("let x = foo(1)(2);");
    });
    it("parses string literals with escapes safely", () => {
        const source = "var s = \"line\\nsecond\"; var t = '\\'hi\\'';";
        const { ast } = compile(source);
        const stringInit = ast.body[0].init;
        const singleInit = ast.body[1].init;
        expect(stringInit).toEqual({ kind: "StringLiteral", value: "line\nsecond" });
        expect(singleInit).toEqual({ kind: "StringLiteral", value: "'hi'" });
    });
    it("emits block bodies for function expressions", () => {
        const source = "var f = fn(x) { var y = x + 1; return y; };";
        const { js } = compile(source);
        expect(js).toContain("let f = (x) => {\n  let y = x + 1;\n  return y;\n};");
    });
});
//# sourceMappingURL=compiler.test.js.map