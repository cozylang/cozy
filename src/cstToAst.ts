
import { CstNode, IToken } from "chevrotain"
import * as A from "./ast.js"
import { MiniParser } from "./parser.js"

function tokImage(tok?: IToken): string {
  return tok?.image ?? ""
}

const binaryOperatorOrder = ["Less", "LessEq", "Greater", "GreaterEq"] as const

function first<T>(arr?: T[]): T | undefined {
  return arr && arr.length ? arr[0] : undefined
}

// Helper to convert numeric/string token images
function parseStringLiteral(img: string): string {
  const inner = img.slice(1, -1)
  let result = ""
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i]
    if (ch === "\\") {
      i++
      const next = inner[i]
      switch (next) {
        case "\\": result += "\\"; break
        case '"': result += '"'; break
        case "'": result += "'"; break
        case "n": result += "\n"; break
        case "r": result += "\r"; break
        case "t": result += "\t"; break
        case "b": result += "\b"; break
        case "f": result += "\f"; break
        case "v": result += "\v"; break
        case "0": result += "\0"; break
        case "u": {
          const hex = inner.slice(i + 1, i + 5)
          if (/^[0-9a-fA-F]{4}$/.test(hex)) {
            result += String.fromCharCode(parseInt(hex, 16))
            i += 4
          } else {
            result += "u"
          }
          break
        }
        case "x": {
          const hex = inner.slice(i + 1, i + 3)
          if (/^[0-9a-fA-F]{2}$/.test(hex)) {
            result += String.fromCharCode(parseInt(hex, 16))
            i += 2
          } else {
            result += "x"
          }
          break
        }
        default: result += next ?? ""
      }
    } else {
      result += ch
    }
  }
  return result
}

function pickBinaryOperator(ctx: any, keys: readonly string[], index: number): A.BinaryOperator {
  for (const key of keys) {
    const tokens = ctx[key] as IToken[] | undefined
    if (tokens && tokens[index]) {
      return tokens[index].image as A.BinaryOperator
    }
  }
  throw new Error("Missing operator token")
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
    const initNode = first<CstNode>(ctx.expression)
    const init = initNode ? (this.visit(initNode) as A.Expression) : undefined
    return { kind: "VarDecl", name, init }
  }

  fnDecl(ctx: any): A.FnDecl {
    const name = tokImage(ctx.Identifier?.[0])
    const params = this._paramList(ctx.paramList[0])
    const body = this.visit(ctx.block) as A.BlockStmt
    return { kind: "FnDecl", name, params, body: body.body }
  }

  ifStmt(ctx: any): A.IfStmt {
    const test = this.visit(ctx.expression[0]) as A.Expression
    const consequent = this.visit(ctx.block[0]) as A.BlockStmt
    const alternate = ctx.block[1] ? (this.visit(ctx.block[1]) as A.BlockStmt) : undefined
    return { kind: "IfStmt", test, consequent, alternate }
  }

  whileStmt(ctx: any): A.WhileStmt {
    const test = this.visit(ctx.expression[0]) as A.Expression
    const body = this.visit(ctx.block) as A.BlockStmt
    return { kind: "WhileStmt", test, body }
  }

  returnStmt(ctx: any): A.ReturnStmt {
    const argumentNode = first<CstNode>(ctx.expression)
    const argument = argumentNode ? (this.visit(argumentNode) as A.Expression) : undefined
    return { kind: "ReturnStmt", argument }
  }

  exprStmt(ctx: any): A.ExprStmt {
    return { kind: "ExprStmt", expression: this.visit(ctx.expression[0]) as A.Expression }
  }

  expression(ctx: any): A.Expression {
    return this.visit(ctx.assignment[0])
  }

  assignment(ctx: any): A.Expression {
    if (ctx.Assign) {
      const left = this.visit(ctx.equality[0]) as A.Expression
      if (left.kind !== "Identifier") {
        throw new Error("Left-hand side of assignment는 식별자여야 합니다.")
      }
      const value = this.visit(ctx.expression[0]) as A.Expression
      return { kind: "AssignmentExpr", name: left.name, value }
    }
    return this.visit(ctx.equality[0])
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
    for (let i = 1; i < (ctx.addition ?? []).length; i++) {
      const op = pickBinaryOperator(ctx, binaryOperatorOrder, i - 1)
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
      const arg = this.visit(ctx.unary[0]) as A.Expression
      return { kind: "UnaryExpr", op, argument: arg }
    }
    return this.visit(ctx.call)
  }

  call(ctx: any): A.Expression {
    let expr = this.visit(ctx.primary) as A.Expression
    const suffixes = ctx.callSuffix ?? []
    suffixes.forEach((suffix: CstNode) => {
      const args = this.visit(suffix) as A.Expression[]
      expr = { kind: "CallExpr", callee: expr, args }
    })
    return expr
  }

  callSuffix(ctx: any): A.Expression[] {
    if (!ctx.argList) {
      return []
    }
    return this.visit(ctx.argList[0]) as A.Expression[]
  }

  argList(ctx: any): A.Expression[] {
    const args: A.Expression[] = []
    const firstExpr = first<CstNode>(ctx.expression)
    if (firstExpr) {
      args.push(this.visit(firstExpr) as A.Expression)
    }
    const rest = ctx.expression2 ?? []
    rest.forEach((node: CstNode) => {
      args.push(this.visit(node) as A.Expression)
    })
    return args
  }

  primary(ctx: any): A.Expression {
    if (ctx.NumberLiteral) {
      return { kind: "NumberLiteral", value: Number(tokImage(ctx.NumberLiteral[0])) }
    }
    if (ctx.StringLiteral) {
      return { kind: "StringLiteral", value: parseStringLiteral(tokImage(ctx.StringLiteral[0])) }
    }
    if (ctx.True) return { kind: "BooleanLiteral", value: true }
    if (ctx.False) return { kind: "BooleanLiteral", value: false }
    if (ctx.Null) return { kind: "NullLiteral" }
    if (ctx.LParen) {
      const e = this.visit(ctx.expression[0])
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
    const ids = node?.children.Identifier ?? []
    return ids.map((t: any) => t.image)
  }
}
