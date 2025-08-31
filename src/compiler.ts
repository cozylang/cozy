
import * as A from "./ast.js"
import { generate } from "./codegen.js"
import { ToAstVisitor } from "./cstToAst.js"
import { MiniParser } from "./parser.js"
import { MiniLexer } from "./tokens.js"

export type CompileResult = {
  js: string
  ast: A.Program
}

export function compile(source: string): CompileResult {
  // Lex
  const lexRes = MiniLexer.tokenize(source)

  // Hard-fail if "class" keyword appears anywhere
  const hasClass = lexRes.tokens.some(t => t.tokenType.name === "ClassKw")
  if (hasClass) {
    throw new Error("class 구문은 이 언어에서 허용되지 않습니다.")
  }

  if (lexRes.errors.length) {
    throw new Error("Lexing 오류: " + lexRes.errors.map(e => e.message).join("\n"))
  }

  // Parse
  const parser = new MiniParser()
  parser.input = lexRes.tokens
  const cst = parser.program()

  if (parser.errors.length) {
    throw new Error("Parsing 오류: " + parser.errors.map(e => e.message).join("\n"))
  }

  // CST -> AST
  const toAst = new ToAstVisitor()
  const ast = toAst.visit(cst) as A.Program

  // Codegen
  const js = generate(ast)

  return { js, ast }
}
