//---> prevents debug menu closing when code finishes
process.stdin.resume();

//---> opens the file 'cur input"
const fs = require('fs');
try {
  const data = fs.readFileSync('./cur input.txt', 'utf8');
  var input = data.split("\r\n\r\n\r\n");
} catch (err) {
  console.error(err);
}

//Parse input
input = input.map(n => n.split("\r\n\r\n").map(m => m.split("\r\n")));
let rooms = {};
for (let i = 0; i < input.length; i++) {
  let [room, recursive, mundane] = input[i];
  room = room[0].match(/Room "(.+)"/)[1];
  recursive = recursive.map(n => n.split(''));
  mundane = mundane.map(n => n.split(''));
  rooms[room] = {"recursive": recursive, "mundane": mundane};
}

//Find distances from every entrance to every exit for the mundane rooms
const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
let distances = {};
for (const room in rooms) {
  let mundane = rooms[room]["mundane"];
  let width = mundane[0].length - 1;
  let height = mundane.length - 1;
  let exits = {
    "T": [width / 2, 0],
    "R": [width, height / 2],
    "B": [width / 2, height],
    "L": [0, height / 2],
  };
  distances[room] = {};

  for (const side in exits) {
    let [startX, startY] = exits[side];
    let startState = `${startX},${startY}`;
    let queue = [startState];
    let visited = {};
    visited[startState] = 0;

    while (queue.length > 0) {
      let state = queue.shift();
      let [x, y] = state.split(',').map(n => Number(n));
      let weight = visited[state];
      let nextWeight = weight + 1;
      for (let d = 0; d < dirs.length; d++) {
        let [dx, dy] = dirs[d];
        let xx = x + dx;
        let yy = y + dy;
        if (mundane[yy]?.[xx] !== '.') continue;
        let nextState = `${xx},${yy}`;
        if (visited[nextState] !== undefined) continue;
        queue.push(nextState);
        visited[nextState] = nextWeight;
      }
    }

    distances[room][side] = {};
    for (const exit in exits) {
      let dist = visited[exits[exit].join(',')];
      if (dist === undefined) continue;
      distances[room][side][exit] = dist;
    }
  }
}

//Find distances from every entrance to every exit for the recursive rooms
for (let t = 0; t <= 8; t++) {
  let nextDistances = {};
  for (const room in rooms) {
    let recursive = rooms[room]["recursive"];
    let width = recursive[0].length - 1;
    let height = recursive.length - 1;
    let exits = {
      "T": [width / 2, 0],
      "R": [width, height / 2],
      "B": [width / 2, height],
      "L": [0, height / 2],
    };
    nextDistances[room] = {};

    for (const side in exits) {
      let [startX, startY] = exits[side];
      let startState = `${startX},${startY},${side}`;
      let queue = [startState];
      let visited = {};
      visited[startState] = 0;

      while (queue.length > 0) {
        let state = queue.shift();
        let [x, y, curSide] = state.split(',');
        x = Number(x);
        y = Number(y);
        let weight = visited[state];
        let curRoom = recursive[y][x];
        for (let d = 0; d < dirs.length; d++) {
          let [dx, dy] = dirs[d];
          let xx = x + dx;
          let yy = y + dy;
          let nextSide = ["T", "R", "B", "L"][d];
          let nextWeight = weight + distances[curRoom][curSide][nextSide];
          if (isNaN(nextWeight)) continue;
          let nextState;
          if (recursive[yy]?.[xx] === undefined) {
            nextState = `${x},${y},${nextSide}`;
          } else {
            nextSide = ["B", "L", "T", "R"][d];
            nextState = `${xx},${yy},${nextSide}`;
            nextWeight++;
          }
          if (visited[nextState] !== undefined) continue;
          let insert = queue.findIndex(n => visited[n] > nextWeight);
          if (insert === -1) {
            queue.push(nextState);
          } else {
            queue.splice(insert, 0, nextState);
          }
          visited[nextState] = nextWeight;
        }
      }

      nextDistances[room][side] = {};
      for (const exit in exits) {
        let dist = visited[`${exits[exit].join(',')},${exit}`];
        if (dist === undefined) continue;
        nextDistances[room][side][exit] = dist;
      }
    }
  }
  distances = nextDistances;
}
let part1 = distances["T"]["L"]["R"];

console.log("----- OUTPUT -----");
console.log("Part 1:", part1);
console.log("Part 2:", ":)");