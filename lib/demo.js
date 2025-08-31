import { compile } from "./compiler.js";
const source = `
// var -> let, == -> ===, null -> undefined, fn -> arrow, no class
var x = 1;
var y = 2;
fn add(a, b) {
  return a + b;
}
var f = fn(n) {
  if (n == null) {
    return 0;
  } else {
    return n + 1;
  }
}
if (add(x, y) == 3) {
  x = f(x);
}
`;
const { js } = compile(source);
console.log("=== Generated JS ===\n" + js);
//# sourceMappingURL=demo.js.map