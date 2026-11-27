export const VIEW = Object.freeze({ width: 1280, height: 800, ground: 622, playerX: 355 });
export const STEP = 1 / 60;
export const PHYSICS = Object.freeze({ gravity: 1530, jump: 635, secondJump: 590, slideTime: 0.85, invulnerability: 1.75 });
export const STAGES = Object.freeze([
  { name: 'Farmyard', tag: 'GOLDEN FIELDS, BAD INTENTIONS', length: 4800, speed: 275, spacing: 620, pressure: 0.003, knifeSpeed: 400, banner: 'The dinner bell is ringing. Run!' },
  { name: 'Barn', tag: 'OUT OF THE FIELD. INTO TROUBLE.', length: 4900, speed: 315, spacing: 545, pressure: 0.0045, knifeSpeed: 480, banner: 'Into the Barn!' },
  { name: 'Kitchen', tag: 'IF YOU CAN’T STAND THE HEAT… RUN.', length: 5400, speed: 355, spacing: 510, pressure: 0.006, knifeSpeed: 590, banner: 'Into the Kitchen — dodge the oven!' },
]);
export const TOTAL_DISTANCE = STAGES.reduce((sum, stage) => sum + stage.length, 0);
export const PALETTE = Object.freeze({ ink: '#3e3028', paper: '#fff0cf', gold: '#efbc54', orange: '#de7539', red: '#ab4237', teal: '#496d60', dark: '#2e4039', muted: '#9a7554' });
export function seededRandom(seed) {
  let value = (Number(seed) || 1) >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let mixed = Math.imul(value ^ value >>> 15, 1 | value);
    mixed ^= mixed + Math.imul(mixed ^ mixed >>> 7, 61 | mixed);
    return ((mixed ^ mixed >>> 14) >>> 0) / 4294967296;
  };
}
