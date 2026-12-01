//---> prevents debug menu closing when code finishes
process.stdin.resume();

//---> opens the file 'cur input"
const fs = require('fs');
try {
  const data = fs.readFileSync('./cur input.txt', 'utf8');
  var input = data.split("\r\n");
} catch (err) {
  console.error(err);
}

input = input.map(n => Number(n));
let IDs = {};
for (let i = 0; i < input.length; i++) {
  let ID = input[i];
  IDs[ID] = (IDs[ID] ?? 0) + 1;
}
IDs = Object.entries(IDs).sort((a, b) => b[1] - a[1]).map(n => Number(n[0]));
let part1 = IDs.slice(0, 3).reduce((a, b) => a * b);
let part2 = IDs.slice(-3).reduce((a, b) => a * b);

console.log("----- OUTPUT -----");
console.log("Part 1:", part1);
console.log("Part 2:", part2);
