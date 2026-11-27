import { VIEW, PHYSICS, STAGES, TOTAL_DISTANCE, seededRandom } from './config.js';

const OBSTACLE_SIZE = {
  fence: [78, 67], mud: [120, 9], bale: [98, 148], pumpkin: [64, 57],
  knife: [38, 58], oven: [108, 96], swing: [48, 83],
};

function makeCourse(random) {
  const items = [];
  const patterns = [
    ['fence', 'mud', 'bale', 'pumpkin', 'fence', 'bale'],
    ['knife', 'bale', 'pumpkin', 'fence', 'knife', 'mud', 'bale'],
    ['oven', 'knife', 'bale', 'swing', 'oven', 'pumpkin', 'knife', 'swing'],
  ];
  let start = 0;
  for (let stage = 0; stage < STAGES.length; stage += 1) {
    const tuning = STAGES[stage];
    let position = start + (stage === 0 ? 880 : 580);
    let count = 0;
    while (position < start + tuning.length - 280) {
      const kind = patterns[stage][count % patterns[stage].length];
      const [width, height] = OBSTACLE_SIZE[kind];
      items.push({ kind, x: position, width, height, stage, active: true, hit: false, falling: false, knifeY: 125, rotation: random() * 3, phase: random() * 6 });
      for (let kernel = -2; kernel <= 2; kernel += 1) {
        const arc = ['bale', 'mud'].includes(kind) ? 44 : 115 + (2 - Math.abs(kernel)) * 22;
        items.push({ kind: 'corn', x: position + kernel * 54, height: arc, active: true, phase: random() * 6 });
      }
      const safePosition = position + 265;
      for (let kernel = 0; kernel < 3; kernel += 1) items.push({ kind: 'corn', x: safePosition + kernel * 42, height: 42, active: true, phase: kernel });
      if (count % 3 === 1) items.push({ kind: 'hide', x: position + 310, width: 126, height: 108, active: true });
      if (count % 4 === 2) items.push({ kind: 'feather', x: position + 340, height: 72, active: true, phase: count });
      if (count === 4 && stage < 2) items.push({ kind: 'pie', x: position + 260, height: 56, active: true, phase: 0 });
      position += tuning.spacing + Math.floor(random() * 60);
      count += 1;
    }
    start += tuning.length;
  }
  for (let kernel = 0; kernel < 8; kernel += 1) items.push({ kind: 'corn', x: 300 + kernel * 46, height: 42, active: true, phase: kernel });
  return items.sort((left, right) => left.x - right.x);
}

export function createWorld(seed = 1) {
  const random = seededRandom(seed);
  return {
    seed, random, items: makeCourse(random), time: 0, distance: 0, speed: STAGES[0].speed,
    stage: 0, lives: 3, hides: 3, proximity: 0.3, score: 0, corn: 0, combo: 0,
    status: 'running', banner: STAGES[0].banner, bannerTime: 2.8, message: '', messageTime: 0,
    particles: [], events: [], cameraShake: 0, dustTimer: 0, hits: 0, hideCount: 0,
    player: { height: 0, velocity: 0, jumps: 0, slide: 0, invincible: 0, boost: 0, slow: 0, hidden: 0, jumpBuffer: 0 },
  };
}

function emit(world, event) {
  world.events.push(event);
}

export function requestJump(world) {
  if (world.status !== 'running') return;
  world.player.jumpBuffer = 0.14;
}

export function requestSlide(world) {
  if (world.player.height < 8 && world.player.hidden <= 0) world.player.slide = PHYSICS.slideTime;
}

export function nearbyHaystack(world) {
  return world.items.find(item => item.kind === 'hide' && item.active && Math.abs(item.x - world.distance) < 155);
}

export function requestHide(world) {
  const stack = nearbyHaystack(world);
  if (!stack || !world.hides || world.player.hidden > 0 || world.status !== 'running') return false;
  world.hides -= 1;
  world.hideCount += 1;
  world.player.hidden = 1.1;
  world.player.height = 0;
  world.player.velocity = 0;
  world.player.jumps = 0;
  world.player.invincible = 1.8;
  world.proximity = Math.max(0.12, world.proximity - 0.34);
  stack.active = false;
  world.message = 'BRAM: “Now where did dinner go?”';
  world.messageTime = 2.3;
  emit(world, 'hide');
  return true;
}

function scatter(world, x, y, count, kind) {
  for (let index = 0; index < count; index += 1) world.particles.push({ x, y, vx: (world.random() - 0.6) * 180, vy: -70 - world.random() * 170, life: 0.65 + world.random() * 0.5, max: 1.15, size: 3 + world.random() * 6, rotation: world.random() * 6, kind });
}

function damage(world, item) {
  if (world.player.invincible > 0 || world.player.hidden > 0) return;
  item.hit = true;
  world.lives -= 1;
  world.hits += 1;
  world.combo = 0;
  world.proximity = Math.min(1, world.proximity + 0.24);
  world.player.invincible = PHYSICS.invulnerability;
  world.player.slow = item.kind === 'mud' ? 1.7 : 0.9;
  world.cameraShake = 0.32;
  world.message = item.kind === 'mud' ? 'MUD! Not the time for a foot bath.' : 'A close shave! Keep those wings moving.';
  world.messageTime = 1.6;
  scatter(world, VIEW.playerX, VIEW.ground - world.player.height - 42, 13, 'feather');
  emit(world, 'hit');
  emit(world, 'shout');
}

