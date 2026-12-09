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

let grid = input.map(n => n.split(''));

//Directions a trace can be entered if it's relatively [up, right, down, left]
const enter = {
  '#': [false, false, false, false],
  '|': [true, false, true, false],
  '-': [false, true, false, true],
  'F': [true, false, false, true],
  '7': [true, true, false, false],
  'L': [false, false, true, true],
  'J': [false, true, true, false],
};

//Directions a trace can be exited [up, right, down, left]
const exit = {
  '|': [true, false, true, false],
  '-': [false, true, false, true],
  'F': [false, true, true, false],
  '7': [false, false, true, true],
  'L': [true, true, false, false],
  'J': [true, false, false, true],
};

//Traces that may be placed 
const placeable = ['|', '-', 'F', '7', 'L', 'J'];

//Print times of traces
const printTimes = {
  '|': 2,
  '-': 3,
  'F': 5,
  '7': 7,
  'L': 11,
  'J': 13,
};

const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];

//Find quantity of #s and location of .s
let obstructions = 0;
let damaged = [];
for (let y = 0; y < grid.length; y++) {
  for (let x = 0; x < grid[y].length; x++) {
    if (grid[y][x] === '#') obstructions++;
    if (grid[y][x] !== '.') continue;
    damaged.push([x, y]);
  }
}
const lineLength = (grid.length * grid[0].length) - obstructions;

//Iteratively solve any .s that only have one possibility
//Returns the .s that were removed, or false if the given grid was invalid
function solveDamaged(damaged, grid) {
  let removed = [];
  let changed = true;
  while (changed) {
    changed = false;
    for (let d = 0; d < damaged.length; d++) {
      let [x, y] = damaged[d];
      let valid = getValid([x, y], grid);
      if (valid.length > 1) continue;
      if (valid.length === 0) return false;
      grid[y][x] = valid[0];
      removed.push(damaged.splice(d--, 1)[0]);
      changed = true;
    }
  }
  return removed;
}

//Returns all valid traces that can be placed at a location
function getValid(location, grid) {
  let [x, y] = location;

  let up = grid[y - 1]?.[x] ?? '#';
  let right = grid[y]?.[x + 1] ?? '#';
  let down = grid[y + 1]?.[x] ?? '#';
  let left = grid[y]?.[x - 1] ?? '#';

  let valid = [];
  for (let p = 0; p < placeable.length; p++) {
    let place = placeable[p];
    if (up !== '.' && exit[place][0] !== enter[up][0]) continue;
    if (right !== '.' && exit[place][1] !== enter[right][1]) continue;
    if (down !== '.' && exit[place][2] !== enter[down][2]) continue;
    if (left !== '.' && exit[place][3] !== enter[left][3]) continue;
    valid.push(place);
  }
  return valid;
}

//Gets the print time of a grid
function getPrintTime(grid) {
  let printTime = 0;
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      let trace = grid[y][x];
      let baseTime = printTimes[trace];
      if (baseTime === undefined) continue;
      let positionFactor = 1;
      positionFactor += y;
      positionFactor += x * 1000;
      printTime += baseTime * positionFactor;
    }
  }
  return printTime;
}

//Part 2. Completes the full grid by testing any . with its valid traces, and removing any that result in an invalid grid.
//If a . only has one valid trace that doesn't create a loop, the . is solved.
function completeGrid() {
  while (damaged.length > 0) {
    let [x, y] = damaged.shift();
    let valid = getValid([x, y], grid);
    for (let v = 0; v < valid.length; v++) {
      let trace = valid[v];
      let nextDamaged = structuredClone(damaged);
      let nextGrid = structuredClone(grid);
      nextGrid[y][x] = trace;
      let removed = solveDamaged(nextDamaged, nextGrid);
      if (removed === false) {
        valid.splice(v--, 1);
        continue;
      }
      while (removed.length > 0) {
        let start = removed.shift();
        let [loop, visited] = followLine(start, nextGrid);
        if (visited.length === lineLength) return nextGrid;
        if (loop) {
          valid.splice(v--, 1);
          break;
        }
        removed = removed.filter(n => !visited.some(m => m[0] === n[0] && m[1] === n[1]));
      }
    }

    if (valid.length === 1) {
      grid[y][x] = valid[0];
      solveDamaged(damaged, grid);
    } else {
      damaged.push([x, y]);
    }
  }
}

//Follows a line on the grid until it finds a . or the line loops.
function followLine(start, grid) {
  let loop = true;
  let queue = [start];
  let visited = [start];
  while (queue.length > 0) {
    let [x, y] = queue.shift();
    let trace = grid[y][x];
    if (trace === '.') {
      loop = false;
      continue;
    }
    let moves = exit[trace];
    for (let d = 0; d < dirs.length; d++) {
      if (!moves[d]) continue;
      let [dx, dy] = dirs[d];
      let xx = x + dx;
      let yy = y + dy;
      if (visited.some(n => n[0] === xx && n[1] === yy)) continue;
      queue.push([xx, yy]);
      visited.push([xx, yy]);
    }
  }
  return [loop, visited];
}

solveDamaged(damaged, grid);
let part1 = getPrintTime(grid);
let part2 = getPrintTime(completeGrid());

console.log("----- OUTPUT -----");
console.log("Part 1:", part1);
console.log("Part 2:", part2);