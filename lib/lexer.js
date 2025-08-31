// lexer.ts
import { createToken, Lexer } from 'chevrotain';
// Keywords
export const Var = createToken({ name: 'Var', pattern: /var/ });
export const Fn = createToken({ name: 'Fn', pattern: /fn/ });
export const Null = createToken({ name: 'Null', pattern: /null/ });
// Symbols
export const LCurly = createToken({ name: 'LCurly', pattern: /{/ });
export const RCurly = createToken({ name: 'RCurly', pattern: /}/ });
export const LParen = createToken({ name: 'LParen', pattern: /\(/ });
export const RParen = createToken({ name: 'RParen', pattern: /\)/ });
export const Comma = createToken({ name: 'Comma', pattern: /,/ });
export const Assign = createToken({ name: 'Assign', pattern: /=/ });
export const Equal = createToken({ name: 'Equal', pattern: /==/ });
export const Semicolon = createToken({ name: 'Semicolon', pattern: /;/ });
// Literals
export const Identifier = createToken({ name: 'Identifier', pattern: /[a-zA-Z_]\w*/ });
export const StringLiteral = createToken({ name: 'StringLiteral', pattern: /"(:?[^"\\]|\\.)*"/ });
export const NumberLiteral = createToken({ name: 'NumberLiteral', pattern: /-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/ });
// WhiteSpace
export const WhiteSpace = createToken({
    name: 'WhiteSpace',
    pattern: /\s+/,
    group: Lexer.SKIPPED,
});
export const allTokens = [
    WhiteSpace,
    // Keywords must come before Identifier
    Var,
    Fn,
    Null,
    // Punctuation
    LCurly,
    RCurly,
    LParen,
    RParen,
    Comma,
    Assign,
    Equal,
    Semicolon,
    // Literals
    Identifier,
    StringLiteral,
    NumberLiteral,
];
export const MyLexer = new Lexer(allTokens);
//# sourceMappingURL=lexer.js.map