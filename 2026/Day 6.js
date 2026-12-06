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

//Create the graph of light connections
let graph = {};
for (let i = 0; i < input.length; i++) {
  let [light, connections] = input[i].split('-');
  light = Number(light);
  connections = connections.split(',').map(n => Number(n));

  graph[light] = graph[light] ?? [];
  for (let c = 0; c < connections.length; c++) {
    let connection = connections[c];
    graph[connection] = graph[connection] ?? [];
    graph[light].push(connection);
    graph[connection].push(light);
  }
}

//Find a random corner. This will be considered (0, 0)
let corner;
for (const light in graph) {
  if (graph[light].length === 2) {
    corner = Number(light);
    break;
  }
}

//Create the top row of the map
let top = [corner, graph[corner][0]];
while (true) {
  let cur = top[top.length - 1];
  let connections = graph[cur];
  let next = connections.filter(n => !top.includes(n) && graph[n].length < 4)[0];
  top.push(next);
  if (graph[next].length === 2) break;
}

//Fill in the rest of the map
let size = top.length;
let placed = [...top];
let map = [top];
for (let y = 1; y < size; y++) {
  let row = map[map.length - 1];
  let nextRow = [];
  for (let x = 0; x < size; x++) {
    let above = row[x];
    let left = nextRow[nextRow.length - 1];
    let next = graph[above];
    if (left !== undefined) next = next.filter(n => graph[left].includes(n));
    next = next.find(n => !placed.includes(n));
    nextRow.push(next);
    placed.push(next);
  }
  map.push(nextRow);
}

//Get the middle coordinate for Part 1
let middle = (size - 1) / 2;
let part1 = map[middle][middle];

//Find the locations of relevant lights in Part 2
let find = [1, 2, 3, 2026];
//let find = [1, 2, 3, 7]; //Use this line for the example! (1/3)
let locations = {};
for (let y = 0; y < map.length; y++) {
  for (let x = 0; x < map[y].length; x++) {
    let light = map[y][x];
    if (find.includes(light)) {
      locations[light] = [x, y];
    }
  }
}

//Get the distances between lights 1, 2, and 3
let expectedLocs = [[47, 30], [29, 59], [56, 35]];
//let expectedLocs = [[11, 20], [10, 22], [12, 20]]; //Use this line for the example! (2/3)
let distances = getDistances([locations[1], locations[2], locations[3]]);
let expectedDistances = getDistances(expectedLocs);
function getDistances(locs) {
  let distances = [];
  for (let d1 = 0; d1 < locs.length; d1++) {
    let [x1, y1] = locs[d1];
    for (let d2 = d1 + 1; d2 < locs.length; d2++) {
      let [x2, y2] = locs[d2];
      let xDiff = x2 - x1;
      let xSign = Math.sign(x2 - x1);
      xDiff *= xSign;
      let yDiff = y2 - y1;
      let ySign = Math.sign(y2 - y1);
      yDiff *= ySign;
      distances.push(xSign, xDiff, ySign, yDiff);
    }
  }
  return distances;
}

//Distances between x and y values are swapped
if (distances[1] !== expectedDistances[1]) {
  //Rotate 90 degrees
  if (distances[1] !== expectedDistances[3]) throw "Something's wrong with the distances between lights 1 and 2.";
  for (let f = 0; f < find.length; f++) {
    let light = find[f];
    let [x, y] = locations[light];
    locations[light] = [-y, x];
  }
  distances = getDistances([locations[1], locations[2], locations[3]]);
}

//Sign of x values do not match up
if (distances[0] !== expectedDistances[0]) {
  //Flip on the y axis
  for (let f = 0; f < find.length; f++) {
    let light = find[f];
    let [x, y] = locations[light];
    locations[light] = [(middle * 2) - x, y];
  }
  distances = getDistances([locations[1], locations[2], locations[3]]);
}

//Sign of y values do not match up
if (distances[2] !== expectedDistances[2]) {
  //Flip on the x axis
  for (let f = 0; f < find.length; f++) {
    let light = find[f];
    let [x, y] = locations[light];
    locations[light] = [x, (middle * 2) - y];
  }
  distances = getDistances([locations[1], locations[2], locations[3]]);
}

if (distances.some((n, idx) => n !== expectedDistances[idx])) throw "Something went wrong with rotation.";

//Apply an offset, because the top-left corner is not actually (0, 0)
let [dx, dy] = expectedLocs[0].map((n, idx) => n - locations[1][idx]);
for (let f = 0; f < find.length; f++) {
  let light = find[f];
  let [x, y] = locations[light];
  locations[light] = [x + dx, y + dy];
}

if (expectedLocs.some((n, idx1) => n.some((m, idx2) => m !== locations[idx1 + 1][idx2]))) throw "Something went wrong with applying the offset.";

let part2 = locations[2026].join(',');
//let part2 = locations[7].join(','); //Use this line for the example! (3/3)

console.log("----- OUTPUT -----");
console.log("Part 1:", part1);
console.log("Part 2:", part2);