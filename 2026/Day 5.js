//---> prevents debug menu closing when code finishes
process.stdin.resume();

//---> opens the file 'cur input"
const fs = require('fs');
try {
  const data = fs.readFileSync('./cur input.txt', 'utf8');
  var input = data.split(' ');
} catch (err) {
  console.error(err);
}

let buttons = [];
for (let i = 0; i < input.length; i++) {
  let button = input[i];
  let type;

  type = button.match(/\[(\d+)\]/);
  if (type !== null) {
    buttons.push(["Append", Number(type[1])]);
    continue;
  }

  type = button.match(/\[\*(\d+)\]/);
  if (type !== null) {
    buttons.push(["Multiply", Number(type[1])]);
    continue;
  }

  type = button.match(/\[\/(\d+)\]/);
  if (type !== null) {
    buttons.push(["Divide", Number(type[1])]);
    continue;
  }

  type = button.match(/\[(\d+)->(\d+)\]/);
  if (type !== null) {
    buttons.push(["Replace", Number(type[1]), Number(type[2])]);
    continue;
  }

  type = button.match(/\[oct\]/);
  if (type !== null) {
    buttons.push(["Octal"]);
    continue;
  }

  type = button.match(/\[bksp\]/);
  if (type !== null) {
    buttons.push(["Backspace"]);
    continue;
  }

  throw `Unknown button type ${button}`;
}

let found = {0: 0};
let queue = [[0, 0]];
while (queue.length > 0) {
  let [time, presses] = queue.shift();

  for (let b = 0; b < buttons.length; b++) {
    let button = buttons[b];
    let next;
    if (button[0] === "Append") {
      next = Number(`${time}${button[1]}`);
    } else if (button[0] === "Multiply") {
      next = time * button[1];
    } else if (button[0] === "Divide") {
      next = Math.floor(time / button[1]);
    } else if (button[0] === "Replace") {
      next = Number(String(time).split(button[1]).join(button[2]));
    } else if (button[0] === "Octal") {
      next = Number(time.toString(8));
    } else if (button[0] === "Backspace") {
      next = Number(String(time).slice(0, -1));
    }

    if (next < 10000 && found[next] === undefined) {
      queue.push([next, presses + 1]);
      found[next] = presses + 1;
    }
  }
}

let part1 = 0;
let part2 = 0;
for (let time in found) {
  time = Number(time);
  let presses = found[time];
  if (presses <= 3) part1 += time;
  part2 += time;
}

console.log("----- OUTPUT -----");
console.log("Part 1:", part1);
console.log("Part 2:", part2);