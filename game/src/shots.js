import { STEP, STAGES } from './config.js';
import { createWorld, advanceWorld, nearbyHaystack } from './world.js';

export function steerPip(world) {
  const player = world.player;
  const obstacle = world.items.find(item => item.active && !item.hit && !['corn', 'feather', 'pie', 'hide'].includes(item.kind) && item.x - world.distance > -item.width / 2 - 20 && item.x - world.distance < 235);
  const controls = { jump: false, slide: false, hide: world.proximity > 0.62 && Boolean(nearbyHaystack(world)) };
  if (!obstacle) return controls;
  const gap = obstacle.x - world.distance;
  if (obstacle.kind === 'bale') controls.slide = gap < 180;
  else {
    const lead = world.speed * 0.36 + obstacle.width * 0.25;
    if (gap < lead && gap > -30 && player.jumps === 0) controls.jump = true;
    if (gap < 85 && player.height < obstacle.height + 14 && player.velocity < 0 && player.jumps === 1) controls.jump = true;
  }
  return controls;
}

export function simulateShot(name, seed) {
  const world = createWorld(seed);
  const steps = { start: 90, play: 700, kitchen: 1950, end: 4800 }[name] ?? 90;
  for (let frame = 0; frame < steps; frame += 1) {
    if (world.status !== 'running') break;
    advanceWorld(world, STEP, steerPip(world));
  }
  const screen = name === 'start' || !['play', 'kitchen', 'end'].includes(name) ? 'title' : world.status === 'running' ? 'play' : world.status;
  return { world, screen, best: screen === 'escaped' ? world.score : 0, steps, stageName: STAGES[world.stage].name };
}
