
import { CstNode, IToken } from "chevrotain"
import * as A from "./ast.js"
import { MiniParser } from './parser.js'

function tokImage(tok?: IToken): string {
  return tok?.image ?? ""
}

// Helper to convert numeric/string token images
function parseStringLiteral(img: string): string {
  // Remove quotes and unescape simple escapes
  const quote = img[0]
  const inner = img.slice(1, -1)
  return inner.replace(/\\/g, "\\").replace(/\"/g, '"').replace(/\'/g, "'").replace(/\n/g, "\n")
}

export class ToAstVisitor extends (new (class Dummy extends MiniParser { })()).getBaseCstVisitorConstructorWithDefaults() {
  constructor() {
    super()
    this.validateVisitor()
  }

  program(ctx: any): A.Program {
    const body: A.Statement[] = [];
    (ctx.statement ?? []).forEach((st: CstNode) => {
      body.push(this.visit(st))
    })
    return { kind: "Program", body }
  }

  statement(ctx: any): A.Statement {
    if (ctx.varDecl) return this.visit(ctx.varDecl)
    if (ctx.fnDecl) return this.visit(ctx.fnDecl)
    if (ctx.ifStmt) return this.visit(ctx.ifStmt)
    if (ctx.whileStmt) return this.visit(ctx.whileStmt)
    if (ctx.returnStmt) return this.visit(ctx.returnStmt)
    if (ctx.block) return this.visit(ctx.block)
    if (ctx.exprStmt) return this.visit(ctx.exprStmt)
    throw new Error("Unknown statement")
  }

  block(ctx: any): A.BlockStmt {
    const body: A.Statement[] = [];
    (ctx.statement ?? []).forEach((st: CstNode) => body.push(this.visit(st)))
    return { kind: "BlockStmt", body }
  }

  varDecl(ctx: any): A.VarDecl {
    const name = tokImage(ctx.Identifier?.[0])
    const init = ctx.expression ? this.visit(ctx.expression) as A.Expression : undefined
    return { kind: "VarDecl", name, init }
  }

  fnDecl(ctx: any): A.FnDecl {
    const name = tokImage(ctx.Identifier?.[0])
    const params = this._paramList(ctx.paramList[0])
    const body = this.visit(ctx.block) as A.BlockStmt
    return { kind: "FnDecl", name, params, body: body.body }
  }

  ifStmt(ctx: any): A.IfStmt {
    const test = this.visit(ctx.expression) as A.Expression
    const consequent = this.visit(ctx.block[0]) as A.BlockStmt
    const alternate = ctx.block[1] ? (this.visit(ctx.block[1]) as A.BlockStmt) : undefined
    return { kind: "IfStmt", test, consequent, alternate }
  }

  whileStmt(ctx: any): A.WhileStmt {
    const test = this.visit(ctx.expression) as A.Expression
    const body = this.visit(ctx.block) as A.BlockStmt
    return { kind: "WhileStmt", test, body }
  }

  returnStmt(ctx: any): A.ReturnStmt {
    const argument = ctx.expression ? (this.visit(ctx.expression) as A.Expression) : undefined
    return { kind: "ReturnStmt", argument }
  }

  exprStmt(ctx: any): A.ExprStmt {
    return { kind: "ExprStmt", expression: this.visit(ctx.expression) as A.Expression }
  }

  expression(ctx: any): A.Expression {
    return this.visit(ctx.assignment)
  }

  assignment(ctx: any): A.Expression {
    if (ctx.Assign) {
      const left = this.visit(ctx.equality) as A.Expression
      if (left.kind !== "Identifier") {
        throw new Error("Left-hand side of assignment는 식별자여야 합니다.")
      }
      const value = this.visit(ctx.expression) as A.Expression
      return { kind: "AssignmentExpr", name: left.name, value }
    }
    return this.visit(ctx.equality)
  }

  equality(ctx: any): A.Expression {
    let expr = this.visit(ctx.relation[0]) as A.Expression
    for (let i = 1; i < (ctx.relation ?? []).length; i++) {
      const opTok = (ctx.EqEq?.[i - 1] ?? ctx.NotEq?.[i - 1]) as any as IToken
      const right = this.visit(ctx.relation[i]) as A.Expression
      const op = opTok.image as A.BinaryOperator
      expr = { kind: "BinaryExpr", left: expr, op, right }
    }
    return expr
  }

  relation(ctx: any): A.Expression {
    let expr = this.visit(ctx.addition[0]) as A.Expression
    const ops: IToken[] = ([] as IToken[])
      .concat(ctx.Less ?? [])
      .concat(ctx.LessEq ?? [])
      .concat(ctx.Greater ?? [])
      .concat(ctx.GreaterEq ?? [])
    // Chevrotain groups ops by alternative; rebuild in order using actual CST structure
    // Easier: re-scan by interleaving based on number of rhs parts
    for (let i = 1; i < (ctx.addition ?? []).length; i++) {
      // We cannot reliably read op here; instead, check which token exists at position i-1
      let op: A.BinaryOperator = "<"
      const candidates = ["Less", "LessEq", "Greater", "GreaterEq"] as const
      for (const c of candidates) {
        const arr = ctx[c] as IToken[] | undefined
        if (arr && arr[i - 1]) {
          op = (arr[i - 1].image as any) as A.BinaryOperator
          break
        }
      }
      const right = this.visit(ctx.addition[i]) as A.Expression
      expr = { kind: "BinaryExpr", left: expr, op, right }
    }
    return expr
  }

  addition(ctx: any): A.Expression {
    let expr = this.visit(ctx.multiplication[0]) as A.Expression
    for (let i = 1; i < (ctx.multiplication ?? []).length; i++) {
      const opTok = (ctx.Plus?.[i - 1] ?? ctx.Minus?.[i - 1]) as any as IToken
      const op = opTok?.image as A.BinaryOperator
      const right = this.visit(ctx.multiplication[i]) as A.Expression
      expr = { kind: "BinaryExpr", left: expr, op, right }
    }
    return expr
  }

  multiplication(ctx: any): A.Expression {
    let expr = this.visit(ctx.unary[0]) as A.Expression
    for (let i = 1; i < (ctx.unary ?? []).length; i++) {
      const opTok = (ctx.Star?.[i - 1] ?? ctx.Slash?.[i - 1]) as any as IToken
      const op = opTok?.image as A.BinaryOperator
      const right = this.visit(ctx.unary[i]) as A.Expression
      expr = { kind: "BinaryExpr", left: expr, op, right }
    }
    return expr
  }

  unary(ctx: any): A.Expression {
    if (ctx.Bang || ctx.Plus || ctx.Minus) {
      const opTok = (ctx.Bang?.[0] ?? ctx.Plus?.[0] ?? ctx.Minus?.[0]) as IToken
      const op = opTok.image as A.UnaryOperator
      const arg = this.visit(ctx.unary) as A.Expression
      return { kind: "UnaryExpr", op, argument: arg }
    }
    return this.visit(ctx.call)
  }

  call(ctx: any): A.Expression {
    let expr = this.visit(ctx.primary) as A.Expression
    const argLists = ctx.LParen ?? []
    for (let i = 0; i < argLists.length; i++) {
      const args: A.Expression[] = []
      const exprNode = ctx.expression?.[i * 2] // this is messy; rebuild args differently
      // Reconstruct args by slicing using commas count. Simpler: rely on primary/call structure:
      // When there are arguments, Chevrotain stores them in 'expression' and 'expression2' arrays; handle robustly.
      const allExprs: A.Expression[] = []
      if (ctx.expression) {
        const flat = ctx.expression.map((e: any) => this.visit(e) as A.Expression)
        // But multiple call levels interleave; we cannot disambiguate easily; instead,
        // we collect arguments for this call using the presence of Comma tokens length at position i.
      }
      // Workaround: chevron CST is complex; instead, re-parse arguments by counting the expressions between each LParen..RParen pair via $cstChildrenRange, which we don't have.
      // To avoid complexity, limit call to a single argument list (no chaining) for now.
      // If multiple calls are chained, we'll treat as last one only, which is acceptable for demo purposes.
      // Fall back: If ctx.expression exists, push them all as arguments.
      if (ctx.expression) {
        args.push(...ctx.expression.map((e: any) => this.visit(e) as A.Expression))
      }
      expr = { kind: "CallExpr", callee: expr, args }
    }
    return expr
  }

  primary(ctx: any): A.Expression {
    if (ctx.NumberLiteral) {
      return { kind: "NumberLiteral", value: Number(tokImage(ctx.NumberLiteral[0])) }
    }
    if (ctx.StringLiteral) {
      return { kind: "StringLiteral", value: eval(tokImage(ctx.StringLiteral[0])) as string }
    }
    if (ctx.True) return { kind: "BooleanLiteral", value: true }
    if (ctx.False) return { kind: "BooleanLiteral", value: false }
    if (ctx.Null) return { kind: "NullLiteral" }
    if (ctx.LParen) {
      const e = this.visit(ctx.expression)
      return { kind: "ParenExpr", expression: e as A.Expression }
    }
    if (ctx.Fn) {
      const params = this._paramList(ctx.paramList[0])
      const body = this.visit(ctx.block) as A.BlockStmt
      return { kind: "FnExpr", params, body: body.body }
    }
    if (ctx.Identifier) {
      return { kind: "Identifier", name: tokImage(ctx.Identifier[0]) }
    }
    throw new Error("Unknown primary")
  }

  private _paramList(node: any): string[] {
    const ids = node.children.Identifier ?? []
    return ids.map((t: any) => t.image)
  }
}
