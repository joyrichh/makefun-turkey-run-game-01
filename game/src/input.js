export class Input {
  constructor(canvas, action) {
    this.canvas = canvas;
    this.action = action;
    this.sliding = false;
    this.buttons = [];
    this.pointer = { x: -1, y: -1 };
    this.keys = new Set();
    const keyActions = { Space: 'jump', KeyW: 'jump', ArrowUp: 'jump', KeyS: 'slide', ArrowDown: 'slide', KeyH: 'hide', KeyP: 'pause', Escape: 'pause', KeyM: 'mute', KeyR: 'restart', Enter: 'enter' };
    window.addEventListener('keydown', event => {
      const command = keyActions[event.code];
      if (!command) return;
      event.preventDefault();
      if (!this.keys.has(event.code)) action(command);
      this.keys.add(event.code);
      this.sliding = this.keys.has('KeyS') || this.keys.has('ArrowDown');
    });
    window.addEventListener('keyup', event => {
      this.keys.delete(event.code);
      this.sliding = this.keys.has('KeyS') || this.keys.has('ArrowDown');
    });
    const locate = event => {
      const rectangle = canvas.getBoundingClientRect();
      const ratio = Math.min(rectangle.width / 1280, rectangle.height / 800);
      return { x: (event.clientX - rectangle.left - (rectangle.width - 1280 * ratio) / 2) / ratio, y: (event.clientY - rectangle.top - (rectangle.height - 800 * ratio) / 2) / ratio };
    };
    canvas.addEventListener('pointermove', event => {
      this.pointer = locate(event);
      canvas.style.cursor = this.buttons.some(button => this.inside(button, this.pointer)) ? 'pointer' : 'default';
    });
    canvas.addEventListener('pointerleave', () => { this.pointer = { x: -1, y: -1 }; });
    canvas.addEventListener('pointerdown', event => {
      event.preventDefault();
      canvas.focus();
      this.pointer = locate(event);
      const button = [...this.buttons].reverse().find(candidate => this.inside(candidate, this.pointer));
      action(button ? button.action : event.button === 2 ? 'slide' : 'jump');
    });
    canvas.addEventListener('contextmenu', event => event.preventDefault());
    window.addEventListener('blur', () => { this.keys.clear(); this.sliding = false; action('blur'); });
  }

  inside(button, point) {
    return point.x >= button.x && point.x <= button.x + button.width && point.y >= button.y && point.y <= button.y + button.height;
  }
}
