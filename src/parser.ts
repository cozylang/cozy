
import {
  CstParser,
  TokenType
} from "chevrotain"
import * as T from "./tokens.js"

export class MiniParser extends CstParser {
  constructor() {
    super(tokenVocabulary)
    this.performSelfAnalysis()
  }

  // Entry rule
  public program = this.RULE("program", () => {
    this.MANY(() => {
      this.SUBRULE(this.statement)
    })
  });

  public statement = this.RULE("statement", () => {
    this.OR([
      { ALT: () => this.SUBRULE(this.varDecl) },
      { ALT: () => this.SUBRULE(this.fnDecl) },
      { ALT: () => this.SUBRULE(this.ifStmt) },
      { ALT: () => this.SUBRULE(this.whileStmt) },
      { ALT: () => this.SUBRULE(this.returnStmt) },
      { ALT: () => this.SUBRULE(this.block) },
      { ALT: () => this.SUBRULE(this.exprStmt) },
      // explicitly forbid "class"
      {
        ALT: () => {
          this.CONSUME(T.ClassKw)
          this.ACTION(() => {
            throw new Error("class 구문은 허용되지 않습니다.")
          })
        },
      },
    ])
  });

  public block = this.RULE("block", () => {
    this.CONSUME(T.LCurly)
    this.MANY(() => {
      this.SUBRULE(this.statement)
    })
    this.CONSUME(T.RCurly)
  });

  public varDecl = this.RULE("varDecl", () => {
    this.CONSUME(T.Var)
    this.CONSUME(T.Identifier)
    this.OPTION(() => {
      this.CONSUME(T.Assign)
      this.SUBRULE(this.expression)
    })
    this.OPTION2(() => this.CONSUME(T.Semicolon))
  });

  public fnDecl = this.RULE("fnDecl", () => {
    this.CONSUME(T.Fn)
    this.CONSUME(T.Identifier)
    this.SUBRULE(this.paramList)
    this.SUBRULE(this.block)
  });

  public paramList = this.RULE("paramList", () => {
    this.CONSUME(T.LParen)
    this.OPTION(() => {
      this.CONSUME(T.Identifier)
      this.MANY(() => {
        this.CONSUME(T.Comma)
        this.CONSUME2(T.Identifier)
      })
    })
    this.CONSUME(T.RParen)
  });

  public ifStmt = this.RULE("ifStmt", () => {
    this.CONSUME(T.If)
    this.CONSUME(T.LParen)
    this.SUBRULE(this.expression)
    this.CONSUME(T.RParen)
    this.SUBRULE(this.block)
    this.OPTION(() => {
      this.CONSUME(T.Else)
      this.SUBRULE2(this.block)
    })
  });

  public whileStmt = this.RULE("whileStmt", () => {
    this.CONSUME(T.While)
    this.CONSUME(T.LParen)
    this.SUBRULE(this.expression)
    this.CONSUME(T.RParen)
    this.SUBRULE(this.block)
  });

  public returnStmt = this.RULE("returnStmt", () => {
    this.CONSUME(T.Return)
    this.OPTION(() => this.SUBRULE(this.expression))
    this.OPTION2(() => this.CONSUME(T.Semicolon))
  });

  public exprStmt = this.RULE("exprStmt", () => {
    this.SUBRULE(this.expression)
    this.OPTION(() => this.CONSUME(T.Semicolon))
  });

  // Expressions with precedence
  public expression = this.RULE("expression", () => {
    this.SUBRULE(this.assignment)
  });

  public assignment = this.RULE("assignment", () => {
    this.SUBRULE(this.equality)
    this.OPTION(() => {
      this.CONSUME(T.Assign)
      this.SUBRULE(this.expression)
    })
  });

  public equality = this.RULE("equality", () => {
    this.SUBRULE(this.relation)
    this.MANY(() => {
      this.OR([
        { ALT: () => this.CONSUME(T.EqEq) },
        { ALT: () => this.CONSUME(T.NotEq) },
      ])
      this.SUBRULE2(this.relation)
    })
  });

  public relation = this.RULE("relation", () => {
    this.SUBRULE(this.addition)
    this.MANY(() => {
      this.OR([
        { ALT: () => this.CONSUME(T.Less) },
        { ALT: () => this.CONSUME(T.LessEq) },
        { ALT: () => this.CONSUME(T.Greater) },
        { ALT: () => this.CONSUME(T.GreaterEq) },
      ])
      this.SUBRULE2(this.addition)
    })
  });

  public addition = this.RULE("addition", () => {
    this.SUBRULE(this.multiplication)
    this.MANY(() => {
      this.OR([{ ALT: () => this.CONSUME(T.Plus) }, { ALT: () => this.CONSUME(T.Minus) }])
      this.SUBRULE2(this.multiplication)
    })
  });

  public multiplication = this.RULE("multiplication", () => {
    this.SUBRULE(this.unary)
    this.MANY(() => {
      this.OR([{ ALT: () => this.CONSUME(T.Star) }, { ALT: () => this.CONSUME(T.Slash) }])
      this.SUBRULE2(this.unary)
    })
  });

  public unary = this.RULE("unary", () => {
    this.OR([
      {
        ALT: () => {
          this.OR1([{ ALT: () => this.CONSUME(T.Bang) }, { ALT: () => this.CONSUME(T.Plus) }, { ALT: () => this.CONSUME(T.Minus) }])
          this.SUBRULE(this.unary)
        },
      },
      { ALT: () => this.SUBRULE(this.call) },
    ])
  });

  public call = this.RULE("call", () => {
    this.SUBRULE(this.primary)
    this.MANY(() => {
      this.SUBRULE(this.callSuffix)
    })
  });

  public callSuffix = this.RULE("callSuffix", () => {
    this.CONSUME(T.LParen)
    this.OPTION(() => {
      this.SUBRULE(this.argList)
    })
    this.CONSUME(T.RParen)
  });

  public argList = this.RULE("argList", () => {
    this.SUBRULE(this.expression)
    this.MANY(() => {
      this.CONSUME(T.Comma)
      this.SUBRULE2(this.expression)
    })
  });

  public primary = this.RULE("primary", () => {
    this.OR([
      { ALT: () => this.CONSUME(T.NumberLiteral) },
      { ALT: () => this.CONSUME(T.StringLiteral) },
      { ALT: () => this.CONSUME(T.True) },
      { ALT: () => this.CONSUME(T.False) },
      { ALT: () => this.CONSUME(T.Null) },
      {
        ALT: () => {
          this.CONSUME(T.LParen)
          this.SUBRULE(this.expression)
          this.CONSUME(T.RParen)
        },
      },
      {
        ALT: () => {
          this.CONSUME(T.Fn)
          this.SUBRULE(this.paramList)
          this.SUBRULE(this.block)
        },
      },
      { ALT: () => this.CONSUME(T.Identifier) },
    ])
  });
}

// Vocabulary for the parser
const tokenVocabulary: { [name: string]: TokenType } = {};
[
  T.WhiteSpace,
  T.LineComment,
  T.BlockComment,

  T.Var, T.Fn, T.If, T.Else, T.While, T.Return, T.True, T.False, T.Null, T.ClassKw,

  T.NumberLiteral, T.StringLiteral,

  T.LCurly, T.RCurly, T.LParen, T.RParen, T.Comma, T.Semicolon,
  T.EqEq, T.NotEq, T.GreaterEq, T.LessEq, T.Assign,
  T.Plus, T.Minus, T.Star, T.Slash, T.Bang, T.Greater, T.Less,

  T.Identifier
].forEach(tok => tokenVocabulary[tok.name] = tok)
