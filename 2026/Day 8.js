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

let seed = input[0].split(': ')[1];
let start = Number(input[1].split(': ')[1]) - 1;
let passLength = Number(input[2].split(': ')[1]);

let part1 = findPass(seed, start, passLength);
let part2 = findPass(seed, start + 100000000000000, passLength);

function findPass(seed, start, passLength) {
  let end = start + passLength;
  let reverse = false;

  while (true) {
    let steps = Math.ceil((Math.sqrt(1 + (8 * Math.max(0, (start - seed.length) + 1))) - 1) / 2);
    let seedLength = seed.length + ((steps * (steps - 1)) / 2);
    if (seedLength + steps < end) break;
    let extractOffset = (steps * 2) - 1;
    let passOffset = end - seedLength;
    start = extractOffset - passOffset;
    end = start + passLength;
    reverse = !reverse;
  }

  let n = 1;
  while (seed.length < end) {
    let extract = seed.slice(n - 1, (n * 2) - 1);
    seed += reverseStr(extract);
    n++;
  }

  let password = seed.slice(start, end);
  if (reverse) password = reverseStr(password);
  return password;
}

function reverseStr(str) {
  return str.split('').reverse().join('');
}

console.log("----- OUTPUT -----");
console.log("Part 1:", part1);
console.log("Part 2:", part2);