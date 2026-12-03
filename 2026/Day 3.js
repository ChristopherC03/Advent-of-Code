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

input = input.map(n => n.split(''));
let width = input[0].length;
let height = input.length;
let part1 = 0;
let part2 = 0;
for (let x1 = 0; x1 < width; x1++) {
  for (let y1 = 0; y1 < height; y1++) {
    if (input[y1][x1] !== '#') continue;

    for (let dx = 1; dx < width; dx++) {
      for (let dy = 0; dy < height; dy++) {
        let x2 = x1 + dx;
        let y2 = y1 + dy;
        if (input[y2]?.[x2] !== '#') continue;

        y2 += dx;
        x2 -= dy;
        if (input[y2]?.[x2] !== '#') continue;

        y2 -= dy;
        x2 -= dx;
        if (input[y2]?.[x2] !== '#') continue;

        if (dy === 0) part1++;
        part2++;
      }
    }
  }
}

console.log("----- OUTPUT -----");
console.log("Part 1:", part1);
console.log("Part 2:", part2);
