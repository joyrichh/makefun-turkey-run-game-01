import { VIEW, STEP } from './config.js';
import { createWorld, advanceWorld, requestSlide, nearbyHaystack } from './world.js';
import { SoundKitchen } from './audio.js';
import { Input } from './input.js';
import { simulateShot } from './shots.js';
import { Renderer } from './render.js';

const canvas = document.querySelector('#game');
const renderer = new Renderer(canvas);
const sound = new SoundKitchen();
const parameters = new URLSearchParams(location.search);
const seed = Number(parameters.get('seed')) || 1;
let preview = parameters.has('shot');
const opening = simulateShot(preview ? parameters.get('shot') : 'start', seed);
let world = opening.world;
let screen = opening.screen;
let best = opening.best;
let pending = { jump: false, hide: false };
let accumulator = 0;
let previous = performance.now();
let animation = 0;

function startRun() {
  if (screen !== 'title') best = Math.max(best, world.score);
  world = createWorld(seed);
  screen = 'play';
  preview = false;
  pending = { jump: false, hide: false };
  accumulator = 0;
  sound.play('start');
}

function act(command) {
  if (command === 'mute') {
    sound.toggle();
    return;
  }
  if (command !== 'blur' && !sound.muted) sound.unlock();
  if (command === 'restart' || command === 'start') {
    startRun();
    return;
  }
  if (command === 'enter') {
    if (screen === 'paused') { screen = 'play'; preview = false; }
    else if (screen !== 'play') startRun();
    return;
  }
  if (command === 'pause' || command === 'resume') {
    if (screen === 'play') screen = 'paused';
    else if (screen === 'paused') screen = 'play';
    preview = false;
    accumulator = 0;
    return;
  }
  if (command === 'blur') {
    if (screen === 'play' && !preview) screen = 'paused';
    return;
  }
  if (screen !== 'play') return;
  preview = false;
  if (command === 'jump') pending.jump = true;
  if (command === 'hide') {
    pending.hide = true;
    if (!nearbyHaystack(world) || !world.hides) {
      world.message = world.hides ? 'Find a marked haystack, then press H to disappear.' : 'No hides left. Wings up — you can still outrun him!';
      world.messageTime = 2.2;
    }
  }
  if (command === 'slide') requestSlide(world);
}

const input = new Input(canvas, act);

function resize() {
  renderer.resize(Math.min(window.devicePixelRatio || 1, 2));
}

function frame(now) {
  const elapsed = Math.min((now - previous) / 1000, 0.15);
  previous = now;
  animation += elapsed;
  if (screen === 'play' && !preview) {
    accumulator += elapsed;
    while (accumulator >= STEP) {
      const events = advanceWorld(world, STEP, { ...pending, slide: input.sliding });
      pending.jump = false;
      pending.hide = false;
      for (const event of events) sound.play(event);
      accumulator -= STEP;
      if (world.status !== 'running') {
        screen = world.status;
        best = Math.max(best, world.score);
        accumulator = 0;
        break;
      }
    }
  } else accumulator = 0;
  const visualTime = preview || screen === 'play' || screen === 'paused' ? world.time : animation;
  input.buttons = renderer.draw({ world, screen, best, muted: sound.muted, pointer: input.pointer, time: visualTime });
  canvas.dataset.screen = screen;
  canvas.dataset.stage = String(world.stage);
  requestAnimationFrame(frame);
}

export function inspectGame() {
  return {
    screen, seed: world.seed, stage: world.stage, score: world.score,
    distance: world.distance, lives: world.lives, hides: world.hides,
    proximity: world.proximity, status: world.status, best, muted: sound.muted,
    player: { ...world.player }, buttons: input.buttons.map(button => ({ ...button })),
  };
}

window.addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) act('blur');
});
resize();
canvas.focus({ preventScroll: true });
requestAnimationFrame(frame);
