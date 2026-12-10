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

let maps = [];
let map = [];
for (let i = 0; i < input.length; i++) {
  if (input[i].length === 0) {
    maps.push(map);
    map = [];
  } else {
    map.push(input[i].split(''));
  }
}
maps.push(map);

let robots = [];
let shelters = [];
for (let m = 0; m < maps.length; m++) {
  let map = maps[m];
  let mapRobots = [];
  let mapShelters = [];
  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map[y].length; x++) {
      if (map[y][x] === '@') mapRobots.push([x, y]);
      if (map[y][x] === 'S') mapShelters.push([x, y]);
    }
  }
  robots.push(mapRobots);
  shelters.push(mapShelters);
}

const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];

//Solve Part 1 backwards (find distance from shelters to robots), to help prune Part 2 later
let part1 = 1;
let mapDistances = [];
for (let m = 0; m < maps.length; m++) {
  let moves = 0;
  let map = maps[m];
  let curShelters = shelters[m];
  let shelterDistances = [];
  for (let s = 0; s < curShelters.length; s++) {
    let [startX, startY] = curShelters[s];
    let startState = `${startX},${startY}`;
    let queue = [startState];
    let visited = {};
    visited[startState] = 0;
    while (queue.length > 0) {
      let curState = queue.shift();
      let [x, y] = curState.split(',').map(n => Number(n));
      let curWeight = visited[curState];
      let nextWeight = curWeight + 1;
      for (let d = 0; d < dirs.length; d++) {
        let [dx, dy] = dirs[d];
        let xx = x + dx;
        let yy = y + dy;
        let destination = map[yy]?.[xx];
        if (destination === '#') continue;
        let nextState = `${xx},${yy}`;
        if (visited[nextState] !== undefined) continue;
        if (destination === '@') moves += nextWeight;
        queue.push(nextState);
        visited[nextState] = nextWeight;
      }
    }
    shelterDistances.push(visited);
  }
  mapDistances.push(shelterDistances);
  part1 *= moves;
}

//Part 2. Similar to Part 1, but move robots to shelters, and prune the queue based on the robots' distances to their respective shelter.
let part2 = 1;
for (let m = 0; m < maps.length; m++) {
  let map = maps[m];
  let startState = robots[m].map(n => n.join(',')).join('|');
  let queue = [startState];
  let visited = {};
  visited[startState] = 0;
  let highestWeight = 0;
  while (queue.length > 0) {
    let curState = queue.shift();
    let curRobots = curState.split('|').map(n => n.split(',').map(k => Number(k)));
    let curWeight = visited[curState];
    let nextWeight = curWeight + 1;
    for (let d = 0; d < dirs.length; d++) {
      let [dx, dy] = dirs[d];
      let nextRobots = [];
      let finished = true;
      for (let r = 0; r < curRobots.length; r++) {
        let [x, y] = curRobots[r];
        let xx = x + dx;
        let yy = y + dy;
        let destination = map[yy]?.[xx];
        if (destination === '#') {
          xx = x;
          yy = y;
        }
        nextRobots.push([xx, yy]);
        if (map[yy]?.[xx] !== 'S') finished = false;
      }
      if (finished) {
        part2 *= nextWeight;
        queue = [];
        break;
      }
      let nextState = nextRobots.map(n => n.join(',')).join('|');
      if (visited[nextState] !== undefined) continue;
      if (nextWeight > highestWeight) {
        let scores = [];
        for (let q = 0; q < queue.length; q++) {
          let scoreState = queue[q];
          let scoreRobots = scoreState.split('|');
          let score = 0;
          for (let r = 0; r < scoreRobots.length; r++) {
            let loc = scoreRobots[r];
            score += mapDistances[m][r][loc];
          }
          scores.push([scoreState, score]);
        }
        scores.sort((a, b) => a[1] - b[1]);
        queue = scores.slice(0, 5000).map(n => n[0]);
        highestWeight = nextWeight;
      }
      queue.push(nextState);
      visited[nextState] = nextWeight;
    }
  }
}

console.log("----- OUTPUT -----");
console.log("Part 1:", part1);
console.log("Part 2:", part2);