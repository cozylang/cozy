import { createToken, Lexer } from "chevrotain";
// --------- Whitespace / Comments ---------
export const WhiteSpace = createToken({
    name: "WhiteSpace",
    pattern: /[ \t\r\n]+/,
    group: Lexer.SKIPPED
});
export const LineComment = createToken({
    name: "LineComment",
    pattern: /\/\/[^\n]*/,
    group: Lexer.SKIPPED
});
export const BlockComment = createToken({
    name: "BlockComment",
    pattern: /\/\*[\s\S]*?\*\//,
    group: Lexer.SKIPPED
});
// --------- Keywords ---------
export const Var = createToken({ name: "Var", pattern: /var\b/ });
export const Fn = createToken({ name: "Fn", pattern: /fn\b/ });
export const If = createToken({ name: "If", pattern: /if\b/ });
export const Else = createToken({ name: "Else", pattern: /else\b/ });
export const While = createToken({ name: "While", pattern: /while\b/ });
export const Return = createToken({ name: "Return", pattern: /return\b/ });
export const True = createToken({ name: "True", pattern: /true\b/ });
export const False = createToken({ name: "False", pattern: /false\b/ });
export const Null = createToken({ name: "Null", pattern: /null\b/ });
// "class" must be forbidden explicitly
export const ClassKw = createToken({ name: "ClassKw", pattern: /class\b/ });
// --------- Identifiers & Literals ---------
export const NumberLiteral = createToken({
    name: "NumberLiteral",
    // integers for simplicity
    pattern: /0|[1-9]\d*/
});
export const StringLiteral = createToken({
    name: "StringLiteral",
    // simple string literal with escapes
    pattern: /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/
});
export const Identifier = createToken({
    name: "Identifier",
    pattern: /[a-zA-Z_][a-zA-Z0-9_]*/
});
// --------- Operators / Punctuators ---------
export const LCurly = createToken({ name: "LCurly", pattern: /\{/ });
export const RCurly = createToken({ name: "RCurly", pattern: /\}/ });
export const LParen = createToken({ name: "LParen", pattern: /\(/ });
export const RParen = createToken({ name: "RParen", pattern: /\)/ });
export const Comma = createToken({ name: "Comma", pattern: /,/ });
export const Semicolon = createToken({ name: "Semicolon", pattern: /;/ });
// Order matters: longer patterns first
export const EqEq = createToken({ name: "EqEq", pattern: /==/ });
export const NotEq = createToken({ name: "NotEq", pattern: /!=/ });
export const GreaterEq = createToken({ name: "GreaterEq", pattern: />=/ });
export const LessEq = createToken({ name: "LessEq", pattern: /<=/ });
export const Assign = createToken({ name: "Assign", pattern: /=/ });
export const Plus = createToken({ name: "Plus", pattern: /\+/ });
export const Minus = createToken({ name: "Minus", pattern: /-/ });
export const Star = createToken({ name: "Star", pattern: /\*/ });
export const Slash = createToken({ name: "Slash", pattern: /\// });
export const Bang = createToken({ name: "Bang", pattern: /!/ });
export const Greater = createToken({ name: "Greater", pattern: />/ });
export const Less = createToken({ name: "Less", pattern: /</ });
// The order of tokens for the Lexer: keywords -> others -> Identifier -> WhiteSpace/Comments skipped
export const allTokens = [
    WhiteSpace,
    LineComment,
    BlockComment,
    // keywords
    Var, Fn, If, Else, While, Return, True, False, Null, ClassKw,
    // literals / identifiers
    NumberLiteral, StringLiteral,
    // punctuators / operators
    LCurly, RCurly, LParen, RParen, Comma, Semicolon,
    EqEq, NotEq, GreaterEq, LessEq, Assign,
    Plus, Minus, Star, Slash, Bang, Greater, Less,
    Identifier
];
export const MiniLexer = new Lexer(allTokens);
//# sourceMappingURL=tokens.js.map