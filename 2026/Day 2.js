//---> prevents debug menu closing when code finishes
process.stdin.resume();

//---> opens the file 'cur input"
const fs = require('fs');
try {
  const data = fs.readFileSync('./cur input.txt', 'utf8');
  var input = data.split('');
} catch (err) {
  console.error(err);
}

let path = "roygbv".split('');
let loc = 0;
let part1 = 0;
let waypoints = {};
for (let i = 0; i < input.length; i++) {
  let waypoint = input[i];
  waypoints[waypoint] = (waypoints[waypoint] ?? 0) + 1;

  let nextLoc = path.indexOf(waypoint);
  part1 += getDist(loc, nextLoc);
  loc = nextLoc;
}

let order = [path[0], ...path.slice(1).reverse()];
loc = 0;
let part2 = 0;
for (let i = 0; i < order.length; i++) {
  let waypoint = order[i];
  let times = waypoints[waypoint];
  if (times === undefined) continue;
  let nextLoc = path.indexOf(waypoint);
  part2 += getDist(loc, nextLoc) + ((times - 1) * path.length);
  loc = nextLoc;
}

function getDist(prev, next) {
  if (prev < next) {
    return next - prev;
  }
  return path.length - (prev - next);
}

console.log("----- OUTPUT -----");
console.log("Part 1:", part1);
console.log("Part 2:", part2);