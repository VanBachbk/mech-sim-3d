/**
 * Decoupled input state for first-person movement.
 * Separates input collection (keyboard/mouse today, touch joystick/drag in future mobile phase)
 * from movement physics so mobile support can be added without modifying PlayerController logic.
 */
export interface MoveInputState {
  forward: number; // -1..1
  right: number; // -1..1
  sprint: boolean;
  lookDeltaX: number; // accumulated radians/pixels since last frame
  lookDeltaY: number;
}

export class InputManager {
  private keys = new Set<string>();
  private virtualForward = 0;
  private virtualRight = 0;
  private lookDeltaX = 0;
  private lookDeltaY = 0;
  private enabled = false;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.keys.clear();
      this.virtualForward = 0;
      this.virtualRight = 0;
      this.lookDeltaX = 0;
      this.lookDeltaY = 0;
    }
  }

  public onKeyDown = (e: KeyboardEvent): void => {
    if (!this.enabled) return;
    this.keys.add(e.code);
  };

  public onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  public onMouseMove = (e: MouseEvent): void => {
    if (!this.enabled || !document.pointerLockElement) return;
    // Clamp extreme pointer-lock spikes that can happen on tab focus/unlock
    const mx = Math.max(-180, Math.min(180, e.movementX));
    const my = Math.max(-180, Math.min(180, e.movementY));
    this.lookDeltaX += mx;
    this.lookDeltaY += my;
  };

  /** Future mobile virtual joystick hook */
  public setVirtualMove(forward: number, right: number): void {
    this.virtualForward = Math.max(-1, Math.min(1, forward));
    this.virtualRight = Math.max(-1, Math.min(1, right));
  }

  /** Future mobile touch-look hook */
  public addVirtualLook(dx: number, dy: number): void {
    this.lookDeltaX += dx;
    this.lookDeltaY += dy;
  }

  public consumeFrameState(): MoveInputState {
    let forward = this.virtualForward;
    let right = this.virtualRight;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forward += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forward -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) right += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) right -= 1;

    const len = Math.hypot(forward, right);
    if (len > 1) {
      forward /= len;
      right /= len;
    }

    const state: MoveInputState = {
      forward,
      right,
      sprint: this.keys.has('ShiftLeft') || this.keys.has('ShiftRight'),
      lookDeltaX: this.lookDeltaX,
      lookDeltaY: this.lookDeltaY,
    };

    this.lookDeltaX = 0;
    this.lookDeltaY = 0;
    return state;
  }

  public clear(): void {
    this.keys.clear();
    this.lookDeltaX = 0;
    this.lookDeltaY = 0;
  }
}
