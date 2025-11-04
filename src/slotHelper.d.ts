// Type definitions for slotHelper.js

export interface Tween {
  object: any;
  property: string;
  propertyBeginValue: number;
  target: number;
  easing: (t: number) => number;
  time: number;
  change?: (tween: Tween) => void;
  complete?: (tween: Tween) => void;
  start: number;
}

export class SlotHelper {
  static tweening: Tween[];
  
  static tweenTo(
    object: any,
    property: string,
    target: number,
    time: number,
    easing: (t: number) => number,
    onchange?: (tween: Tween) => void,
    oncomplete?: (tween: Tween) => void
  ): Tween;
  
  static lerp(a1: number, a2: number, t: number): number;
  
  static backout(amount: number): (t: number) => number;
  
  static updateTweens(): void;
}
