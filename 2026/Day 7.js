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

let instructions = [];
let locations = {};
for (let i = 0; i < input.length; i++) {
  let instruction = input[i];
  let test;

  //Location directly given
  test = instruction.match(/(.+) is at ([+-]?\d+),([+-]?\d+)/);
  if (test !== null) {
    let [_, id, x, y] = test;
    locations[id] = [Number(x), Number(y)];
    continue;
  }

  test = instruction.match(/(.+) is ([+-]?\d+),([+-]?\d+) from (.+)/);
  if (test !== null) {
    let [_, id1, dx, dy, id2] = test;
    instructions.push(["Relative", id1, id2, Number(dx), Number(dy)]);
    instructions.push(["Relative", id2, id1, Number(dx) * -1, Number(dy) * -1]);
  }

  test = instruction.match(/(.+) is between (.+) and (.+)/);
  if (test !== null) {
    let [_, id1, id2, id3] = test;
    instructions.push(["Between", id2, id1, id3]);
    instructions.push(["Between", id3, id1, id2]);
  }
}

while (locations["SHOVEL"] === undefined || locations["X"] === undefined) {
  let instruction = instructions.shift();

  if (instruction[0] === "Relative") {
    let [_, id1, id2, dx, dy] = instruction;

    let loc1 = locations[id1];
    let loc2 = locations[id2];

    //Unknown location is relative to known location
    if (loc2 !== undefined) {
      let x = loc2[0] + dx;
      let y = loc2[1] + dy;
      if (loc1 !== undefined && (loc1[0] !== x || loc1[1] !== y)) throw `Unexpected inconsistency with instruction ${instruction}`;
      locations[id1] = [x, y];
      continue;
    }

    instructions.push(instruction);
  }
  
  else {
    let [_, id1, id2, id3] = instruction;

    let loc1 = locations[id1];
    let loc2 = locations[id2];
    let loc3 = locations[id3];

    //Middle and one side are known, other side unknown
    if (loc1 !== undefined && loc2 !== undefined) {
      let x = (2 * loc2[0]) - loc1[0];
      let y = (2 * loc2[1]) - loc1[1];
      if (loc3 !== undefined && (loc3[0] !== x || loc3[1] !== y)) throw `Unexpected inconsistency with instruction ${instruction}`;
      locations[id3] = [x, y];
      continue;
    }

    //Both sides are known, middle unknown
    if (loc1 !== undefined && loc3 !== undefined) {
      let x = (loc1[0] + loc3[0]) / 2;
      let y = (loc1[1] + loc3[1]) / 2;
      if (loc2 !== undefined && (loc2[0] !== x || loc2[1] !== y)) throw `Unexpected inconsistency with instruction ${instruction}`;
      locations[id2] = [x, y];
      continue;
    }

    for (let i = 0; i < instructions.length; i++) {
      let compareInstruction = instructions[i];
      if (compareInstruction[0] !== "Between") continue;
      let [_, id4, id5, id6] = compareInstruction;

      //A1 is between B and C; A2 is between B and C; A1 = A2
      if (loc2 !== undefined && id1 === id4 && id3 === id6) {
        let [x, y] = loc2;
        let loc5 = locations[id5];
        if (loc5 !== undefined && (loc5[0] !== x || loc5[1] !== y)) throw `Unexpected inconsistency with instruction ${instruction}`;
        locations[id5] = [x, y];
        continue;
      }

      //A is between B1 and C; A is between B2 and C; B1 = B2
      if (loc1 !== undefined && id2 === id5 && id3 === id6) {
        let [x, y] = loc1;
        let loc4 = locations[id4];
        if (loc4 !== undefined && (loc4[0] !== x || loc4[1] !== y)) throw `Unexpected inconsistency with instruction ${instruction}`;
        locations[id4] = [x, y];
        continue;
      }

      //A1 is between B1 and C1; A2 is between B2 and C2;
      //B1 is (dx1, dy1) from B2; C1 is (dx2, dy2) from C2;
      //dx1 === dx2 && dy1 === dy2; A1 is (dx, dy) from A2
      if (loc2 !== undefined && id1 !== id4 && id2 !== id5 && id3 !== id6) {
        let relative1 = instructions.find(n => n[0] === "Relative" && n[1] === id1 && n[2] === id4);
        if (relative1 === undefined) continue;
        let dx1 = relative1[3];
        let dy1 = relative1[4];
        let relative2 = instructions.find(n => n[0] === "Relative" && n[1] === id3 && n[2] === id6);
        if (relative2 === undefined) continue;
        let dx2 = relative2[3];
        let dy2 = relative2[4];
        if (dx1 !== dx2 || dy1 !== dy2) continue;
        let x = loc2[0] - dx1;
        let y = loc2[1] - dy1;
        let loc5 = locations[id5];
        if (loc5 !== undefined && (loc5[0] !== x || loc5[1] !== y)) throw `Unexpected inconsistency with instruction ${instruction}`;
        locations[id5] = [x, y];
        continue;
      }
    }

    instructions.push(instruction);
  }
}

let part1 = locations["SHOVEL"].join(',');
let part2 = locations["X"].join(',');

console.log("----- OUTPUT -----");
console.log("Part 1:", part1);
console.log("Part 2:", part2);