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

let part1 = 2026;
for (let i = 0; i < input.length; i++) {
  let instruction = input[i];
  let test;

  test = instruction.match(/if acc < (-?\d+)$/);
  if (test !== null) {
    if (part1 >= Number(test[1])) continue;
  }

  test = instruction.match(/if acc > (-?\d+)$/);
  if (test !== null) {
    if (part1 <= Number(test[1])) continue;
  }

  test = instruction.match(/^acc = acc \+ (-?\d+)/);
  if (test !== null) {
    part1 += Number(test[1]);
    continue;
  }

  test = instruction.match(/^acc = (-?\d+) - acc/);
  if (test !== null) {
    part1 = Number(test[1]) - part1;
    continue;
  }

  throw `Unknown instruction ${instruction}`;
}

let ranges = [[2026, 2026]];
for (let i = input.length - 1; i >= 0; i--) {
  let instruction = input[i];
  let test;

  test = instruction.match(/^acc = acc \+ (-?\d+)$/);
  if (test !== null) {
    let val = Number(test[1]);
    for (let a = 0; a < ranges.length; a++) {
      let [lower, upper] = ranges[a];
      lower = lower - val;
      upper = upper - val;
      ranges[a] = [lower, upper];
    }
  }

  test = instruction.match(/^acc = acc \+ (-?\d+) if acc < (-?\d+)$/);
  if (test !== null) {
    let val = Number(test[1]);
    let compare = Number(test[2]);

    let nextRanges = [];
    while (ranges.length > 0) {
      let [lower, upper] = ranges.shift();
      if (upper >= compare) {
        nextRanges.push([Math.max(lower, compare), upper]);
      }
      let ifLower = lower - val;
      let ifUpper = Math.min(upper - val, compare - 1);
      if (ifUpper < ifLower) continue;
      nextRanges.push([ifLower, ifUpper]);
    }
    ranges = nextRanges;
  }
  
  test = instruction.match(/^acc = acc \+ (-?\d+) if acc > (-?\d+)$/);
  if (test !== null) {
    let val = Number(test[1]);
    let compare = Number(test[2]);

    let nextRanges = [];
    while (ranges.length > 0) {
      let [lower, upper] = ranges.shift();
      if (lower <= compare) {
        nextRanges.push([lower, Math.min(upper, compare)]);
      }
      let ifLower = Math.max(lower - val, compare + 1);
      let ifUpper = upper - val;
      if (ifUpper < ifLower) continue;
      nextRanges.push([ifLower, ifUpper]);
    }
    ranges = nextRanges;
  }
  
  test = instruction.match(/^acc = (-?\d+) - acc$/);
  if (test !== null) {
    let val = Number(test[1]);
    for (let a = 0; a < ranges.length; a++) {
      let [lower, upper] = ranges[a];
      let nextLower = val - upper;
      upper = val - lower;
      lower = nextLower;
      ranges[a] = [lower, upper];
    }
    continue;
  }
  
  test = instruction.match(/^acc = (-?\d+) - acc if acc < (-?\d+)$/);
  if (test !== null) {
    let val = Number(test[1]);
    let compare = Number(test[2]);

    let nextRanges = [];
    while (ranges.length > 0) {
      let [lower, upper] = ranges.shift();
      if (upper >= compare) {
        nextRanges.push([Math.max(lower, compare), upper]);
      }
      let ifLower = val - upper;
      let ifUpper = Math.min(val - lower, compare - 1);
      if (ifUpper < ifLower) continue;
      nextRanges.push([ifLower, ifUpper]);
    }
    ranges = nextRanges;
  }
  
  test = instruction.match(/^acc = (-?\d+) - acc if acc > (-?\d+)$/);
  if (test !== null) {
    let val = Number(test[1]);
    let compare = Number(test[2]);

    let nextRanges = [];
    while (ranges.length > 0) {
      let [lower, upper] = ranges.shift();
      if (lower <= compare) {
        nextRanges.push([lower, Math.min(upper, compare)]);
      }
      let ifLower = Math.max(val - upper, compare + 1);
      let ifUpper = val - lower;
      if (ifUpper < ifLower) continue;
      nextRanges.push([ifLower, ifUpper]);
    }
    ranges = nextRanges;
  }
  
  ranges.sort((a, b) => a[0] - b[0]);
  let mergedRanges = [ranges.shift()];
  while (ranges.length > 0) {
    let [lower, upper] = ranges.shift();
    let possibleMerge = mergedRanges.findIndex(n => n[1] <= lower);
    if (possibleMerge !== -1) {
      let [lowerM, upperM] = mergedRanges[possibleMerge];
      if (upperM >= lower - 1) {
        mergedRanges[possibleMerge][1] = Math.max(upper, upperM);
        continue;
      }
    }
    mergedRanges.push([lower, upper]);
  }
  ranges = mergedRanges;
}
let part2 = ranges.map(n => (n[1] - n[0]) + 1).reduce((a, b) => a + b);

console.log("----- OUTPUT -----");
console.log("Part 1:", part1);
console.log("Part 2:", part2);