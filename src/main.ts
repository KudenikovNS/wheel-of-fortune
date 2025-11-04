import {
  Application,
  Assets,
  Sprite,
  Texture,
  Container,
  BlurFilter,
  Graphics,
  FillGradient,
  Color,
  TextStyle,
  Text,
} from "pixi.js";
import { GlowFilter } from "@pixi/filter-glow";
import { SlotHelper } from "./slotHelper";
import { Reel } from "./types";
import { GAME_CONFIG, COLORS, ANIMATION_CONFIG, ASSET_PATHS, PAYLINES, TEXT_CONTENT } from "./constants";

(async () => {
  const app = new Application();

  await app.init({ background: COLORS.background, resizeTo: window });

  document.getElementById("pixi-container")!.appendChild(app.canvas);

  await Assets.load([...ASSET_PATHS.gems, ...ASSET_PATHS.buttons]);

  const slotTextures = ASSET_PATHS.gems.map(path => Texture.from(path));
  const buttonTextures = ASSET_PATHS.buttons.map(path => Texture.from(path));

  const reels: Reel[] = [];
  const reelsContainer = new Container();

  for (let i = 0; i < GAME_CONFIG.reelCount; i++) {
    const rc = new Container();
    rc.x = i * GAME_CONFIG.reelWidth;

    reelsContainer.addChild(rc);

    const reel = {
      container: rc,
      symbols: [] as Sprite[],
      position: 0,
      previousPosition: 0,
      blur: new BlurFilter(),
    };

    reel.blur.blurX = 0;
    reel.blur.blurY = 0;
    rc.filters = [reel.blur];

    for (let j = 0; j < GAME_CONFIG.symbolCount; j++) {
      const symbol = new Sprite(
        slotTextures[Math.floor(Math.random() * slotTextures.length)]
      );
      symbol.y = j * GAME_CONFIG.symbolWidth;
      symbol.scale.x = symbol.scale.y = Math.min(
        GAME_CONFIG.symbolWidth / symbol.width,
        GAME_CONFIG.symbolWidth / symbol.height
      );
      symbol.x = Math.round((GAME_CONFIG.symbolWidth - symbol.width) / 2);
      reel.symbols.push(symbol);
      rc.addChild(symbol);
    }
    reels.push(reel);
  }

  app.stage.addChild(reelsContainer);

  const margin = (app.screen.height - GAME_CONFIG.symbolWidth * 4) / 2;
  reelsContainer.y = margin;
  reelsContainer.x = Math.round(
    app.screen.width / 2 - (GAME_CONFIG.reelWidth * GAME_CONFIG.reelCount) / 2
  );

  const top = new Graphics()
    .rect(0, 0, app.screen.width, margin)
    .fill({ color: COLORS.purple });
  const bottom = new Graphics()
    .rect(0, GAME_CONFIG.symbolWidth * 4 + margin, app.screen.width, margin)
    .fill({ color: COLORS.purple });

  const fill = new FillGradient(0, 0, 0, 2);
  const colors = [COLORS.white, 0xfedebe].map((color) =>
    Color.shared.setValue(color).toNumber()
  );

  colors.forEach((number, index) => {
    const ratio = index / colors.length;
    fill.addColorStop(ratio, number);
  });

  const style = new TextStyle({
    fontFamily: "Lato",
    fontSize: 32,
    fontStyle: "italic",
    fontWeight: "bold",
    fill: { fill },
    stroke: { color: COLORS.textStroke, width: 5 },
    dropShadow: {
      color: COLORS.black,
      angle: Math.PI / 6,
      blur: 4,
      distance: 6,
    },
    wordWrap: true,
    wordWrapWidth: 440,
  });

  const playText = new Text(TEXT_CONTENT.spin, style);

  playText.x = Math.round((bottom.width - playText.width) / 2);
  playText.y =
    app.screen.height - margin + Math.round((margin - playText.height) / 2);
  bottom.addChild(playText);

  const headerText = new Text(TEXT_CONTENT.header, style);

  headerText.x = Math.round((top.width - headerText.width) / 2);
  headerText.y = Math.round((margin - headerText.height) / 2);
  top.addChild(headerText);

  app.stage.addChild(top);
  app.stage.addChild(bottom);

  bottom.eventMode = "static";
  bottom.cursor = "pointer";
  bottom.addListener("pointerdown", () => {
    startPlay();
  });

  let gameRunning = false;

  function startPlay() {
    if (gameRunning) return;
    gameRunning = true;

    clearWins();

    for (let i = 0; i < reels.length; i++) {
      const r = reels[i];
      const extra = Math.floor(Math.random() * 3);
      const target = r.position + 10 + i * 5 + extra;
      const time = ANIMATION_CONFIG.spinBaseDuration + i * ANIMATION_CONFIG.spinDelayPerReel + extra * ANIMATION_CONFIG.extraSpinVariation;

      SlotHelper.tweenTo(
        r,
        "position",
        target,
        time,
        SlotHelper.backout(0.5),
        undefined,
        i === reels.length - 1 ? reelsComplete : undefined
      );
    }
  }



  // Reels done handler.
  function reelsComplete() {
    gameRunning = false;
    checkWin();
  }
  let paylineContainer: Container | null = null;

  for (let i = 0; i < PAYLINES.length; i++) {
    const rightButton = new Sprite(buttonTextures[i]);
    const leftButton = new Sprite(buttonTextures[i]);
    rightButton.width = GAME_CONFIG.buttonSize * 2; // Double the width for better touch area
    rightButton.height = GAME_CONFIG.buttonSize * 2; // Double the height for better touch area
    rightButton.x = reelsContainer.x - GAME_CONFIG.buttonSize - GAME_CONFIG.buttonSpacing * 3; // Position on the left side
    rightButton.y = margin * 1.25 + i * (GAME_CONFIG.buttonSize + GAME_CONFIG.buttonSpacing * 8); // Vertical spacing
    rightButton.eventMode = "static";
    rightButton.cursor = "pointer";

    leftButton.width = rightButton.width;
    leftButton.height = rightButton.height;
    leftButton.x = reelsContainer.x + GAME_CONFIG.reelWidth * GAME_CONFIG.reelCount; // Position on the right side
    leftButton.y = rightButton.y; // Align with the right button
    leftButton.eventMode = "static";
    leftButton.cursor = "pointer";

    // Add hover effect
    rightButton.addListener("pointerover", () => {
      highlightPaylines(i);
    });
    leftButton.addListener("pointerover", () => {
      highlightPaylines(i);
    });

    rightButton.addListener("pointerout", () => {
      clearPaylineHighlight();
    });
    leftButton.addListener("pointerout", () => {
      clearPaylineHighlight();
    });

    app.stage.addChild(rightButton);
    app.stage.addChild(leftButton);
  }

  let paylineGraphics: Graphics | null = null; // Store payline graphics object
  let glowTime = 0;
  function checkWin() {
    const winningPaylines = [];
    const winningSymbols = [];

    for (let p = 0; p < PAYLINES.length; p++) {
      const payline = PAYLINES[p];
      const firstSymbol = reels[0].symbols[payline[0]].texture;
      let isWinning = true;

      for (let i = 1; i < reels.length; i++) {
        if (reels[i].symbols[payline[i]].texture !== firstSymbol) {
          isWinning = false;
          break;
        }
      }

      if (isWinning) {
        winningPaylines.push(p);

        for (let i = 0; i < reels.length; i++) {
          winningSymbols.push(reels[i].symbols[payline[i]]);
        }
      }
    }

    if (winningPaylines.length > 0) {
      animateWinningSymbols(winningSymbols);
      //highlightPaylines(winningPaylines);
      //console.log('Winning paylines:', winningPaylines);
    }
  }
  function clearPaylineHighlight() {
    // Remove existing payline graphics if they exist
    if (paylineContainer) {
      app.stage.removeChild(paylineContainer);
      paylineContainer.destroy({ children: true });
    }
  }

  function clearWins() {
    // Clear animation ticker
    if (animationTickerFunction) {
      app.ticker.remove(animationTickerFunction);
      animationTickerFunction = null;
    }
    
    // Reset tint and filters for all symbols
    for (let i = 0; i < reels.length; i++) {
      const reel = reels[i];
      for (let j = 0; j < reel.symbols.length; j++) {
        reel.symbols[j].tint = COLORS.white; // Reset tint to white (no highlight)
        reel.symbols[j].alpha = 1; // Reset alpha
        reel.symbols[j].filters = []; // Remove filters
      }
    }

    // Remove payline graphics if they exist
    if (paylineGraphics) {
      app.stage.removeChild(paylineGraphics);
      paylineGraphics = null;
    }
    
    // Reset glow time
    glowTime = 0;
  }
  function highlightPaylines(paylineIndex: number) {
    if (paylineContainer) {
      app.stage.removeChild(paylineContainer);
      paylineContainer.destroy({ children: true });
    }
    paylineContainer = new Container();
    app.stage.addChildAt(paylineContainer, 0);

    const payline = PAYLINES[paylineIndex];
    const paylineGraphics = new Graphics();
    for (let i = 0; i < reels.length - 1; i++) {
      const symbol = reels[i].symbols[payline[i]];
      const x =
        reelsContainer.x + reels[i].container.x + symbol.x + symbol.width / 2;
      const y =
        reelsContainer.y + reels[i].container.y + symbol.y + symbol.height / 2;

      const nextSymbol = reels[i + 1].symbols[payline[i + 1]];
      const nextX =
        reelsContainer.x +
        reels[i + 1].container.x +
        nextSymbol.x +
        nextSymbol.width / 2;
      const nextY =
        reelsContainer.y +
        reels[i + 1].container.y +
        nextSymbol.y +
        nextSymbol.height / 2;

      paylineGraphics.moveTo(x, y);
      paylineGraphics.lineTo(nextX, nextY);

      paylineGraphics.stroke({ width: 20, color: COLORS.gold });
      paylineContainer.addChild(paylineGraphics);
    }

  }
  // Animation state
  let animationTickerFunction: (() => void) | null = null;
  
  function animateWinningSymbols(symbols: Sprite[]) {
    // Clear previous animation if exists
    if (animationTickerFunction) {
      app.ticker.remove(animationTickerFunction);
    }
    
    symbols.forEach((symbol) => {
      const glowFilter = new GlowFilter({
        distance: 15,
        outerStrength: 2,
        innerStrength: 1,
        color: COLORS.gold,
      });
      symbol.filters = [glowFilter as any];
    });
    
    // Create single ticker function for all symbols
    animationTickerFunction = () => {
      glowTime += ANIMATION_CONFIG.glowAnimationSpeed;
      const glowIntensity = Math.sin(glowTime) * 0.5 + 0.5;
      symbols.forEach(symbol => {
        symbol.alpha = glowIntensity;
      });
    };
    
    app.ticker.add(animationTickerFunction);
  }
  // Listen for animate update.
  app.ticker.add(() => {
    // Update the slots.
    for (let i = 0; i < reels.length; i++) {
      const r = reels[i];
      // Update blur filter y amount based on speed.
      // This would be better if calculated with time in mind also. Now blur depends on frame rate.

      r.blur.blurY = (r.position - r.previousPosition) * ANIMATION_CONFIG.blurMultiplier;
      r.previousPosition = r.position;

      // Update symbol positions on reel.
      for (let j = 0; j < r.symbols.length; j++) {
        const s = r.symbols[j];
        const prevy = s.y;

        s.y =
          ((r.position + j) % r.symbols.length) * GAME_CONFIG.symbolWidth - GAME_CONFIG.symbolWidth;
        if (s.y < 0 && prevy > GAME_CONFIG.symbolWidth) {
          // Detect going over and swap a texture.
          // This should in proper product be determined from some logical reel.
          s.texture =
            slotTextures[Math.floor(Math.random() * slotTextures.length)];
          s.scale.x = s.scale.y = Math.min(
            GAME_CONFIG.symbolWidth / s.texture.width,
            GAME_CONFIG.symbolWidth / s.texture.height
          );
          s.x = Math.round((GAME_CONFIG.symbolWidth - s.width) / 2);
        }
      }
    }
    SlotHelper.updateTweens();
  });

})();
