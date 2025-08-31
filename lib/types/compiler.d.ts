import * as A from "./ast.js";
export type CompileResult = {
    js: string;
    ast: A.Program;
};
export declare function compile(source: string): CompileResult;
//# sourceMappingURL=compiler.d.ts.map