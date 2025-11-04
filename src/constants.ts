import { GameConfig, Colors, AnimationConfig, Payline } from "./types";

export const GAME_CONFIG: GameConfig = {
  reelWidth: 160,
  symbolWidth: 150,
  reelCount: 5,
  symbolCount: 5,
  buttonSpacing: 10,
  buttonSize: 30,
};

export const COLORS: Colors = {
  background: "#ebe3efff",
  purple: 0x0699a9,
  gold: 0xffd700,
  white: 0xffffff,
  black: 0x000000,
  textStroke: 0x4a1850,
};

export const ANIMATION_CONFIG: AnimationConfig = {
  spinBaseDuration: 2000,
  spinDelayPerReel: 300,
  extraSpinVariation: 200,
  blurMultiplier: 32,
  glowAnimationSpeed: 0.01,
};

export const ASSET_PATHS = {
  gems: [
    "assets/gem_blue.png",
    "assets/gem_green.png",
    "assets/gem_yellow.png",
    "assets/gem_purple.png",
    "assets/gem_red.png",
  ],
  buttons: [
    "assets/1.png",
    "assets/2.png",
    "assets/3.png",
    "assets/4.png",
    "assets/5.png",
  ],
} as const;

export const PAYLINES: Payline[] = [
  [1, 1, 1, 1, 1],
  [2, 2, 2, 2, 2],
  [1, 2, 3, 2, 1],
  [2, 1, 2, 1, 2],
  [3, 3, 3, 3, 3],
];

export const TEXT_CONTENT = {
  header: "Wheel of Fortune!",
  spin: "Spin!",
} as const;