function obstacleCollision(world, item) {
  const feet = world.player.height;
  const head = feet + (world.player.slide > 0 ? 31 : 77);
  if (item.kind === 'bale') return feet < 153 && head > 50;
  if (item.kind === 'knife') {
    const bladeBottom = VIEW.ground - item.knifeY;
    return head > bladeBottom && feet < bladeBottom + 58;
  }
  return feet < item.height - 4 && head > 0;
}

export function advanceWorld(world, dt, controls = {}) {
  world.events.length = 0;
  if (world.status !== 'running') return world.events;
  const player = world.player;
  world.time += dt;
  for (const name of ['slide', 'invincible', 'boost', 'slow', 'hidden', 'jumpBuffer']) player[name] = Math.max(0, player[name] - dt);
  world.bannerTime = Math.max(0, world.bannerTime - dt);
  world.messageTime = Math.max(0, world.messageTime - dt);
  world.cameraShake = Math.max(0, world.cameraShake - dt);
  if (controls.jump) requestJump(world);
  if (controls.slide && player.height < 8) player.slide = Math.max(player.slide, 0.12);
  if (controls.hide) requestHide(world);
  if (player.jumpBuffer > 0 && player.jumps < 2 && player.hidden === 0) {
    player.velocity = player.jumps === 0 ? PHYSICS.jump : PHYSICS.secondJump;
    player.jumps += 1;
    player.slide = 0;
    player.jumpBuffer = 0;
    scatter(world, VIEW.playerX - 18, VIEW.ground - player.height, 4, 'dust');
    emit(world, 'flap');
  }
  if (player.height > 0 || player.velocity > 0) {
    player.height += player.velocity * dt;
    player.velocity -= PHYSICS.gravity * dt;
    if (player.height <= 0) {
      player.height = 0;
      player.velocity = 0;
      player.jumps = 0;
      scatter(world, VIEW.playerX, VIEW.ground - 5, 6, 'dust');
      emit(world, 'land');
    }
  }
  world.speed = STAGES[world.stage].speed * (player.boost > 0 ? 1.36 : 1) * (player.slow > 0 ? 0.56 : 1);
  const movement = player.hidden > 0 ? 0 : world.speed * dt;
  world.distance = Math.min(TOTAL_DISTANCE, world.distance + movement);
  world.proximity = Math.max(0.08, world.proximity + dt * (player.hidden > 0 ? -0.05 : STAGES[world.stage].pressure + (player.slow > 0 ? 0.038 : 0) - (player.boost > 0 ? 0.045 : 0)));
  let boundary = STAGES[0].length;
  let stage = 0;
  while (stage < STAGES.length - 1 && world.distance >= boundary) {
    stage += 1;
    boundary += STAGES[stage].length;
  }
  if (stage !== world.stage) {
    world.stage = stage;
    world.banner = STAGES[stage].banner;
    world.bannerTime = 2.6;
    world.score += 150;
    emit(world, 'stage');
  }
  for (const item of world.items) {
    if (!item.active || item.x < world.distance - 230 || item.x > world.distance + 1250) continue;
    const offset = item.x - world.distance;
    if (item.kind === 'knife' && offset < 650) {
      if (!item.falling) { item.falling = true; emit(world, 'whoosh'); }
      item.knifeY = Math.min(VIEW.ground, item.knifeY + STAGES[world.stage].knifeSpeed * dt);
    }
    if (['corn', 'feather', 'pie'].includes(item.kind)) {
      const middle = player.height + (player.slide > 0 ? 19 : 43);
      if (Math.abs(offset) < 36 && Math.abs(item.height - middle) < 54 && player.hidden === 0) {
        item.active = false;
        if (item.kind === 'corn') {
          world.score += 10;
          world.corn += 1;
          world.combo += 1;
          emit(world, 'corn');
        } else if (item.kind === 'feather') {
          world.score += 50;
          player.boost = 2;
          world.message = 'GOLDEN FEATHER! Express delivery to freedom.';
          world.messageTime = 1.8;
          emit(world, 'feather');
        } else {
          world.lives = Math.min(3, world.lives + 1);
          world.message = 'PUMPKIN PIE! A little slice of courage. +1 life';
          world.messageTime = 2;
          emit(world, 'pie');
        }
        scatter(world, VIEW.playerX + offset, VIEW.ground - item.height, 6, 'spark');
      }
    } else if (item.kind !== 'hide' && !item.hit && Math.abs(offset) < item.width / 2 + 17 && obstacleCollision(world, item)) damage(world, item);
  }
  world.dustTimer -= dt;
  if (world.dustTimer <= 0 && player.height === 0 && player.hidden === 0) {
    scatter(world, VIEW.playerX - 35, VIEW.ground - 4, 1, 'dust');
    world.dustTimer = 0.09;
  }
  for (const particle of world.particles) {
    particle.life -= dt;
    particle.x += (particle.vx - world.speed * 0.3) * dt;
    particle.y += particle.vy * dt;
    particle.vy += 350 * dt;
    particle.rotation += dt * 4;
  }
  world.particles = world.particles.filter(particle => particle.life > 0);
  if (world.lives <= 0 || world.proximity >= 1) {
    world.status = 'caught';
    emit(world, 'caught');
  } else if (world.distance >= TOTAL_DISTANCE) {
    world.status = 'escaped';
    world.score += 300 + world.lives * 100;
    scatter(world, VIEW.playerX, VIEW.ground - 100, 45, 'spark');
    emit(world, 'escaped');
  }
  return world.events;
}
