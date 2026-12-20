// Procedural pixel-art sprite generator using offscreen canvases
const Sprites = (() => {
  function makeCanvas(w, h, drawFn) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    drawFn(ctx, w, h);
    return c;
  }

  // Courier sprite (28x28) — royal blue/gold tunic, crimson cape, parchment scroll
  const courier = makeCanvas(28, 28, (ctx) => {
    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(6, 23, 16, 4);
    // Crimson cape
    ctx.fillStyle = "#9e2424";
    ctx.fillRect(6, 11, 16, 11);
    // Tunic body
    ctx.fillStyle = "#2b59c3";
    ctx.fillRect(8, 11, 12, 11);
    // Gold belt
    ctx.fillStyle = "#e5b84b";
    ctx.fillRect(8, 17, 12, 2);
    // Boots
    ctx.fillStyle = "#3b2818";
    ctx.fillRect(9, 22, 4, 3);
    ctx.fillRect(15, 22, 4, 3);
    // Head
    ctx.fillStyle = "#f2c6a0";
    ctx.fillRect(9, 4, 10, 8);
    // Eyes
    ctx.fillStyle = "#1b1620";
    ctx.fillRect(11, 7, 2, 2);
    ctx.fillRect(15, 7, 2, 2);
    // Courier cap
    ctx.fillStyle = "#1f408f";
    ctx.fillRect(8, 2, 12, 3);
    ctx.fillStyle = "#e5b84b";
    ctx.fillRect(17, 1, 3, 2); // feather
    // Parchment scroll in hand
    ctx.fillStyle = "#f5e6c4";
    ctx.fillRect(20, 13, 5, 6);
    ctx.fillStyle = "#c93b3b";
    ctx.fillRect(21, 15, 3, 2); // wax seal
  });

  // Royal Guard sprite (28x28) — steel armor, plumed helmet, halberd/spear
  const guard = makeCanvas(28, 28, (ctx) => {
    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.38)";
    ctx.fillRect(6, 23, 16, 4);
    // Armor body
    ctx.fillStyle = "#6c7382";
    ctx.fillRect(8, 11, 12, 11);
    ctx.fillStyle = "#9aa2b3";
    ctx.fillRect(9, 12, 10, 4);
    // Crimson sash
    ctx.fillStyle = "#b32d2d";
    ctx.fillRect(8, 17, 12, 2);
    // Boots
    ctx.fillStyle = "#26282e";
    ctx.fillRect(9, 22, 4, 3);
    ctx.fillRect(15, 22, 4, 3);
    // Helmet
    ctx.fillStyle = "#8890a1";
    ctx.fillRect(9, 3, 10, 9);
    // Visor slit
    ctx.fillStyle = "#1a1721";
    ctx.fillRect(10, 7, 8, 2);
    // Red plume
    ctx.fillStyle = "#d93838";
    ctx.fillRect(11, 0, 6, 3);
    // Spear / Halberd
    ctx.fillStyle = "#5c3b20";
    ctx.fillRect(22, 5, 2, 20);
    ctx.fillStyle = "#cfd6e3";
    ctx.fillRect(21, 1, 4, 5);
  });

  // Moving Spike/Blade Hazard (24x24)
  const hazard = makeCanvas(24, 24, (ctx) => {
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(4, 19, 16, 4);
    // Outer spikes
    ctx.fillStyle = "#c8d0de";
    ctx.fillRect(10, 1, 4, 22);
    ctx.fillRect(1, 10, 22, 4);
    ctx.fillRect(4, 4, 16, 16);
    // Inner core
    ctx.fillStyle = "#484e5c";
    ctx.fillRect(6, 6, 12, 12);
    // Glowing danger center
    ctx.fillStyle = "#e03e3e";
    ctx.fillRect(9, 9, 6, 6);
  });

  // Delivery Target Pedestal (32x32)
  const target = makeCanvas(32, 32, (ctx) => {
    // Base stone
    ctx.fillStyle = "#3c3547";
    ctx.fillRect(4, 20, 24, 8);
    ctx.fillStyle = "#564c66";
    ctx.fillRect(6, 14, 20, 8);
    // Gold trim
    ctx.fillStyle = "#e5b84b";
    ctx.fillRect(6, 14, 20, 2);
    // Royal cushion
    ctx.fillStyle = "#9e2424";
    ctx.fillRect(9, 9, 14, 5);
    // Wax seal / crown emblem
    ctx.fillStyle = "#ffd966";
    ctx.fillRect(13, 6, 6, 4);
  });

  // Delivered Target (32x32)
  const targetDone = makeCanvas(32, 32, (ctx) => {
    ctx.fillStyle = "#2d2836";
    ctx.fillRect(4, 20, 24, 8);
    ctx.fillStyle = "#3e374a";
    ctx.fillRect(6, 14, 20, 8);
    ctx.fillStyle = "#3ba86b";
    ctx.fillRect(6, 14, 20, 2);
    // Delivered scroll
    ctx.fillStyle = "#f5e6c4";
    ctx.fillRect(10, 8, 12, 6);
    ctx.fillStyle = "#3ba86b";
    ctx.fillRect(14, 10, 4, 3);
  });

  // Stone Wall Tile (40x40)
  const wallTile = makeCanvas(40, 40, (ctx) => {
    ctx.fillStyle = "#2d2638";
    ctx.fillRect(0, 0, 40, 40);
    // Brick pattern
    ctx.fillStyle = "#3b3248";
    ctx.fillRect(2, 2, 17, 17);
    ctx.fillRect(21, 2, 17, 17);
    ctx.fillRect(2, 21, 8, 17);
    ctx.fillRect(12, 21, 17, 17);
    ctx.fillRect(31, 21, 7, 17);
    // Top highlight
    ctx.fillStyle = "#4d425e";
    ctx.fillRect(2, 2, 17, 2);
    ctx.fillRect(21, 2, 17, 2);
    ctx.fillRect(12, 21, 17, 2);
  });

  // Cobblestone Floor Tile (40x40)
  const floorTile = makeCanvas(40, 40, (ctx) => {
    ctx.fillStyle = "#1b1722";
    ctx.fillRect(0, 0, 40, 40);
    ctx.fillStyle = "#221d2b";
    ctx.fillRect(1, 1, 18, 18);
    ctx.fillRect(21, 1, 18, 18);
    ctx.fillRect(1, 21, 18, 18);
    ctx.fillRect(21, 21, 18, 18);
  });

  return {
    courier,
    guard,
    hazard,
    target,
    targetDone,
    wallTile,
    floorTile,
  };
})();
