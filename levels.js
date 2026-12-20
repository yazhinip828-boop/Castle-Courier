// 20x13 grid at 40px per tile = 800x520 canvas
const TILE_SIZE = 40;

function parseWallGrid(rows) {
  const walls = [];
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < rows[r].length; c++) {
      if (rows[r][c] === "#") {
        walls.push({
          x: c * TILE_SIZE,
          y: r * TILE_SIZE,
          w: TILE_SIZE,
          h: TILE_SIZE,
        });
      }
    }
  }
  return walls;
}

function tileCenter(col, row) {
  return {
    x: col * TILE_SIZE + TILE_SIZE / 2,
    y: row * TILE_SIZE + TILE_SIZE / 2,
  };
}

const LEVELS = [
  {
    id: 1,
    name: "The Outer Hall",
    description: "Learn the castle layout and deliver the royal scroll to the marked pedestal.",
    timeLimit: 35,
    spawn: tileCenter(2, 6),
    targets: [tileCenter(17, 6)],
    walls: parseWallGrid([
      "####################",
      "#..................#",
      "#....##......##....#",
      "#....##......##....#",
      "#..................#",
      "#........##........#",
      "#........##........#",
      "#........##........#",
      "#..................#",
      "#....##......##....#",
      "#....##......##....#",
      "#..................#",
      "####################",
    ]),
    patrols: [],
  },
  {
    id: 2,
    name: "The Twin Dispatch",
    description: "Deliver to both chambers while avoiding the patrolling guard.",
    timeLimit: 40,
    spawn: tileCenter(2, 6),
    targets: [tileCenter(16, 2), tileCenter(16, 10)],
    walls: parseWallGrid([
      "####################",
      "#..................#",
      "#...###......###...#",
      "#...#..........#...#",
      "#...#....##....#...#",
      "#........##........#",
      "#..................#",
      "#........##........#",
      "#...#....##....#...#",
      "#...#..........#...#",
      "#...###......###...#",
      "#..................#",
      "####################",
    ]),
    patrols: [
      {
        type: "guard",
        speed: 125,
        radius: 12,
        waypoints: [tileCenter(12, 2), tileCenter(12, 10)],
      },
    ],
  },
  {
    id: 3,
    name: "The Guarded Passage",
    description: "Navigate narrow corridors and time your crossings past two patrolling guards.",
    timeLimit: 42,
    spawn: tileCenter(2, 10),
    targets: [tileCenter(17, 2)],
    walls: parseWallGrid([
      "####################",
      "#......#...........#",
      "#..##..#..#######..#",
      "#..##.....#........#",
      "#..#####..#..####..#",
      "#.........#..#.....#",
      "#####..####..#..####",
      "#............#.....#",
      "#..####..#####..#..#",
      "#.....#.........#..#",
      "#..#..#..#####..#..#",
      "#..#...............#",
      "####################",
    ]),
    patrols: [
      {
        type: "guard",
        speed: 135,
        radius: 12,
        waypoints: [tileCenter(5, 5), tileCenter(5, 11)],
      },
      {
        type: "guard",
        speed: 145,
        radius: 12,
        waypoints: [tileCenter(14, 1), tileCenter(14, 9)],
      },
    ],
  },
  {
    id: 4,
    name: "The Inner Keep",
    description: "Three dispatches, tighter corridors, and overlapping patrols. Plan your route!",
    timeLimit: 45,
    spawn: tileCenter(10, 6),
    targets: [tileCenter(2, 2), tileCenter(17, 2), tileCenter(17, 10)],
    walls: parseWallGrid([
      "####################",
      "#........##........#",
      "#..####..##..####..#",
      "#..#............#..#",
      "#..#..########..#..#",
      "#..................#",
      "#....##......##....#",
      "#..................#",
      "#..#..########..#..#",
      "#..#............#..#",
      "#..####..##..####..#",
      "#........##........#",
      "####################",
    ]),
    patrols: [
      {
        type: "guard",
        speed: 150,
        radius: 12,
        waypoints: [tileCenter(4, 5), tileCenter(15, 5)],
      },
      {
        type: "guard",
        speed: 150,
        radius: 12,
        waypoints: [tileCenter(15, 7), tileCenter(4, 7)],
      },
      {
        type: "hazard",
        speed: 165,
        radius: 11,
        waypoints: [tileCenter(6, 1), tileCenter(6, 11)],
      },
    ],
  },
  {
    id: 5,
    name: "The Throne Room",
    description: "The final gauntlet. Deliver all three royal decrees before the hourglass runs dry.",
    timeLimit: 45,
    spawn: tileCenter(2, 6),
    targets: [tileCenter(9, 2), tileCenter(9, 10), tileCenter(17, 6)],
    walls: parseWallGrid([
      "####################",
      "#......#....#......#",
      "#..##..#....#..##..#",
      "#..##..........##..#",
      "#......######......#",
      "#..##..........##..#",
      "#......#....#......#",
      "#..##..........##..#",
      "#......######......#",
      "#..##..........##..#",
      "#..##..#....#..##..#",
      "#......#....#......#",
      "####################",
    ]),
    patrols: [
      {
        type: "guard",
        speed: 160,
        radius: 12,
        waypoints: [tileCenter(5, 1), tileCenter(5, 11)],
      },
      {
        type: "guard",
        speed: 160,
        radius: 12,
        waypoints: [tileCenter(14, 11), tileCenter(14, 1)],
      },
      {
        type: "hazard",
        speed: 185,
        radius: 11,
        waypoints: [tileCenter(6, 3), tileCenter(13, 3)],
      },
      {
        type: "hazard",
        speed: 185,
        radius: 11,
        waypoints: [tileCenter(13, 9), tileCenter(6, 9)],
      },
    ],
  },
];
