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

let part1 = 0;
for (let i = 0; i < input.length; i++) {
  let barcode = input[i];
  part1 += solveBarcode(barcode);
}

let part2 = solveBarcode(input.join(''));

function solveBarcode(barcode) {
  for (let l = 1; l <= barcode.length; l++) {
    let sections = [];
    let idx = 0;
    while (idx < barcode.length) {
      sections.push(barcode.slice(idx, idx + l));
      idx += l;
    }
    
    let found = true;
    let len = sections[0].length;
    for (let s = 0; s < len; s++) {
      let curChars = sections.map(n => n[s] ?? '?');
      let match = curChars.find(n => n !== '?');
      if (match === undefined) continue;
      if (curChars.some(n => n !== '?' && n !== match)) {
        found = false;
        break;
      }
    }

    if (found) {
      return l;
    }
  }
}

console.log("----- OUTPUT -----");
console.log("Part 1:", part1);
console.log("Part 2:", part2);