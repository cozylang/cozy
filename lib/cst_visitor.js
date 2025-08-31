import { MyParser } from './parser.js';
const parser = new MyParser();
const BaseCstVisitor = parser.getBaseCstVisitorConstructor();
class ToJsVisitor extends BaseCstVisitor {
    constructor() {
        super();
        this.validateVisitor();
    }
    program(ctx) {
        return (ctx.statement || []).map(stmt => this.visit(stmt)).join('\n');
    }
    statement(ctx) {
        if (ctx.variableDeclaration) {
            return this.visit(ctx.variableDeclaration);
        }
        if (ctx.functionDeclaration) {
            return this.visit(ctx.functionDeclaration);
        }
        if (ctx.expressionStatement) {
            return this.visit(ctx.expressionStatement);
        }
        return '';
    }
    variableDeclaration(ctx) {
        let result = `let ${ctx.Identifier[0].image}`;
        if (ctx.expression) {
            result += ` = ${this.visit(ctx.expression)}`;
        }
        return result + ';';
    }
    functionDeclaration(ctx) {
        const name = ctx.Identifier[0].image;
        const params = ctx.parameterList ? this.visit(ctx.parameterList) : '';
        const body = this.visit(ctx.body);
        return `const ${name} = (${params}) => {\n${body}\n};`;
    }
    parameterList(ctx) {
        return ctx.param.map(p => p.image).join(', ');
    }
    expressionStatement(ctx) {
        return this.visit(ctx.expression) + ';';
    }
    expression(ctx) {
        return this.visit(ctx.equalityExpression);
    }
    equalityExpression(ctx) {
        let result = this.visit(ctx.lhs);
        if (ctx.rhs) {
            result += ` === ${this.visit(ctx.rhs)}`;
        }
        return result;
    }
    primaryExpression(ctx) {
        if (ctx.Identifier) {
            return ctx.Identifier[0].image;
        }
        if (ctx.StringLiteral) {
            return ctx.StringLiteral[0].image;
        }
        if (ctx.NumberLiteral) {
            return ctx.NumberLiteral[0].image;
        }
        if (ctx.Null) {
            return 'undefined';
        }
        if (ctx.expression) {
            return `(${this.visit(ctx.expression)})`;
        }
        return '';
    }
}
export const toJsVisitor = new ToJsVisitor();
//# sourceMappingURL=cst_visitor.js.map