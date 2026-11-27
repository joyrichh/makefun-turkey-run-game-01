import { VIEW, STAGES, TOTAL_DISTANCE, PALETTE as C, seededRandom } from './config.js';
import { nearbyHaystack } from './world.js';

const TAU = Math.PI * 2;
const serif = 'Georgia, "Times New Roman", serif';
const sans = '"Trebuchet MS", Arial, sans-serif';

function box(ctx, x, y, width, height, radius, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

function oval(ctx, x, y, width, height, fill, rotation = 0, stroke) {
  ctx.beginPath();
  ctx.ellipse(x, y, width, height, rotation, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

function polygon(ctx, points, fill, stroke) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

function line(ctx, points, color = C.ink, width = 3) {
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function text(ctx, value, x, y, size = 16, color = C.ink, face = 'sans', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${face === 'normal' ? 400 : face === 'serif' || face === 'italic' ? 900 : 700} ${size}px ${face === 'serif' || face === 'italic' ? serif : sans}`;
  if (face === 'italic') ctx.font = `italic ${ctx.font}`;
  ctx.textAlign = align;
  ctx.fillText(String(value), x, y);
}

function spaced(ctx, value, x, y, size = 12, color = C.ink, spacing = 2) {
  ctx.save();
  ctx.letterSpacing = `${spacing}px`;
  text(ctx, value, x, y, size, color);
  ctx.restore();
}

function arrow(ctx, x, y, color = C.paper, size = 17) {
  line(ctx, [[x - size, y], [x + size, y], [x + size - 7, y - 7]], color, 2.5);
  line(ctx, [[x + size, y], [x + size - 7, y + 7]], color, 2.5);
}

function leaf(ctx, x, y, size, angle, color) {
  oval(ctx, x, y, size * 0.4, size, color, angle);
  line(ctx, [[x - Math.sin(angle) * size, y + Math.cos(angle) * size], [x + Math.sin(angle) * size * 0.65, y - Math.cos(angle) * size * 0.65]], '#8d593a', 1);
}

function heart(ctx, x, y, size, color) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.9);
  ctx.bezierCurveTo(x - size * 1.8, y - size * 0.1, x - size * 0.7, y - size * 1.5, x, y - size * 0.55);
  ctx.bezierCurveTo(x + size * 0.7, y - size * 1.5, x + size * 1.8, y - size * 0.1, x, y + size * 0.9);
  ctx.fillStyle = color;
  ctx.fill();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.buttons = [];
    this.ratio = 1;
    const paper = document.createElement('canvas');
    paper.width = 192;
    paper.height = 192;
    const grain = paper.getContext('2d');
    const random = seededRandom(811);
    for (let dot = 0; dot < 540; dot += 1) {
      grain.fillStyle = dot % 3 ? '#7952340b' : '#fff7dc1f';
      grain.fillRect(random() * 192, random() * 192, random() * 1.6 + 0.4, 1);
    }
    this.paper = this.ctx.createPattern(paper, 'repeat');
  }

  resize(ratio) {
    this.ratio = ratio;
    this.canvas.width = VIEW.width * ratio;
    this.canvas.height = VIEW.height * ratio;
  }

  tree(x, ground, scale = 1, evergreen = false) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, ground);
    ctx.scale(scale, scale);
    line(ctx, [[0, 0], [3, -184]], evergreen ? '#3e5140' : '#8d6041', 18);
    line(ctx, [[0, -100], [-38, -150]], '#8d6041', 9);
    line(ctx, [[3, -125], [39, -177]], '#8d6041', 8);
    if (evergreen) {
      for (let tier = 0; tier < 4; tier += 1) polygon(ctx, [[-83 + tier * 12, -45 - tier * 44], [0, -170 - tier * 31], [83 - tier * 12, -45 - tier * 44]], ['#49634b', '#3c5b47', '#557253', '#64815a'][tier]);
    } else {
      for (let crown = 0; crown < 11; crown += 1) {
        const angle = crown * 2.38;
        oval(ctx, Math.cos(angle) * 53, -193 + Math.sin(angle) * 38, 44, 39, ['#bb6237', '#ce7f3f', '#df9d4d', '#e4ae5e'][crown % 4], angle * 0.15);
      }
      oval(ctx, -16, -215, 43, 30, '#edb967');
    }
    ctx.restore();
  }

  barnBuilding(x, y, scale) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    polygon(ctx, [[-140, 0], [-140, -167], [0, -265], [140, -167], [140, 0]], '#ad5140');
    for (let plank = -126; plank < 140; plank += 20) line(ctx, [[plank, -160], [plank, -2]], '#984332', 2);
    polygon(ctx, [[-154, -163], [0, -276], [154, -163], [145, -153], [0, -253], [-145, -153]], '#58443a');
    box(ctx, -65, -128, 130, 128, 1, '#763c32', '#e4bd89');
    line(ctx, [[-60, -123], [60, -4], [60, -123], [-60, -4], [-60, -123]], '#dfb280', 7);
    box(ctx, -26, -213, 52, 48, 22, '#f0c574', '#f2d9a5');
    line(ctx, [[-25, -189], [25, -189]], '#e8d0a1', 4);
    line(ctx, [[0, -212], [0, -166]], '#e8d0a1', 4);
    ctx.restore();
  }

  farm(world, time, title = false) {
    const ctx = this.ctx;
    const drift = title ? 0 : world.distance;
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW.ground);
    sky.addColorStop(0, '#fbefd3');
    sky.addColorStop(1, '#efc483');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1280, 800);
    oval(ctx, title ? 994 : 1008 - drift * 0.012 % 150, title ? 279 : 249, title ? 172 : 112, title ? 172 : 112, '#f2c86e');
    for (let cloud = 0; cloud < 5; cloud += 1) {
      const position = ((cloud * 350 + 150 - drift * 0.04) % 1700 + 1700) % 1700 - 180;
      oval(ctx, position, 170 + cloud % 2 * 100, 76, 12, '#fff4d9');
      oval(ctx, position - 20, 157 + cloud % 2 * 100, 36, 20, '#fff4d9');
    }
    ctx.beginPath();
    ctx.moveTo(0, 422);
    for (let hill = 0; hill <= 8; hill += 1) ctx.quadraticCurveTo(hill * 200 - 100, 340 + Math.sin(hill) * 35, hill * 200, 424);
    ctx.lineTo(1280, 622); ctx.lineTo(0, 622); ctx.closePath();
    ctx.fillStyle = '#c6bd80'; ctx.fill();
    this.barnBuilding(title ? 1153 : 1020 - drift * 0.1 % 1600, 522, title ? 0.91 : 0.78);
    ctx.beginPath(); ctx.moveTo(0, 505);
    ctx.bezierCurveTo(320, 443, 490, 553, 800, 478);
    ctx.bezierCurveTo(1000, 447, 1170, 480, 1280, 456);
    ctx.lineTo(1280, 622); ctx.lineTo(0, 622); ctx.closePath();
    ctx.fillStyle = '#dbb061'; ctx.fill();
    for (let row = 0; row < 5; row += 1) {
      ctx.beginPath(); ctx.moveTo(0, 531 + row * 16); ctx.quadraticCurveTo(640, 450 + row * 32, 1280, 516 + row * 20);
      ctx.strokeStyle = row % 2 ? '#e4bc70' : '#c99a4e'; ctx.lineWidth = 3; ctx.stroke();
    }
    for (let tree = -1; tree < 4; tree += 1) {
      const position = ((tree * 650 + 300 - drift * 0.19) % 2250 + 2250) % 2250 - 300;
      this.tree(position, 551, title ? 0.72 : 0.83);
    }
    for (let fence = -1; fence < 13; fence += 1) {
      const position = fence * 132 - drift * 0.36 % 132;
      box(ctx, position, 537, 7, 51, 2, '#ae8755');
      line(ctx, [[position, 549], [position + 132, 549]], '#bd975f', 5);
      line(ctx, [[position, 570], [position + 132, 570]], '#bd975f', 4);
    }
    this.terrain(world, time, 'farm');
  }

  barn(world, time) {
    const ctx = this.ctx;
    ctx.fillStyle = '#653d30'; ctx.fillRect(0, 0, 1280, 800);
    for (let plank = -1; plank < 18; plank += 1) {
      const position = plank * 86 - world.distance * 0.12 % 86;
      box(ctx, position, 120, 82, 505, 0, plank % 2 ? '#754332' : '#7c4835');
      line(ctx, [[position + 8, 152], [position + 8, 600]], '#8b543a', 1);
    }
    for (let beam = -1; beam < 5; beam += 1) {
      const position = beam * 420 - world.distance * 0.23 % 420;
      box(ctx, position, 120, 23, 505, 0, '#4c362c');
      line(ctx, [[position, 200], [position + 230, 390], [position + 420, 200]], '#4c362c', 18);
      box(ctx, position + 155, 216, 106, 122, 48, '#edc683', '#a86f48');
      line(ctx, [[position + 208, 216], [position + 208, 338]], '#875a3b', 7);
      line(ctx, [[position + 155, 278], [position + 261, 278]], '#875a3b', 7);
      polygon(ctx, [[position + 156, 339], [position + 257, 338], [position + 490, 622], [position + 270, 622]], '#ffdf9c0e');
    }
    line(ctx, [[0, 156], [1280, 156]], '#402e29', 24);
    for (let bale = -1; bale < 9; bale += 1) {
      const position = bale * 206 - world.distance * 0.38 % 206;
      box(ctx, position, 536, 155, 73, 9, '#a77d40', '#805b34');
      for (let straw = 0; straw < 6; straw += 1) line(ctx, [[position + 10, 545 + straw * 10], [position + 145, 550 + straw * 8]], '#c69a51', 2);
      line(ctx, [[position + 39, 539], [position + 39, 607]], '#725137', 4);
      line(ctx, [[position + 114, 539], [position + 114, 607]], '#725137', 4);
    }
    this.terrain(world, time, 'barn');
  }

  kitchen(world, time) {
    const ctx = this.ctx;
    ctx.fillStyle = '#e5d5b5'; ctx.fillRect(0, 0, 1280, 800);
    for (let row = 0; row < 6; row += 1) for (let tile = -1; tile < 18; tile += 1) {
      const position = tile * 80 - world.distance * 0.1 % 80;
      box(ctx, position + 2, 151 + row * 69, 76, 65, 2, (row + tile) % 5 ? '#efdfbf' : '#d1c7a7');
    }
    for (let shelf = -1; shelf < 4; shelf += 1) {
      const position = shelf * 510 - world.distance * 0.22 % 510;
      box(ctx, position, 280, 370, 12, 2, '#755344');
      line(ctx, [[position + 32, 292], [position + 32, 316]], '#765544', 5);
      line(ctx, [[position + 330, 292], [position + 330, 316]], '#765544', 5);
      for (let pot = 0; pot < 3; pot += 1) {
        const centre = position + 66 + pot * 107;
        line(ctx, [[centre, 294], [centre, 337 + pot % 2 * 16]], '#655245', 5);
        oval(ctx, centre, 365 + pot % 2 * 16, 31 + pot % 2 * 9, 34, '#b76b40', 0, '#7d4b34');
        oval(ctx, centre - 9, 355 + pot % 2 * 16, 10, 18, '#d68e56');
        line(ctx, [[centre - 13, 345 + pot % 2 * 16], [centre + 10, 345 + pot % 2 * 16]], '#eab278', 2);
      }
      box(ctx, position + 46, 241, 42, 36, 8, '#c08959');
      box(ctx, position + 107, 230, 32, 47, 7, '#788469');
      box(ctx, position + 165, 242, 45, 35, 8, '#b15f40');
      for (let jar = 0; jar < 3; jar += 1) box(ctx, position + 45 + jar * 62, 230 + (jar === 1 ? -10 : 1), 44 - jar * 3, 8, 2, '#6c5041');
    }
    box(ctx, 0, 477, 1280, 139, 0, '#9b6448');
    box(ctx, 0, 469, 1280, 15, 0, '#dfba7f', '#a47a54');
    for (let cupboard = -1; cupboard < 10; cupboard += 1) {
      const position = cupboard * 170 - world.distance * 0.32 % 170;
      box(ctx, position + 7, 495, 154, 108, 3, '#ac7553', '#87563e');
      box(ctx, position + 17, 508, 134, 81, 1, null, '#bf8a60');
      oval(ctx, position + 133, 540, 4, 4, '#ead19b');
    }
    this.terrain(world, time, 'kitchen');
  }

  forest(world, time) {
    const ctx = this.ctx;
    const sky = ctx.createLinearGradient(0, 0, 0, 620);
    sky.addColorStop(0, '#e9ecd2'); sky.addColorStop(1, '#b7c6a0');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 800);
    oval(ctx, 340, 264, 145, 145, '#f7dfa0');
    for (let tier = 0; tier < 3; tier += 1) {
      ctx.save(); ctx.globalAlpha = 0.3 + tier * 0.22;
      for (let tree = -1; tree < 10; tree += 1) this.tree(tree * 178 + tier * 78, 577 + tier * 17, 0.9 + tier * 0.15, true);
      ctx.restore();
    }
    this.terrain(world, time, 'forest');
  }

  terrain(world, time, stage) {
    const ctx = this.ctx;
    const ground = VIEW.ground;
    const colors = { farm: ['#c69657', '#9a6d44', '#e1b574'], barn: ['#a47a4c', '#6a4a34', '#c4975c'], kitchen: ['#d7c39c', '#a18d70', '#eadab6'], forest: ['#a8ad73', '#6c784c', '#c5c18b'] }[stage];
    ctx.fillStyle = colors[0]; ctx.fillRect(0, ground, 1280, 178);
    ctx.fillStyle = colors[1]; ctx.fillRect(0, ground + 15, 1280, 7);
    ctx.fillStyle = colors[2]; ctx.fillRect(0, ground - 4, 1280, 13);
    if (stage === 'kitchen') {
      for (let row = 0; row < 3; row += 1) for (let tile = -1; tile < 14; tile += 1) {
        const position = tile * 110 + row % 2 * 55 - world.distance % 110;
        box(ctx, position + 2, ground + 24 + row * 52, 106, 48, 0, (tile + row) % 2 ? '#d6c4a1' : '#b9ab8b');
      }
    } else {
      for (let stone = 0; stone < 70; stone += 1) {
        const position = ((stone * 103 - world.distance * 0.8) % 1350 + 1350) % 1350;
        oval(ctx, position, 656 + stone % 7 * 21, 2 + stone % 3 * 2, 1.5, stone % 2 ? colors[1] : colors[2]);
      }
      for (let grass = 0; grass < 70; grass += 1) {
        const position = grass * 21 - world.distance % 21;
        line(ctx, [[position, ground + 1], [position - 5, ground - 6 - grass % 5], [position + 2, ground + 1], [position + 6, ground - 9]], stage === 'forest' ? '#7c8d52' : '#d5aa60', 2);
      }
    }
    if (stage === 'farm' || stage === 'forest') for (let index = 0; index < 13; index += 1) {
      const position = ((index * 167 - world.distance * 0.4 + time * 12) % 1400 + 1400) % 1400 - 50;
      leaf(ctx, position, 260 + (index * 83 + time * 13) % 340, 6 + index % 4, time * 0.5 + index, ['#bd623b', '#df9a41', '#c7863a'][index % 3]);
    }
  }

  turkey(x, y, scale, time, options = {}) {
    const ctx = this.ctx;
    const stride = options.still ? 0.3 : Math.sin(time * 17);
    const slide = options.slide;
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    oval(ctx, -7, 3, 47, 7, '#4c382c23');
    if (options.hidden) {
      oval(ctx, -3, -33, 11, 13, '#fff1cd');
      oval(ctx, 3, -33, 3, 5, C.ink);
      ctx.restore(); return;
    }
    if (options.boost) {
      for (let dash = 0; dash < 5; dash += 1) line(ctx, [[-80 - dash * 10, -20 - dash * 13], [-105 - dash * 14, -20 - dash * 13]], '#e7ab3c', 3);
    }
    if (slide) { ctx.translate(0, -2); ctx.scale(1.22, 0.48); }
    ctx.save(); ctx.translate(-24, -36); ctx.rotate(options.air ? -0.1 : stride * 0.018);
    for (let feather = 0; feather < 7; feather += 1) {
      const angle = -2.9 + feather * 0.35;
      const tipX = Math.cos(angle) * 52;
      const tipY = Math.sin(angle) * 52;
      oval(ctx, tipX * 0.65, tipY * 0.85, 13, 43, ['#885036', '#bd693c', '#dea24d', '#a95735', '#d28a43', '#b26437', '#855037'][feather], angle + Math.PI / 2, '#613d2e');
      oval(ctx, tipX * 1.1, tipY * 1.32, 11, 9, '#f1cf85', angle + Math.PI / 2);
      line(ctx, [[0, 0], [tipX, tipY]], '#70462f', 1.4);
    }
    ctx.restore();
    if (!options.air) {
      line(ctx, [[-8, -19], [-6 - stride * 12, -3], [5 - stride * 15, 0]], '#b87735', 5);
      line(ctx, [[11, -17], [12 + stride * 12, -4], [26 + stride * 14, -1]], '#b87735', 5);
      line(ctx, [[-6 - stride * 12, -2], [-13 - stride * 15, -1]], '#b87735', 3);
    } else {
      line(ctx, [[-7, -19], [-17, -5], [-4, -7]], '#c8863b', 4);
      line(ctx, [[9, -19], [22, -14], [29, -17]], '#c8863b', 4);
    }
    oval(ctx, 0, -36, 36, 29, '#815032', -0.16, '#5c3b2c');
    oval(ctx, 8, -29, 23, 15, '#a16c3d', -0.1);
    oval(ctx, -5, -39, 24, 14, '#ad7a47', options.air ? Math.sin(time * 32) * 0.7 - 0.6 : -0.3, '#6b442e');
    line(ctx, [[-23, -40], [-5, -34], [9, -38]], '#c29254', 2);
    ctx.beginPath(); ctx.moveTo(17, -50); ctx.quadraticCurveTo(20, -73, 30, -78); ctx.lineTo(43, -62); ctx.lineTo(32, -41); ctx.closePath();
    ctx.fillStyle = '#9e6840'; ctx.fill();
    oval(ctx, 33, -75, 21, 23, '#ad8050', 0.2, '#65442e');
    oval(ctx, 33, -70, 15, 17, '#d1a66c', 0.2);
    polygon(ctx, [[49, -78], [68, -70], [48, -65]], '#e7ad47', '#965e2e');
    oval(ctx, 46, -54, 7, 13, '#b84437', -0.1);
    oval(ctx, 40, -95, 5, 7, '#c0523e', -0.8);
    oval(ctx, 47, -91, 4, 6, '#c0523e', 0.3);
    oval(ctx, 39, -79, options.panic ? 9 : 8, options.panic ? 12 : 10, '#fff4db', -0.1);
    oval(ctx, options.sad ? 39 : 42, -78, 3.5, 5.5, '#352d26');
    oval(ctx, 43, -81, 1.2, 1.8, '#fff9e3');
    if (options.panic) {
      line(ctx, [[32, -94], [42, -98]], '#5c3c2d', 2.5);
      oval(ctx, 69, -98, 3.5, 6, '#78a49c', 0.45);
      oval(ctx, 77, -85, 2.5, 4, '#78a49c', 0.65);
    } else line(ctx, [[32, -92], [42, -93]], '#65442f', 2);
    if (options.sad) line(ctx, [[31, -87], [46, -83]], '#63452f', 3);
    else if (!slide) line(ctx, [[50, -68], [56, -68]], '#805332', 1.5);
    ctx.restore();
  }

  farmer(x, y, scale, time, searching = false) {
    const ctx = this.ctx;
    const stride = searching ? 0 : Math.sin(time * 12);
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    oval(ctx, 0, 2, 38, 6, '#47352d28');
    line(ctx, [[-12, -45], [-20 - stride * 16, -19], [-10 - stride * 29, -4]], '#374e45', 14);
    line(ctx, [[12, -45], [19 + stride * 14, -22], [20 + stride * 28, -5]], '#456051', 14);
    oval(ctx, -5 - stride * 28, -3, 17, 7, '#4c382e', -0.1);
    oval(ctx, 26 + stride * 28, -3, 18, 7, '#4c382e', -0.12);
    box(ctx, -26, -103, 49, 58, 17, '#b9653f', '#6a4734');
    box(ctx, -22, -78, 43, 36, 9, '#4c6c5a');
    line(ctx, [[-17, -99], [-12, -69]], '#5b8069', 8);
    line(ctx, [[15, -99], [12, -69]], '#5b8069', 8);
    oval(ctx, -12, -76, 2.5, 2.5, '#ebc27a'); oval(ctx, 12, -76, 2.5, 2.5, '#ebc27a');
    box(ctx, -7, -65, 18, 15, 2, '#3b594b');
    line(ctx, [[-24, -94], [-38 - stride * 6, -74], [-20, -63]], '#b46943', 12);
    oval(ctx, -19, -63, 7, 7, '#d4a472');
    line(ctx, [[21, -92], [42, -76], [58, -101]], '#bb744c', 12);
    oval(ctx, 57, -101, 7, 8, '#dfb282');
    line(ctx, [[50, -43], [73, -153]], '#8c633f', 5);
    line(ctx, [[73, -153], [75, -166]], '#a7b7af', 5);
    line(ctx, [[65, -181], [63, -158], [84, -154], [87, -177]], '#d5dad0', 4);
    line(ctx, [[76, -180], [73, -157]], '#d5dad0', 3);
    box(ctx, -10, -122, 24, 25, 7, '#d3a173');
    oval(ctx, 4, -130, 24, 27, '#ddb183', -0.1, '#9e704c');
    oval(ctx, 26, -129, 10, 7, '#dfa778');
    oval(ctx, 14, -135, 3, 4, '#3e342c');
    line(ctx, [[9, -144], [19, -140]], '#644632', 3);
    oval(ctx, 7, -116, 13, 5, '#765139', 0.1);
    oval(ctx, 23, -117, 10, 5, '#765139', -0.1);
    box(ctx, -20, -173, 44, 27, 9, '#dcb66a', '#a57d43');
    box(ctx, -21, -152, 46, 9, 1, '#7d6540');
    oval(ctx, 0, -145, 42, 8, '#edc67b', -0.08, '#a47c42');
    line(ctx, [[-8, -167], [11, -167]], '#eed08f', 2);
    if (searching) text(ctx, '?', 40, -194, 34, '#f5d288', 'serif');
    ctx.restore();
  }

  knife(x, bottom, angle = 0, small = false) {
    const ctx = this.ctx;
    ctx.save(); ctx.translate(x, bottom); ctx.rotate(angle);
    if (small) ctx.scale(0.8, 0.8);
    box(ctx, -6, -94, 12, 37, 4, '#81503b', '#4d392e');
    oval(ctx, 0, -82, 1.7, 1.7, '#ddbf81'); oval(ctx, 0, -69, 1.7, 1.7, '#ddbf81');
    polygon(ctx, [[-9, -59], [16, -59], [13, -18], [-9, 0]], '#c5d3cc', '#5d7168');
    polygon(ctx, [[9, -56], [16, -59], [13, -18], [-9, 0], [4, -26]], '#f6f3d9');
    line(ctx, [[-13, -59], [19, -59]], '#d1b276', 4);
    line(ctx, [[-5, -42], [9, -48]], '#faffed', 2);
    line(ctx, [[22, -44], [34, -44]], '#fff7d3', 2);
    line(ctx, [[28, -50], [28, -38]], '#fff7d3', 2);
    ctx.restore();
  }

  oven(x, time, width = 108) {
    const ctx = this.ctx;
    const y = VIEW.ground;
    const glow = ctx.createRadialGradient(x, y - 44, 15, x, y - 44, 105);
    glow.addColorStop(0, '#ee8a3970'); glow.addColorStop(1, '#ee8a3900');
    ctx.fillStyle = glow; ctx.fillRect(x - 110, y - 160, 220, 170);
    box(ctx, x - width / 2 + 8, y - 9, 13, 13, 2, '#433c31');
    box(ctx, x + width / 2 - 21, y - 9, 13, 13, 2, '#433c31');
    box(ctx, x - width / 2, y - 96, width, 89, 9, '#4e5549', '#343e35');
    box(ctx, x - width / 2 - 4, y - 103, width + 8, 13, 4, '#72715a', '#414b40');
    box(ctx, x - 43, y - 68, 86, 51, 5, '#d59448', '#c2aa76');
    box(ctx, x - 35, y - 60, 70, 34, 2, '#f4ac45');
    for (let flame = 0; flame < 5; flame += 1) {
      const position = x - 27 + flame * 14;
      ctx.beginPath(); ctx.moveTo(position - 6, y - 28);
      ctx.quadraticCurveTo(position - 12, y - 40, position + Math.sin(time * 7 + flame) * 4, y - 52 - Math.sin(time * 8 + flame) * 7);
      ctx.quadraticCurveTo(position + 11, y - 35, position + 6, y - 28); ctx.closePath();
      ctx.fillStyle = flame % 2 ? '#ffe193' : '#e36e32'; ctx.fill();
    }
    for (let rack = 0; rack < 3; rack += 1) line(ctx, [[x - 32, y - 51 + rack * 10], [x + 32, y - 51 + rack * 10]], '#785337', 2);
    box(ctx, x - 33, y - 76, 66, 6, 2, '#c8af78');
    for (let knob = 0; knob < 3; knob += 1) oval(ctx, x - 28 + knob * 28, y - 85, 4, 4, knob === 1 ? '#dd7940' : '#e7c88b');
    for (let heat = -1; heat <= 1; heat += 1) {
      ctx.beginPath(); ctx.moveTo(x + heat * 25, y - 119);
      ctx.bezierCurveTo(x + heat * 25 - 10, y - 135, x + heat * 25 + 14, y - 143, x + heat * 25 + Math.sin(time * 4 + heat) * 6, y - 161);
      ctx.strokeStyle = '#bf66395c'; ctx.lineWidth = 2; ctx.stroke();
    }
  }

  haystack(x, used = false) {
    const ctx = this.ctx;
    const y = VIEW.ground;
    ctx.beginPath(); ctx.moveTo(x - 68, y);
    ctx.bezierCurveTo(x - 67, y - 32, x - 35, y - 107, x, y - 111);
    ctx.bezierCurveTo(x + 36, y - 111, x + 64, y - 40, x + 69, y); ctx.closePath();
    ctx.fillStyle = used ? '#ba8f48' : '#d5aa50'; ctx.fill();
    line(ctx, [[x - 66, y - 1], [x + 68, y - 1]], '#99723b', 3);
    for (let strand = 0; strand < 22; strand += 1) {
      const offset = (strand * 37 % 110) - 55;
      const height = 14 + strand * 17 % 61;
      line(ctx, [[x + offset, y - 7], [x + offset * 0.77 - 8, y - height]], strand % 2 ? '#edc875' : '#b78c3b', 2);
    }
    line(ctx, [[x - 27, y - 48], [x - 6, y - 71], [x + 7, y - 52]], '#f2cc75', 2);
  }

  collectible(item, x, time) {
    const ctx = this.ctx;
    const y = VIEW.ground - item.height + Math.sin(time * 4 + item.phase) * 3;
    ctx.save(); ctx.translate(x, y);
    if (item.kind === 'corn') {
      oval(ctx, 0, 0, 12, 15, '#f5cf691f');
      oval(ctx, 0, 0, 7, 10, '#f0c34f', 0.17, '#b78632');
      oval(ctx, -2, -3, 2, 4, '#ffe9a0', 0.2);
      line(ctx, [[-3, 7], [3, 7]], '#d19c38', 1.3);
    } else if (item.kind === 'feather') {
      oval(ctx, 0, 0, 26, 27, '#f7d66820');
      ctx.rotate(0.48 + Math.sin(time * 3) * 0.1);
      oval(ctx, 0, -3, 11, 24, '#e7b747', 0, '#b78932');
      line(ctx, [[0, 26], [0, -25]], '#fff1b0', 2);
      for (let barb = 0; barb < 5; barb += 1) {
        line(ctx, [[0, 14 - barb * 7], [-8, 6 - barb * 6]], '#f9da78', 1);
        line(ctx, [[0, 14 - barb * 7], [8, 6 - barb * 6]], '#c79636', 1);
      }
    } else {
      oval(ctx, 0, 10, 21, 5, '#fff1d0');
      polygon(ctx, [[-18, 2], [17, -11], [17, 6], [-17, 13]], '#bb713b', '#895331');
      polygon(ctx, [[-18, 2], [15, -16], [17, -11], [-17, 7]], '#eead55');
      line(ctx, [[15, -15], [17, 2]], '#f5ce7c', 6);
      oval(ctx, 6, -12, 8, 5, '#fff1d2');
      oval(ctx, 7, -17, 4, 5, '#fff6dd');
    }
    ctx.restore();
  }

  obstacle(item, x, world, time) {
    const ctx = this.ctx;
    const y = VIEW.ground;
    if (item.kind === 'hide') {
      this.haystack(x, !item.active);
      if (item.active) {
        box(ctx, x - 29, y - 151, 58, 29, 8, C.dark);
        text(ctx, 'HIDE', x, y - 132, 12, C.paper, 'sans', 'center');
        polygon(ctx, [[x - 5, y - 123], [x + 5, y - 123], [x, y - 117]], C.dark);
      }
      return;
    }
    ctx.save();
    if (item.hit) ctx.globalAlpha = 0.55;
    if (item.kind === 'fence') {
      for (let rail = 0; rail < 2; rail += 1) box(ctx, x - 44, y - 51 + rail * 29, 88, 12, 1, '#ab7946', '#7c5535');
      for (let post = -1; post <= 1; post += 2) {
        polygon(ctx, [[x + post * 30 - 8, y], [x + post * 30 - 8, y - 60], [x + post * 30, y - 72], [x + post * 30 + 8, y - 60], [x + post * 30 + 8, y]], '#c79857', '#805836');
        oval(ctx, x + post * 30, y - 45, 2, 2, '#614b34');
      }
      line(ctx, [[x - 20, y - 38], [x + 20, y - 9]], '#dab678', 3);
    } else if (item.kind === 'mud') {
      oval(ctx, x, y - 1, 66, 10, '#70503a');
      oval(ctx, x - 6, y - 4, 48, 5, '#886144');
      line(ctx, [[x - 24, y - 5], [x - 5, y - 5]], '#bb8b56', 2);
      oval(ctx, x + 31, y - 3, 7, 3, '#b48b58');
      text(ctx, 'MUD', x, y + 35, 11, '#795439', 'sans', 'center');
    } else if (item.kind === 'pumpkin') {
      ctx.save(); ctx.translate(x, y - 29); ctx.rotate(-time * 4 + item.rotation);
      oval(ctx, 0, 0, 33, 28, '#c06731', 0, '#8e4e2b');
      oval(ctx, 0, 0, 23, 28, '#e28a3d', 0, '#ad5f2e');
      oval(ctx, 0, 0, 11, 28, '#eaa045', 0, '#bc7135');
      line(ctx, [[0, -27], [0, -38], [7, -42]], '#6d6d3d', 7);
      oval(ctx, 9, -30, 9, 4, '#7a8245', -0.6);
      ctx.restore();
      line(ctx, [[x + 42, y - 10], [x + 60, y - 10]], '#b8894e', 2);
    } else if (item.kind === 'bale') {
      line(ctx, [[x - 39, y - 230], [x - 39, y - 146]], '#866340', 3);
      line(ctx, [[x + 39, y - 230], [x + 39, y - 146]], '#866340', 3);
      box(ctx, x - 49, y - 148, 98, 98, 9, '#d0a14b', '#956a33');
      for (let straw = 0; straw < 12; straw += 1) line(ctx, [[x - 44 + straw % 2 * 5, y - 139 + straw * 7], [x + 45 - straw % 3 * 4, y - 135 + straw * 7]], straw % 2 ? '#e5bd69' : '#b78b3d', 2);
      line(ctx, [[x - 25, y - 147], [x - 25, y - 51]], '#86623a', 5);
      line(ctx, [[x + 25, y - 147], [x + 25, y - 51]], '#86623a', 5);
      text(ctx, 'SLIDE ↓', x, y - 17, 12, world.stage === 1 ? '#f7db9e' : '#705738', 'sans', 'center');
    } else if (item.kind === 'knife') {
      if (item.falling && item.knifeY < y - 8) {
        line(ctx, [[x - 10, item.knifeY - 123], [x - 10, item.knifeY - 157]], '#e9d5a677', 2);
        line(ctx, [[x + 10, item.knifeY - 113], [x + 10, item.knifeY - 141]], '#e9d5a677', 2);
      }
      this.knife(x, item.knifeY, 0.12);
      if (!item.falling) {
        polygon(ctx, [[x, y - 28], [x - 12, y - 8], [x + 12, y - 8]], '#d3a14e');
        text(ctx, '!', x, y - 11, 14, C.ink, 'sans', 'center');
      }
    } else if (item.kind === 'oven') this.oven(x, time);
    else if (item.kind === 'swing') {
      const angle = Math.sin(time * 3 + item.phase) * 0.16;
      const bladeX = x + Math.sin(angle) * 120;
      const bladeY = y - 214 + Math.cos(angle) * 120;
      oval(ctx, x, y - 214, 7, 7, '#7d7258', 0, '#514c3c');
      line(ctx, [[x, y - 214], [bladeX, bladeY]], '#74664d', 3);
      this.knife(bladeX, bladeY + 93, -angle);
    }
    ctx.restore();
  }

  gate(x, y, scale = 1) {
    const ctx = this.ctx;
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    for (const side of [-1, 1]) {
      box(ctx, side * 89 - 10, -247, 20, 249, 3, '#765d3c', '#4f5139');
      polygon(ctx, [[side * 89 - 17, -248], [side * 89, -271], [side * 89 + 17, -248]], '#8c7147');
    }
    box(ctx, -119, -266, 238, 45, 6, '#e4c18a', '#77633e');
    spaced(ctx, 'FOREST · FREEDOM', -99, -239, 14, '#49644b', 1.6);
    for (let plank = 0; plank < 4; plank += 1) polygon(ctx, [[88, -18 - plank * 46], [148, -39 - plank * 35], [148, -53 - plank * 35], [88, -36 - plank * 46]], '#9d8153', '#67593b');
    line(ctx, [[90, -194], [147, -52]], '#d0b379', 7);
    ctx.restore();
  }

  speech(value, x, y, width, size = 25) {
    const ctx = this.ctx;
    box(ctx, x, y, width, 57, 15, '#fff4d7', C.ink);
    polygon(ctx, [[x + width * 0.35, y + 56], [x + width * 0.44, y + 73], [x + width * 0.5, y + 56]], '#fff4d7');
    line(ctx, [[x + width * 0.35, y + 57], [x + width * 0.44, y + 73], [x + width * 0.5, y + 57]], C.ink, 2);
    text(ctx, value, x + width / 2, y + 38, size, C.ink, 'serif', 'center');
  }

  particles(world) {
    const ctx = this.ctx;
    for (const particle of world.particles) {
      ctx.save(); ctx.globalAlpha = Math.min(1, particle.life * 1.8);
      if (particle.kind === 'feather') leaf(ctx, particle.x, particle.y, particle.size, particle.rotation, '#bd8548');
      else if (particle.kind === 'spark') {
        ctx.translate(particle.x, particle.y); ctx.rotate(particle.rotation);
        polygon(ctx, [[0, -particle.size], [particle.size * 0.3, -2], [particle.size, 0], [2, 2], [0, particle.size], [-2, 2], [-particle.size, 0], [-2, -2]], '#f4cd68');
      } else oval(ctx, particle.x, particle.y, particle.size * 1.6, particle.size * 0.8, '#dfbc88');
      ctx.restore();
    }
  }

  playfield(world, time) {
    const ctx = this.ctx;
    const farmerX = 70 + world.proximity * 226;
    const hidden = world.player.hidden > 0;
    this.farmer(farmerX, VIEW.ground, 1.08, time, hidden);
    if (hidden) this.speech('Dinner…?', farmerX - 75, 349, 155, 20);
    const gateGap = TOTAL_DISTANCE - world.distance;
    if (gateGap < 1030) this.gate(VIEW.playerX + gateGap, VIEW.ground, 1);
    for (const item of world.items) {
      const x = VIEW.playerX + item.x - world.distance;
      if (x < -140 || x > 1430 || !item.active && item.kind !== 'hide') continue;
      if (['corn', 'feather', 'pie'].includes(item.kind)) this.collectible(item, x, time);
      else this.obstacle(item, x, world, time);
    }
    if (hidden) {
      this.haystack(VIEW.playerX);
      text(ctx, 'SHHH…', VIEW.playerX, VIEW.ground - 134, 16, C.paper, 'sans', 'center');
    }
    ctx.save();
    if (world.player.invincible > 0 && Math.floor(time * 15) % 2) ctx.globalAlpha = 0.5;
    this.turkey(VIEW.playerX, VIEW.ground - world.player.height, 1.02, time, {
      slide: world.player.slide > 0, air: world.player.height > 2,
      panic: world.proximity > 0.58, boost: world.player.boost > 0, hidden,
    });
    ctx.restore();
    this.particles(world);
  }

  button(x, y, width, height, caption, action, style = 'dark') {
    const ctx = this.ctx;
    const hover = this.pointer.x >= x && this.pointer.x <= x + width && this.pointer.y >= y && this.pointer.y <= y + height;
    const light = style === 'light';
    const fill = light ? hover ? '#e9d1a6' : '#f5e6c6' : hover ? '#55735d' : C.dark;
    box(ctx, x, y + 4, width, height, 10, light ? '#b79b7070' : '#1b33283b');
    box(ctx, x, y, width, height, 10, fill, light ? '#d2b98d' : '#294037');
    const primary = style === 'primary';
    text(ctx, caption, primary ? x + 27 : x + width / 2, y + height / 2 + (primary ? 8 : 6), primary ? 21 : 14, light ? C.ink : C.paper, primary ? 'serif' : 'sans', primary ? 'left' : 'center');
    if (primary) arrow(ctx, x + width - 38, y + height / 2, C.gold, 13);
    this.buttons.push({ x, y, width, height, action });
  }

  soundButton(x, y, muted) {
    this.button(x, y, 105, 34, muted ? 'M · MUTED' : 'M · SOUND', 'mute', 'light');
  }

  hud(world, muted, terminal = false) {
    const ctx = this.ctx;
    box(ctx, 28, 29, 1224, 93, 15, '#4b352b17');
    box(ctx, 28, 24, 1224, 93, 15, '#fff0d0', '#e2cda6');
    text(ctx, 'GOBBLE', 50, 65, 24, C.ink, 'serif');
    text(ctx, 'DASH', 50, 92, 30, '#b6653a', 'serif');
    line(ctx, [[185, 45], [185, 95]], '#dfc8a0', 1);
    spaced(ctx, `0${world.stage + 1} / THE ESCAPE`, 209, 56, 10, '#97754f', 1.2);
    text(ctx, terminal && world.status === 'escaped' ? 'Forest gate' : STAGES[world.stage].name, 209, 87, 26, C.ink, 'serif');
    spaced(ctx, 'SCORE', 421, 55, 10, '#97754f', 1.5);
    text(ctx, String(world.score).padStart(5, '0'), 418, 88, 30, C.ink, 'serif');
    spaced(ctx, 'DISTANCE', 597, 55, 10, '#97754f', 1.5);
    text(ctx, `${Math.floor(world.distance / 10)} m`, 594, 88, 30, C.ink, 'serif');
    spaced(ctx, 'LIVES', 797, 55, 10, '#97754f', 1.5);
    for (let life = 0; life < 3; life += 1) heart(ctx, 810 + life * 27, 79, 9, life < world.lives ? '#b8533d' : '#d8c7a6');
    spaced(ctx, 'HIDES', 936, 55, 10, '#97754f', 1.5);
    text(ctx, `${world.hides} / 3`, 935, 87, 27, C.ink, 'serif');
    this.button(1053, 46, 74, 44, terminal ? 'R · RUN' : 'P · II', terminal ? 'restart' : 'pause', 'light');
    this.button(1137, 46, 93, 44, muted ? 'M · OFF' : 'M · ON', 'mute', 'light');
  }

  pursuit(world) {
    const ctx = this.ctx;
    box(ctx, 29, 139, 322, 74, 12, '#354b3f');
    spaced(ctx, 'FARMER PROXIMITY', 47, 161, 11, '#f3d59c', 1.4);
    text(ctx, world.player.hidden > 0 ? 'LOST HIM!' : world.proximity > 0.64 ? 'TOO CLOSE!' : 'ON YOUR TAIL', 331, 160, 9, '#f0d5a5', 'sans', 'right');
    box(ctx, 47, 175, 285, 11, 5, '#203b32');
    box(ctx, 47, 175, Math.max(8, 285 * world.proximity), 11, 5, world.proximity > 0.64 ? '#e97a4e' : '#e3b45c');
    text(ctx, 'Keep the gap. Keep your feathers.', 47, 202, 11, '#d3d7b4', 'normal');
    const start = 434;
    const width = 763;
    line(ctx, [[start, 180], [start + width, 180]], '#b79e7155', 5);
    line(ctx, [[start, 180], [start + width * world.distance / TOTAL_DISTANCE, 180]], '#66836a', 5);
    const route = ['FARMYARD', 'BARN', 'KITCHEN', 'FREEDOM'];
    const stops = [0, STAGES[0].length / TOTAL_DISTANCE, (STAGES[0].length + STAGES[1].length) / TOTAL_DISTANCE, 1];
    for (let stop = 0; stop < 4; stop += 1) {
      const x = start + width * stops[stop];
      oval(ctx, x, 180, 6, 6, stop <= world.stage ? '#597557' : '#c4ae81', 0, '#f9e8c5');
      text(ctx, route[stop], x, 159, 10, stop === world.stage ? C.ink : '#947c59', 'sans', 'center');
    }
    leaf(ctx, start + width * world.distance / TOTAL_DISTANCE, 180, 10, 0.6, '#ba653a');
  }

  toolbar(world) {
    const ctx = this.ctx;
    box(ctx, 28, 709, 1224, 65, 13, '#fff0d0f2', '#d5ba90');
    this.button(41, 720, 158, 40, 'SPACE · JUMP ↑', 'jump', 'light');
    this.button(211, 720, 151, 40, 'S · SLIDE ↓', 'slide', 'light');
    this.button(374, 720, 161, 40, 'H · HIDE IN HAY', 'hide', nearbyHaystack(world) && world.hides ? 'dark' : 'light');
    text(ctx, 'Double-tap jump to fly a little further.', 561, 740, 12, '#826647', 'normal');
    text(ctx, '+10 CORN    +50 FEATHER    +1 LIFE: PIE', 1229, 740, 11, '#8c6b46', 'sans', 'right');
    if (world.messageTime > 0) {
      ctx.font = `700 14px ${sans}`;
      const width = Math.min(920, ctx.measureText(world.message).width + 85);
      box(ctx, (1280 - width) / 2, 654, width, 37, 10, '#374d40ed');
      text(ctx, world.message, 640, 678, 14, '#ffe5ac', 'sans', 'center');
    } else if (nearbyHaystack(world) && world.hides && world.player.hidden <= 0) {
      box(ctx, 414, 654, 452, 37, 10, '#374d40ed');
      text(ctx, 'Hay there. Press H to make Bram lose you.', 640, 678, 14, '#ffe5ac', 'sans', 'center');
    }
    if (world.bannerTime > 0) {
      ctx.save(); ctx.globalAlpha = Math.min(1, world.bannerTime * 2);
      box(ctx, 49, 245, 698, 89, 13, '#fff0d0f2', '#dfbf8b');
      spaced(ctx, STAGES[world.stage].tag, 75, 271, 10, '#987346', 1.6);
      text(ctx, world.banner, 75, 309, world.stage === 2 ? 27 : 30, C.ink, 'serif');
      ctx.restore();
    }
  }

  title(world, time, muted) {
    const ctx = this.ctx;
    this.farm(world, time, true);
    const wash = ctx.createLinearGradient(0, 0, 802, 0);
    wash.addColorStop(0, '#fbefd4'); wash.addColorStop(0.65, '#fbefd4fa'); wash.addColorStop(1, '#fbefd400');
    ctx.fillStyle = wash; ctx.fillRect(0, 0, 802, 637);
    line(ctx, [[65, 82], [1215, 82]], '#b596663f', 1);
    spaced(ctx, 'PIP’S VERY BAD THURSDAY', 77, 62, 12, '#87694a', 2.4);
    spaced(ctx, 'AN ORIGINAL AUTUMN ARCADE', 735, 62, 11, '#87694a', 1.8);
    this.soundButton(1110, 39, muted);
    spaced(ctx, 'THE GREAT THANKSGIVING ESCAPE', 84, 124, 13, '#a15a37', 2.5);
    text(ctx, 'GOBBLE', 77, 226, 109, C.ink, 'serif');
    text(ctx, 'DASH', 74, 347, 151, C.ink, 'serif');
    ctx.save(); ctx.translate(497, 297); ctx.rotate(-0.16);
    line(ctx, [[0, 0], [43, -2]], '#c4773d', 4);
    line(ctx, [[1, 14], [29, 17]], '#c4773d', 3);
    ctx.restore();
    text(ctx, 'Dinner is served. Just not you.', 85, 394, 27, '#9e5d39', 'italic');
    text(ctx, 'One plucky turkey. One very persistent farmer.', 86, 432, 17, '#7f6348', 'normal');
    text(ctx, 'Three increasingly terrible places to be dinner.', 86, 457, 17, '#7f6348', 'normal');
    this.button(85, 494, 274, 64, 'Start the escape', 'start', 'primary');
    spaced(ctx, 'ENTER / CLICK TO START', 383, 532, 10, '#8e714e', 1.1);
    text(ctx, '3 lives. 3 hides. Absolutely no table manners.', 87, 588, 13, '#896b48', 'normal');
    this.farmer(626, 619, 1.32, time);
    spaced(ctx, 'FARMER BRAM', 574, 362, 10, '#896640', 1.4);
    this.turkey(956, 617, 2.58, time, { panic: true, air: false });
    for (let puff = 0; puff < 6; puff += 1) oval(ctx, 793 - puff * 23, 612 + puff % 2 * 7, 10 - puff, 5, '#eacb9444');
    for (let kernel = 0; kernel < 4; kernel += 1) this.collectible({ kind: 'corn', height: 34 + Math.sin(kernel) * 25, phase: kernel }, 1111 + kernel * 43, time);
    ctx.save(); ctx.translate(1071, 234); ctx.rotate(0.16);
    oval(ctx, 0, 0, 57, 57, '#f8dfa0', 0, '#ca9450');
    spaced(ctx, '100%', -22, -4, 19, '#915532', 1);
    spaced(ctx, 'NOT DINNER', -40, 17, 10, '#915532', 0.5);
    ctx.restore();
    text(ctx, 'PIP', 1016, 334, 15, '#704d33');
    line(ctx, [[1040, 341], [1060, 347], [1061, 363]], '#a8753f', 1.5);
    box(ctx, 65, 651, 1150, 104, 14, '#fff0d3', '#d8bd94');
    const instructions = [
      [93, 'SPACE / W / ↑', 'Jump. Again to double jump.', '01'],
      [473, 'S / ↓', 'Slide under the hanging hay.', '02'],
      [859, 'H · NEAR A HAYSTACK', 'Three chances to disappear.', '03'],
    ];
    for (const [x, key, caption, number] of instructions) {
      oval(ctx, x + 16, 697, 20, 20, '#e6c996');
      text(ctx, number, x + 16, 702, 12, '#775536', 'sans', 'center');
      spaced(ctx, key, x + 52, 689, 11, C.ink, 1.3);
      text(ctx, caption, x + 52, 716, 13, '#856647', 'normal');
    }
    spaced(ctx, 'FARMYARD   →   BARN   →   KITCHEN   →   FREEDOM', 360, 783, 11, '#735b40', 1.2);
  }

  ending(world, screen, best, time, muted) {
    const ctx = this.ctx;
    const free = screen === 'escaped';
    if (free) this.forest(world, time);
    else if (world.stage === 2) this.kitchen(world, time);
    else if (world.stage === 1) this.barn(world, time);
    else this.farm(world, time);
    if (free) {
      this.gate(500, VIEW.ground);
      this.turkey(342, 619, 2.7, time, { still: true });
      this.speech('GOBBLE!', 272, 252, 207, 34);
      for (let index = 0; index < 19; index += 1) leaf(ctx, 115 + index * 61 % 500, 232 + index * 41 % 330, 4 + index % 4, index * 0.7, ['#d8a142', '#c37341', '#71844b'][index % 3]);
      spaced(ctx, 'OFF THE MENU. INTO THE WILD.', 129, 704, 14, '#405b40', 1.7);
      text(ctx, 'A small bird. A very happy ending.', 174, 735, 16, '#62704d', 'normal');
    } else {
      this.farmer(159, VIEW.ground, 1.65, time, true);
      this.turkey(358, VIEW.ground, 2.5, time, { still: true, sad: true, panic: true });
      this.speech('Oh, crumbs.', 277, 263, 207, 28);
      spaced(ctx, 'THE COMEBACK STARTS WITH A GOBBLE.', 93, 714, 13, '#735137', 1);
    }
    box(ctx, 654, 186, 548, 482, 20, '#4c3c2620');
    box(ctx, 647, 178, 548, 482, 20, '#fff0d2', '#d2b88c');
    spaced(ctx, free ? '03 / 03 · THE FOREST GATE' : 'A LITTLE SETBACK. NOT A RECIPE.', 689, 222, 11, '#987347', 1.6);
    text(ctx, free ? 'ESCAPED!' : 'CAUGHT', 687, 299, free ? 67 : 76, free ? '#3e614c' : '#ac503a', 'serif');
    text(ctx, free ? 'Pip is free!' : 'Thanksgiving dinner... this time.', 692, 345, free ? 32 : 22, C.ink, 'serif');
    text(ctx, free ? 'Bram will have to try the vegetables.' : 'A few feathers lost. A rematch to be had.', 693, 376, 16, '#90704a', 'normal');
    box(ctx, 690, 404, 461, 99, 12, '#ecddbb');
    const stats = [ ['SCORE', world.score, 713], ['DISTANCE', `${Math.floor(world.distance / 10)} m`, 861], ['SESSION BEST', Math.max(best, world.score), 1011] ];
    for (const [name, value, x] of stats) {
      spaced(ctx, name, x, 433, 9, '#8d704b', 1.3);
      text(ctx, value, x, 475, name === 'DISTANCE' ? 29 : 34, C.ink, 'serif');
    }
    this.button(691, 531, 460, 64, free ? 'One more great escape?' : 'Let’s try that again', 'restart', 'primary');
    text(ctx, free ? 'R / ENTER TO RUN AGAIN' : 'Press R to run again!', 919, 628, 12, '#8c714f', 'sans', 'center');
    this.hud(world, muted, true);
  }

  paused() {
    const ctx = this.ctx;
    ctx.fillStyle = '#263d35a8'; ctx.fillRect(0, 126, 1280, 674);
    box(ctx, 407, 224, 466, 365, 20, '#fff0d0', '#d3b385');
    spaced(ctx, 'EVEN A TURKEY NEEDS A MINUTE.', 447, 270, 11, '#9e774b', 1.3);
    text(ctx, 'Take a breather.', 445, 327, 37, C.ink, 'serif');
    text(ctx, 'Bram can wait. Dinner is on hold.', 447, 363, 16, '#8a6c4a', 'normal');
    this.button(447, 397, 386, 60, 'Keep those wings moving', 'resume', 'primary');
    this.button(447, 480, 386, 46, 'R · START A FRESH RUN', 'restart', 'light');
    text(ctx, 'P / ENTER TO CONTINUE', 640, 558, 11, '#947450', 'sans', 'center');
  }

  draw({ world, screen, best, muted, pointer, time }) {
    const ctx = this.ctx;
    this.buttons = [];
    this.pointer = pointer;
    ctx.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
    ctx.textBaseline = 'alphabetic';
    if (screen === 'title') this.title(world, time, muted);
    else if (screen === 'caught' || screen === 'escaped') this.ending(world, screen, best, time, muted);
    else {
      ctx.save();
      if (world.cameraShake > 0) ctx.translate(Math.sin(time * 121) * world.cameraShake * 10, Math.cos(time * 83) * world.cameraShake * 6);
      if (world.stage === 0) this.farm(world, time);
      else if (world.stage === 1) this.barn(world, time);
      else this.kitchen(world, time);
      this.playfield(world, time);
      ctx.restore();
      this.hud(world, muted);
      this.pursuit(world);
      this.toolbar(world);
      if (screen === 'paused') {
        this.buttons = this.buttons.filter(button => button.action === 'pause' || button.action === 'mute');
        this.paused();
      }
    }
    ctx.fillStyle = this.paper; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    return this.buttons;
  }
}
