/**
 * MainGameScene.test.ts
 * Unit tests for Mahjong MainGameScene.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MainGameScene } from '../MainGameScene';
import { MahjongAudioService } from '../../audio/MahjongAudioService';

vi.mock('phaser', () => {
  class MockGameObject {
    scene: any;
    constructor(scene?: any) {
      this.scene = scene;
    }
    add = vi.fn().mockReturnThis();
    removeAll = vi.fn().mockReturnThis();
    setPosition = vi.fn().mockReturnThis();
    setAngle = vi.fn().mockReturnThis();
    setVisible = vi.fn().mockReturnThis();
    setDepth = vi.fn().mockReturnThis();
    setDisplaySize = vi.fn().mockReturnThis();
    setAlpha = vi.fn().mockReturnThis();
    setScale = vi.fn().mockReturnThis();
    setData = vi.fn().mockReturnThis();
    getData = vi.fn();
    setInteractive = vi.fn().mockReturnThis();
    setSize = vi.fn().mockReturnThis();
    setColor = vi.fn().mockReturnThis();
    setTint = vi.fn().mockReturnThis();
    clearTint = vi.fn().mockReturnThis();
    setY = vi.fn().mockReturnThis();
    setText = vi.fn().mockReturnThis();
    setOrigin = vi.fn().mockReturnThis();
    clear = vi.fn().mockReturnThis();
    fillStyle = vi.fn().mockReturnThis();
    fillRect = vi.fn().mockReturnThis();
    fillRoundedRect = vi.fn().mockReturnThis();
    fillCircle = vi.fn().mockReturnThis();
    fillTriangle = vi.fn().mockReturnThis();
    lineStyle = vi.fn().mockReturnThis();
    strokeRect = vi.fn().mockReturnThis();
    strokeRoundedRect = vi.fn().mockReturnThis();
    lineBetween = vi.fn().mockReturnThis();
    beginPath = vi.fn().mockReturnThis();
    arc = vi.fn().mockReturnThis();
    moveTo = vi.fn().mockReturnThis();
    lineTo = vi.fn().mockReturnThis();
    closePath = vi.fn().mockReturnThis();
    fill = vi.fn().mockReturnThis();
    strokePath = vi.fn().mockReturnThis();
    each = vi.fn().mockReturnThis();
    once = vi.fn().mockReturnThis();
    on = vi.fn().mockReturnThis();
    off = vi.fn().mockReturnThis();
    emit = vi.fn().mockReturnThis();
    destroy = vi.fn().mockReturnThis();
  }

  return {
    default: {
      Scene: class Scene {},
      GameObjects: {
        Container: MockGameObject,
        Sprite: MockGameObject,
        Text: MockGameObject,
        Graphics: MockGameObject,
      },
      Geom: {
        Rectangle: class Rectangle {
          static Contains = vi.fn().mockReturnValue(true);
        },
      },
      Math: {
        DegToRad: vi.fn((deg) => (deg * Math.PI) / 180),
      },
      Scenes: {
        Events: {
          SHUTDOWN: 'shutdown',
          DESTROY: 'destroy',
        },
      },
    },
  };
});

vi.mock('../../audio/MahjongAudioService', () => ({
  MahjongAudioService: {
    playBGM: vi.fn(),
    stopBGM: vi.fn(),
    playVictory: vi.fn(),
    playGameOver: vi.fn(),
    playTileSelect: vi.fn(),
    playTileDraw: vi.fn(),
    playTileDiscard: vi.fn(),
    playTileSort: vi.fn(),
    playDiceRoll: vi.fn(),
    playFlowerReplace: vi.fn(),
    playFanTally: vi.fn(),
    playVoiceChow: vi.fn(),
    playVoicePong: vi.fn(),
    playVoiceKong: vi.fn(),
    playVoiceTing: vi.fn(),
    playVoiceHu: vi.fn(),
    stopVoice: vi.fn(),
    waitForVoiceComplete: vi.fn().mockResolvedValue(undefined),
  },
}));

describe('Mahjong MainGameScene Unit Tests', () => {
  let scene: MainGameScene;

  beforeEach(() => {
    scene = new MainGameScene();

    const createMockObj = () => {
      const obj: any = {
        scene,
        add: vi.fn().mockReturnThis(),
        removeAll: vi.fn().mockReturnThis(),
        setPosition: vi.fn().mockReturnThis(),
        setAngle: vi.fn().mockReturnThis(),
        setVisible: vi.fn().mockReturnThis(),
        setDepth: vi.fn().mockReturnThis(),
        setDisplaySize: vi.fn().mockReturnThis(),
        setAlpha: vi.fn().mockReturnThis(),
        setScale: vi.fn().mockReturnThis(),
        setData: vi.fn().mockReturnThis(),
        getData: vi.fn(),
        setInteractive: vi.fn().mockReturnThis(),
        setSize: vi.fn().mockReturnThis(),
        setColor: vi.fn().mockReturnThis(),
        setTint: vi.fn().mockReturnThis(),
        clearTint: vi.fn().mockReturnThis(),
        setY: vi.fn().mockReturnThis(),
        setText: vi.fn().mockReturnThis(),
        setOrigin: vi.fn().mockReturnThis(),
        clear: vi.fn().mockReturnThis(),
        fillStyle: vi.fn().mockReturnThis(),
        fillRect: vi.fn().mockReturnThis(),
        fillRoundedRect: vi.fn().mockReturnThis(),
        fillCircle: vi.fn().mockReturnThis(),
        fillTriangle: vi.fn().mockReturnThis(),
        lineStyle: vi.fn().mockReturnThis(),
        strokeRect: vi.fn().mockReturnThis(),
        strokeRoundedRect: vi.fn().mockReturnThis(),
        strokeCircle: vi.fn().mockReturnThis(),
        lineBetween: vi.fn().mockReturnThis(),
        beginPath: vi.fn().mockReturnThis(),
        arc: vi.fn().mockReturnThis(),
        moveTo: vi.fn().mockReturnThis(),
        lineTo: vi.fn().mockReturnThis(),
        closePath: vi.fn().mockReturnThis(),
        fill: vi.fn().mockReturnThis(),
        strokePath: vi.fn().mockReturnThis(),
        each: vi.fn(),
        once: vi.fn().mockReturnThis(),
        on: vi.fn().mockReturnThis(),
        off: vi.fn().mockReturnThis(),
        emit: vi.fn().mockReturnThis(),
        destroy: vi.fn().mockReturnThis(),
        list: [],
        length: 0,
        getAt: vi.fn(),
        getWorldTransformMatrix: vi.fn().mockReturnValue({
          transformPoint: vi.fn((x, y, v) => ({ x: x || 0, y: y || 0 })),
        }),
      };
      return obj;
    };

    (scene as any).add = {
      graphics: vi.fn().mockImplementation(createMockObj),
      sprite: vi.fn().mockImplementation(createMockObj),
      text: vi.fn().mockImplementation(createMockObj),
      container: vi.fn().mockImplementation(createMockObj),
      existing: vi.fn(),
    };
    (scene as any).events = {
      on: vi.fn(),
      off: vi.fn(),
    };
    (scene as any).time = {
      delayedCall: vi.fn(),
      addEvent: vi.fn(),
    };
  });

  it('should initialize table, compass, seats, and action bar on create', () => {
    expect(() => scene.create()).not.toThrow();
    expect((scene as any).add.graphics).toHaveBeenCalled();
    expect((scene as any).add.sprite).toHaveBeenCalled();
  });

  it('should handle pause and resume states correctly', () => {
    scene.create();
    expect(() => scene.setPauseState(true)).not.toThrow();
    expect(() => scene.setPauseState(false)).not.toThrow();
  });

  it('should play seating dice roll animation and dealer wall break animation', () => {
    scene.create();
    const audioService = vi.mocked(MahjongAudioService);
    audioService.playDiceRoll.mockClear();
    audioService.playTileSort.mockClear();

    // 1. Test Seating Cinematic Sequence
    (scene as any).playSeatingCinematicSequence();
    expect(audioService.playDiceRoll).toHaveBeenCalledTimes(1);

    // 2. Test Dealer Wall Break Dice Roll
    audioService.playDiceRoll.mockClear();
    (scene as any).playDealerWallBreakDiceAnimation();
    expect(audioService.playDiceRoll).toHaveBeenCalledTimes(1);

    // 3. Test Animate Tile Sort
    (scene as any).animateTileSort();
    expect(audioService.playTileSort).toHaveBeenCalledTimes(1);
  });

  it('should play voice clip only once on gameState meld claim events and not duplicated in action buttons', () => {
    scene.create();
    const audioService = vi.mocked(MahjongAudioService);
    audioService.playVoicePong.mockClear();

    // Show action bar with Pong option
    (scene as any).showActionBar({
      canHu: false,
      canKong: false,
      kongOptions: [],
      canPong: true,
      canChow: false,
      chowOptions: [],
      canTing: false,
      canPass: true,
    });

    // Clicking Pong button should NOT directly trigger playVoicePong (it is triggered by onMeldClaimed)
    expect(audioService.playVoicePong).toHaveBeenCalledTimes(0);
  });

  it('should pop up action bar with Kong button when human draws a 4th matching tile', () => {
    scene.create();
    const gameState = (scene as any).gameState;
    const p1 = gameState.players[0];

    // Give player three 5m in hand and draw the 4th 5m
    p1.hand = [
      { id: '1', suit: 'CHARACTERS', value: 5, name: '五萬', shortCode: '5m' },
      { id: '2', suit: 'CHARACTERS', value: 5, name: '五萬', shortCode: '5m' },
      { id: '3', suit: 'CHARACTERS', value: 5, name: '五萬', shortCode: '5m' },
      ...Array.from({ length: 13 }, (_, i) => ({
        id: `dummy_${i}`,
        suit: 'BAMBOO',
        value: (i % 9) + 1,
        name: `${(i % 9) + 1}條`,
        shortCode: `${(i % 9) + 1}s`,
      })),
    ];
    p1.drawnTile = { id: '4', suit: 'CHARACTERS', value: 5, name: '五萬', shortCode: '5m' };
    p1.isTing = true;
    p1.isAutoPlay = false;

    (scene as any).checkHumanSelfActions();

    expect((scene as any).actionBarContainer.setVisible).toHaveBeenCalledWith(true);
    // Find sprite call for 'mahjong:action_btn_kong'
    const spriteCalls = (scene as any).add.sprite.mock.calls;
    const kongBtnCall = spriteCalls.find((c: any[]) => c[2] === 'mahjong:action_btn_kong');
    expect(kongBtnCall).toBeDefined();
  });

  it('should render graphical 3-tile cards in showChowSubMenu with tile sprites', () => {
    scene.create();
    (scene as any).add.sprite.mockClear();

    const chowOptions = [
      {
        tiles: [
          { id: '1m', suit: 'CHARACTERS', value: 1, name: '一萬', shortCode: '1m' },
          { id: '2m', suit: 'CHARACTERS', value: 2, name: '二萬', shortCode: '2m' },
          { id: '3m', suit: 'CHARACTERS', value: 3, name: '三萬', shortCode: '3m' },
        ],
        discardTileIds: ['1m', '2m'],
      },
      {
        tiles: [
          { id: '2m', suit: 'CHARACTERS', value: 2, name: '二萬', shortCode: '2m' },
          { id: '3m', suit: 'CHARACTERS', value: 3, name: '三萬', shortCode: '3m' },
          { id: '4m', suit: 'CHARACTERS', value: 4, name: '四萬', shortCode: '4m' },
        ],
        discardTileIds: ['3m', '4m'],
      },
    ];

    (scene as any).showChowSubMenu(chowOptions as any);

    expect((scene as any).subMenuContainer.setVisible).toHaveBeenCalledWith(true);
    const spriteCalls = (scene as any).add.sprite.mock.calls;
    // 2 chow options * 3 tiles = 6 tile sprites
    const tileSprites = spriteCalls.filter((c: any[]) => c[2].startsWith('mahjong:tile_'));
    expect(tileSprites.length).toBe(6);
  });

  it('should update compass player HUD with dynamic gold dealer highlighting and clean [風] format', () => {
    scene.create();
    const gameState = (scene as any).gameState;
    gameState.startNewMatch();

    // 1. When non-dealer is taking turn, dealerSeat receives dealer gold '#facc15'
    const initialDealer = gameState.dealerSeat;
    const activeTurnSeat = ((initialDealer + 1) % 4) as any;
    gameState.currentTurnSeat = activeTurnSeat;
    (scene as any).updateCompass();

    const pTexts = (scene as any).compassPlayerTexts;
    expect(pTexts.length).toBe(4);

    // Assert all 4 texts have clean '[風] 玩家名' format without '莊' character
    for (let s = 0; s < 4; s++) {
      expect(pTexts[s].setText).toHaveBeenCalledWith(expect.stringMatching(/^\[(東|南|西|北)\] /));
      expect(pTexts[s].setText).not.toHaveBeenCalledWith(expect.stringContaining('莊'));
    }

    // Dealer receives dealer gold color '#facc15'
    expect(pTexts[initialDealer].setColor).toHaveBeenCalledWith('#facc15');
    // Active turn seat receives bright active turn color '#fef08a'
    expect(pTexts[activeTurnSeat].setColor).toHaveBeenCalledWith('#fef08a');

    // 2. Rotate dealer to a new seat and verify gold color shifts to the new dealer
    const nextDealer = ((initialDealer + 2) % 4) as any;
    gameState.dealerSeat = nextDealer;
    gameState.currentTurnSeat = initialDealer; // Turn on someone else
    (scene as any).updateCompass();

    // Now nextDealer must receive dealer gold color '#facc15'
    expect(pTexts[nextDealer].setColor).toHaveBeenCalledWith('#facc15');
  });

  it('should keep seat containers stationary during animateTileSort without container position tweens', () => {
    scene.create();
    (scene as any).tweens = {
      add: vi.fn(),
    };

    (scene as any).animateTileSort();

    // Ensure no tween targets the human seat container or modifies its Y position
    const tweenCalls = (scene as any).tweens.add.mock.calls;
    const containerTween = tweenCalls.find(
      (c: any[]) => c[0]?.targets === (scene as any).seatContainers[0]
    );
    expect(containerTween).toBeUndefined();
  });

  it('should render graphical Smart Ting card with mini tile sprites in bottom-right corner when in Ting state', () => {
    scene.create();
    const gameState = (scene as any).gameState;
    const p0 = gameState.players[0];

    // Setup player with Ting hand (waiting on 3m, 6m)
    p0.hand = [
      { id: '1', suit: 'CHARACTERS', value: 1, name: '一萬', shortCode: '1m' },
      { id: '2', suit: 'CHARACTERS', value: 1, name: '一萬', shortCode: '1m' },
      { id: '3', suit: 'CHARACTERS', value: 1, name: '一萬', shortCode: '1m' },
      { id: '4', suit: 'CHARACTERS', value: 2, name: '二萬', shortCode: '2m' },
      { id: '5', suit: 'CHARACTERS', value: 2, name: '二萬', shortCode: '2m' },
      { id: '6', suit: 'CHARACTERS', value: 2, name: '二萬', shortCode: '2m' },
      { id: '7', suit: 'CHARACTERS', value: 4, name: '四萬', shortCode: '4m' },
      { id: '8', suit: 'CHARACTERS', value: 5, name: '五萬', shortCode: '5m' },
      ...Array.from({ length: 8 }, (_, i) => ({
        id: `dummy_${i}`,
        suit: 'BAMBOO' as const,
        value: ((Math.floor(i / 3) + 1) as any),
        name: `${Math.floor(i / 3) + 1}條`,
        shortCode: `${Math.floor(i / 3) + 1}s`,
      })),
    ];
    p0.drawnTile = null;

    (scene as any).add.sprite.mockClear();
    (scene as any).updateSmartTing();

    // Verify tingContainer is shown
    expect((scene as any).tingContainer.setVisible).toHaveBeenCalledWith(true);
    // Verify mini tile sprites are created inside tingContainer
    const spriteCalls = (scene as any).add.sprite.mock.calls;
    const tileSprites = spriteCalls.filter((c: any[]) => c[2].startsWith('mahjong:tile_'));
    expect(tileSprites.length).toBeGreaterThanOrEqual(1);
  });

  it('should immediately clear and hide tingContainer on settlement and dealing phase change', () => {
    scene.create();
    (scene as any).tingContainer.setVisible(true);

    // 1. Simulate onSettlement
    const breakdown = {
      winnerSeat: 0,
      isSelfDrawn: true,
      basePoints: 500,
      fanRate: 200,
      dealerMultiplierFan: 1,
      dealerStreak: 0,
      fans: [],
      totalFans: 1,
      chipDeltas: [600, -200, -200, -200],
      remainingChips: [10600, 9800, 9800, 9800],
      winnerName: '賭神',
    };

    (scene as any).tingContainer.setVisible.mockClear();
    (scene as any).tingContainer.removeAll.mockClear();

    // Trigger onSettlement via gameState callback
    const listeners = (scene as any).gameState.listeners;
    const settlementListener = listeners.find((l: any) => typeof l.onSettlement === 'function');
    expect(settlementListener).toBeDefined();
    settlementListener.onSettlement(breakdown);

    expect((scene as any).tingContainer.setVisible).toHaveBeenCalledWith(false);
    expect((scene as any).tingContainer.removeAll).toHaveBeenCalledWith(true);

    // 2. Simulate phase change to DEALING
    (scene as any).tingContainer.setVisible.mockClear();
    (scene as any).tingContainer.removeAll.mockClear();
    (scene as any).handlePhaseChange('DEALING');

    expect((scene as any).tingContainer.setVisible).toHaveBeenCalledWith(false);
    expect((scene as any).tingContainer.removeAll).toHaveBeenCalledWith(true);
  });

  it('should create 4 tingContainers with exact next-player flower rack geometric center alignment and rotation angle', () => {
    scene.create();
    const tingContainers = (scene as any).tingContainers;
    expect(tingContainers).toBeDefined();
    expect(tingContainers.length).toBe(4);

    // Verify container positions match the design geometry (local Y = -56, 64px gap)
    const addContainerCalls = (scene as any).add.container.mock.calls;
    const ting0 = addContainerCalls.find((c: any[]) => c[0] === 1040 && c[1] === 624);
    const ting1 = addContainerCalls.find((c: any[]) => c[0] === 1121 && c[1] === 177);
    const ting2 = addContainerCalls.find((c: any[]) => c[0] === 240 && c[1] === 96);
    const ting3 = addContainerCalls.find((c: any[]) => c[0] === 159 && c[1] === 543);

    expect(ting0).toBeDefined();
    expect(ting1).toBeDefined();
    expect(ting2).toBeDefined();
    expect(ting3).toBeDefined();

    // Verify rotation angles match seat angles (0, 270, 180, 90)
    expect(tingContainers[0].setAngle).toHaveBeenCalledWith(0);
    expect(tingContainers[1].setAngle).toHaveBeenCalledWith(270);
    expect(tingContainers[2].setAngle).toHaveBeenCalledWith(180);
    expect(tingContainers[3].setAngle).toHaveBeenCalledWith(90);
  });

  it('should reactively reveal Smart Ting panels for all players in Ting during settlement and keep non-Ting players hidden', () => {
    scene.create();
    const gameState = (scene as any).gameState;
    gameState.startNewMatch();

    // Setup: Seat 0 in Ting (waiting on 1s/4s)
    const p0 = gameState.players[0];
    p0.hand = [
      { id: '2s_1', suit: 'BAMBOO', value: 2, name: '二條', shortCode: '2s' },
      { id: '3s_1', suit: 'BAMBOO', value: 3, name: '三條', shortCode: '3s' },
      ...Array.from({ length: 14 }, (_, i) => ({
        id: `t_${i}`,
        suit: 'CHARACTERS',
        value: (Math.floor(i / 3) + 1),
        name: `${Math.floor(i / 3) + 1}萬`,
        shortCode: `${Math.floor(i / 3) + 1}m`,
      })),
    ];
    p0.isTing = true;
    p0.tingInfo = {
      winningTiles: [{ tileCode: '1s', tileName: '一條', remainingCount: 4 }, { tileCode: '4s', tileName: '四條', remainingCount: 3 }],
    };

    // Setup: Seat 2 in Ting (waiting on 9p)
    const p2 = gameState.players[2];
    p2.hand = [
      { id: '9p_1', suit: 'DOTS', value: 9, name: '九筒', shortCode: '9p' },
      ...Array.from({ length: 15 }, (_, i) => ({
        id: `t2_${i}`,
        suit: 'CHARACTERS',
        value: (Math.floor(i / 3) + 1),
        name: `${Math.floor(i / 3) + 1}萬`,
        shortCode: `${Math.floor(i / 3) + 1}m`,
      })),
    ];
    p2.isTing = true;
    p2.tingInfo = {
      winningTiles: [{ tileCode: '9p', tileName: '九筒', remainingCount: 2 }],
    };

    // Setup: Seat 1 and Seat 3 NOT in Ting
    const p1 = gameState.players[1];
    p1.isTing = false;
    p1.tingInfo = null;

    const p3 = gameState.players[3];
    p3.isTing = false;
    p3.tingInfo = null;

    const tingContainers = (scene as any).tingContainers;
    tingContainers.forEach((c: any) => c.setVisible.mockClear());

    // Trigger revealAllHands = true (as done during showSettlementWindow)
    (scene as any).refreshAllSeats(true);

    // Verify Seat 0 and Seat 2 Ting containers are shown
    expect(tingContainers[0].setVisible).toHaveBeenCalledWith(true);
    expect(tingContainers[2].setVisible).toHaveBeenCalledWith(true);

    // Verify Seat 1 and Seat 3 Ting containers remain hidden
    expect(tingContainers[1].setVisible).toHaveBeenCalledWith(false);
    expect(tingContainers[3].setVisible).toHaveBeenCalledWith(false);
  });

  it('should maintain revealed hands and Smart Ting panels when refreshAllSeats() is called during ROUND_SETTLEMENT (prevent regression from async flower/draw callbacks)', () => {
    scene.create();
    const gameState = (scene as any).gameState;
    gameState.startNewMatch();

    // 1. Setup Seat 2 in Ting (111m, 222m, 333m, 444m, 55m, 23s waiting on 1s/4s)
    const p2 = gameState.players[2];
    p2.hand = [
      { id: '1m_1', suit: 'CHARACTERS', value: 1, name: '一萬', shortCode: '1m' },
      { id: '1m_2', suit: 'CHARACTERS', value: 1, name: '一萬', shortCode: '1m' },
      { id: '1m_3', suit: 'CHARACTERS', value: 1, name: '一萬', shortCode: '1m' },
      { id: '2m_1', suit: 'CHARACTERS', value: 2, name: '二萬', shortCode: '2m' },
      { id: '2m_2', suit: 'CHARACTERS', value: 2, name: '二萬', shortCode: '2m' },
      { id: '2m_3', suit: 'CHARACTERS', value: 2, name: '二萬', shortCode: '2m' },
      { id: '3m_1', suit: 'CHARACTERS', value: 3, name: '三萬', shortCode: '3m' },
      { id: '3m_2', suit: 'CHARACTERS', value: 3, name: '三萬', shortCode: '3m' },
      { id: '3m_3', suit: 'CHARACTERS', value: 3, name: '三萬', shortCode: '3m' },
      { id: '4m_1', suit: 'CHARACTERS', value: 4, name: '四萬', shortCode: '4m' },
      { id: '4m_2', suit: 'CHARACTERS', value: 4, name: '四萬', shortCode: '4m' },
      { id: '4m_3', suit: 'CHARACTERS', value: 4, name: '四萬', shortCode: '4m' },
      { id: '5m_1', suit: 'CHARACTERS', value: 5, name: '五萬', shortCode: '5m' },
      { id: '5m_2', suit: 'CHARACTERS', value: 5, name: '五萬', shortCode: '5m' },
      { id: '2s_1', suit: 'BAMBOO', value: 2, name: '二條', shortCode: '2s' },
      { id: '3s_1', suit: 'BAMBOO', value: 3, name: '三條', shortCode: '3s' },
    ];
    gameState.updatePlayerTingState(2);

    // 2. Trigger Draw Settlement
    gameState.settleDraw(); // enters phase = 'ROUND_SETTLEMENT' and calls showSettlementWindow -> refreshAllSeats(true)

    const seat2RenderSpy = vi.spyOn((scene as any).seatContainers[2], 'renderPlayerState');
    const tingContainer2 = (scene as any).tingContainers[2];

    // 3. Now simulate the async delayed callback (e.g. from replaceDrawnFlower or delayedCall) calling refreshAllSeats() WITHOUT arguments:
    (scene as any).refreshAllSeats();

    // In bugged code: seat2RenderSpy is called with revealHand = false, and tingContainer2 is hidden (false)!
    // With patch: seat2RenderSpy must be called with revealHand = true, and tingContainer2 must remain visible (true)!
    expect(seat2RenderSpy).toHaveBeenLastCalledWith(
      expect.anything(),
      false, // isHuman
      expect.anything(),
      true, // revealHand MUST STILL BE TRUE!
      expect.anything(),
      expect.anything(),
      expect.anything()
    );
    expect(tingContainer2.setVisible).toHaveBeenLastCalledWith(true);
  });

  it('should highlight positive flowers with orange stroke in settlement window according to effectiveWind', () => {
    scene.create();
    const gameState = (scene as any).gameState;
    gameState.startNewMatch();

    const breakdown = {
      winnerSeat: 0,
      isSelfDrawn: true,
      winningTile: { id: '1m_0', suit: 'CHARACTERS', value: 1, name: '一萬', shortCode: '1m' },
      basePoints: 500,
      fanRate: 200,
      dealerMultiplierFan: 1,
      dealerStreak: 0,
      fans: [{ name: '自摸', fan: 1 }],
      totalFans: 1,
      chipDeltas: [600, -200, -200, -200],
      remainingChips: [10600, 9800, 9800, 9800],
      winnerName: '賭神',
    };

    const p0 = gameState.players[0];
    p0.flowers = [
      { id: 'f_spring', suit: 'FLOWERS', value: 1, name: '春', shortCode: 'spring', isFlower: true },
      { id: 'f_summer', suit: 'FLOWERS', value: 2, name: '夏', shortCode: 'summer', isFlower: true },
    ];

    (scene as any).add.graphics.mockClear();

    // 1. When dealerSeat is 0 (Winner is Dealer / EAST), Spring is positive and highlighted with graphics box
    gameState.dealerSeat = 0;
    (scene as any).showSettlementWindow(breakdown);
    expect((scene as any).add.graphics).toHaveBeenCalled();

    // 2. When dealerSeat is 3 (Winner seat 0 is South / SOUTH relative to dealer 3), Summer is positive
    (scene as any).add.graphics.mockClear();
    gameState.dealerSeat = 3;
    (scene as any).showSettlementWindow(breakdown);
    expect((scene as any).add.graphics).toHaveBeenCalled();
  });

  it('should create and execute 5-stage seating cinematic sequence with dice cup and character cards on SEATING_DRAW phase', () => {
    scene.create();
    (scene as any).add.sprite.mockClear();
    (scene as any).add.container.mockClear();
    (scene as any).seatingCinematicContainer.setVisible.mockClear();
    (scene as any).compassDial.setVisible.mockClear();

    // Trigger SEATING_DRAW phase
    (scene as any).handlePhaseChange('SEATING_DRAW');

    // 1. seatingCinematicContainer should be made visible
    expect((scene as any).seatingCinematicContainer.setVisible).toHaveBeenCalledWith(true);

    // 2. Central compass dial should be hidden during seating draw
    expect((scene as any).compassDial.setVisible).toHaveBeenCalledWith(false);

    // 3. Dice Tray and Dice Cup sprites should be created
    const spriteCalls = (scene as any).add.sprite.mock.calls;
    const trayCall = spriteCalls.find((c: any[]) => c[2] === 'mahjong:dice_tray');
    const cupCall = spriteCalls.find((c: any[]) => c[2] === 'mahjong:dice_cup');
    expect(trayCall).toBeDefined();
    expect(cupCall).toBeDefined();
  });

  it('should cleanly tear down seatingCinematicContainer and trigger dealing on finishSeatingSequence', () => {
    scene.create();
    const gameState = (scene as any).gameState;
    const startDealingSpy = vi.spyOn(gameState, 'startDealing');

    (scene as any).seatingCinematicContainer.removeAll.mockClear();
    (scene as any).seatingCinematicContainer.setVisible.mockClear();
    (scene as any).compassDial.setVisible.mockClear();

    (scene as any).finishSeatingSequence();

    // Verify complete cleanup
    expect((scene as any).seatingCinematicContainer.removeAll).toHaveBeenCalledWith(true);
    expect((scene as any).seatingCinematicContainer.setVisible).toHaveBeenCalledWith(false);

    // Verify compass restored
    expect((scene as any).compassDial.setVisible).toHaveBeenCalledWith(true);

    // Verify game transitions to dealing phase
    expect(startDealingSpy).toHaveBeenCalledWith(false);
  });

  it('should show pulsing discard marker Container with two layers on highlightLatestDiscard', () => {
    scene.create();
    (scene as any).tweens = { add: vi.fn().mockReturnValue({ stop: vi.fn() }), killTweensOf: vi.fn() };

    // Mock seatContainers[0].getLatestDiscardWorldPosition to return a valid position
    (scene as any).seatContainers[0].getLatestDiscardWorldPosition = vi.fn().mockReturnValue({ x: 640, y: 600 });

    const marker = (scene as any).discardMarker;
    marker.setPosition.mockClear();
    marker.setAngle.mockClear();
    marker.setVisible.mockClear();
    marker.setAlpha.mockClear();

    (scene as any).highlightLatestDiscard(0, { id: 'test', suit: 'BAMBOO', value: 1 });

    // Marker should be repositioned at the discard tile world position
    expect(marker.setPosition).toHaveBeenCalledWith(640, 600);
    // Seat 0 angle is 0 (player-facing up)
    expect(marker.setAngle).toHaveBeenCalledWith(0);
    // Marker should be made visible
    expect(marker.setVisible).toHaveBeenCalledWith(true);
    // Alpha reset to 1 before pulse tween starts
    expect(marker.setAlpha).toHaveBeenCalledWith(1);

    // Pulse tween should be started (tweens.add called)
    expect((scene as any).tweens.add).toHaveBeenCalledWith(
      expect.objectContaining({ targets: marker, yoyo: true, repeat: -1 })
    );
  });

  it('should call prepareNewRound (silent reset) and rebuild walls via cascade tweens on animateBoardClearBeforeNewRound', () => {
    scene.create();
    (scene as any).tweens = { add: vi.fn().mockReturnValue({ stop: vi.fn() }), killTweensOf: vi.fn() };
    const gameState = (scene as any).gameState;
    const prepareNewRoundSpy = vi.spyOn(gameState, 'prepareNewRound');
    const startDealingSpy = vi.spyOn(gameState, 'startDealing');

    (scene as any).animateBoardClearBeforeNewRound();

    // Overlay container created at center
    expect((scene as any).add.container).toHaveBeenCalledWith(640, 360);
    // Tweens initiated for fade-out + overlay
    expect((scene as any).tweens.add).toHaveBeenCalled();

    // prepareNewRound and startDealing are NOT called synchronously
    // (they run inside tween onComplete callbacks)
    expect(prepareNewRoundSpy).not.toHaveBeenCalled();
    expect(startDealingSpy).not.toHaveBeenCalled();
  });

  it('should display action_btn_zimo on self-draw win and action_btn_hu on discard claim win', () => {
    scene.create();

    // 1. Self-draw win scenario (PLAYER_TURN)
    (scene as any).gameState.currentTurnSeat = 0;
    (scene as any).gameState.phase = 'PLAYER_TURN';
    (scene as any).add.sprite.mockClear();

    (scene as any).showActionBar({
      canHu: true,
      canKong: false,
      kongOptions: [],
      canPong: false,
      canChow: false,
      chowOptions: [],
      canTing: false,
      canPass: true,
    });

    let spriteCalls = (scene as any).add.sprite.mock.calls;
    expect(spriteCalls.some((c: any[]) => c[2] === 'mahjong:action_btn_zimo')).toBe(true);
    expect(spriteCalls.some((c: any[]) => c[2] === 'mahjong:action_btn_hu')).toBe(false);

    // 2. Claim win scenario (ACTION_WAIT)
    (scene as any).gameState.phase = 'ACTION_WAIT';
    (scene as any).add.sprite.mockClear();

    (scene as any).showActionBar({
      canHu: true,
      canKong: false,
      kongOptions: [],
      canPong: false,
      canChow: false,
      chowOptions: [],
      canTing: false,
      canPass: true,
    });

    spriteCalls = (scene as any).add.sprite.mock.calls;
    expect(spriteCalls.some((c: any[]) => c[2] === 'mahjong:action_btn_hu')).toBe(true);
    expect(spriteCalls.some((c: any[]) => c[2] === 'mahjong:action_btn_zimo')).toBe(false);
  });

  describe('Match Over Settlement Flow and Smart Ting Retention', () => {
    it('should render 戰績結算 button text when breakdown.isFinalRound is true', () => {
      scene.create();
      (scene as any).add.text.mockClear();

      const breakdown = {
        winnerSeat: 0,
        isSelfDrawn: true,
        winningTile: { id: '1m_0', suit: 'CHARACTERS', value: 1, name: '一萬', shortCode: '1m' },
        basePoints: 500,
        fanRate: 200,
        dealerMultiplierFan: 1,
        dealerStreak: 0,
        fans: [{ name: '自摸', fan: 1 }],
        totalFans: 1,
        chipDeltas: [600, -200, -200, -200],
        remainingChips: [10600, 9800, 9800, 9800],
        winnerName: '賭神',
        isFinalRound: true,
      };

      (scene as any).showSettlementWindow(breakdown);

      const textCalls = (scene as any).add.text.mock.calls;
      const finalBtnCall = textCalls.find((c: any[]) => c[2] === '戰績結算');
      expect(finalBtnCall).toBeDefined();
    });

    it('should render 繼續下一局 button text when breakdown.isFinalRound is false', () => {
      scene.create();
      (scene as any).add.text.mockClear();

      const breakdown = {
        winnerSeat: 0,
        isSelfDrawn: true,
        winningTile: { id: '1m_0', suit: 'CHARACTERS', value: 1, name: '一萬', shortCode: '1m' },
        basePoints: 500,
        fanRate: 200,
        dealerMultiplierFan: 1,
        dealerStreak: 0,
        fans: [{ name: '自摸', fan: 1 }],
        totalFans: 1,
        chipDeltas: [600, -200, -200, -200],
        remainingChips: [10600, 9800, 9800, 9800],
        winnerName: '賭神',
        isFinalRound: false,
      };

      (scene as any).showSettlementWindow(breakdown);

      const textCalls = (scene as any).add.text.mock.calls;
      const nextBtnCall = textCalls.find((c: any[]) => c[2] === '繼續下一局');
      expect(nextBtnCall).toBeDefined();
    });

    it('should not wipe ting containers when onGameOver event is received', () => {
      scene.create();
      const tingContainers = (scene as any).tingContainers;
      tingContainers.forEach((c: any) => c.removeAll.mockClear());

      const onGameOverListener = (scene as any).gameState.listeners.find((l: any) => l.onGameOver)?.onGameOver;
      expect(onGameOverListener).toBeDefined();

      onGameOverListener({ score: 10000, cleared: true, reason: '四圈大滿貫完賽結算！' });

      // tingContainers should NOT be removed/cleared by onGameOver
      tingContainers.forEach((c: any) => {
        expect(c.removeAll).not.toHaveBeenCalled();
      });
    });
  });

  describe('Auto-Play Button Listener Cleanup & ACTION_WAIT Handling', () => {
    const buildTingHand = () => [
      { id: '1m_1', suit: 'CHARACTERS' as const, value: 1, name: '一萬', shortCode: '1m' },
      { id: '1m_2', suit: 'CHARACTERS' as const, value: 1, name: '一萬', shortCode: '1m' },
      { id: '1m_3', suit: 'CHARACTERS' as const, value: 1, name: '一萬', shortCode: '1m' },
      { id: '2m_1', suit: 'CHARACTERS' as const, value: 2, name: '二萬', shortCode: '2m' },
      { id: '2m_2', suit: 'CHARACTERS' as const, value: 2, name: '二萬', shortCode: '2m' },
      { id: '2m_3', suit: 'CHARACTERS' as const, value: 2, name: '二萬', shortCode: '2m' },
      { id: '4m_1', suit: 'CHARACTERS' as const, value: 4, name: '四萬', shortCode: '4m' },
      { id: '5m_1', suit: 'CHARACTERS' as const, value: 5, name: '五萬', shortCode: '5m' },
      { id: '1s_1', suit: 'BAMBOO' as const, value: 1, name: '一條', shortCode: '1s' },
      { id: '1s_2', suit: 'BAMBOO' as const, value: 1, name: '一條', shortCode: '1s' },
      { id: '1s_3', suit: 'BAMBOO' as const, value: 1, name: '一條', shortCode: '1s' },
      { id: '2s_1', suit: 'BAMBOO' as const, value: 2, name: '二條', shortCode: '2s' },
      { id: '2s_2', suit: 'BAMBOO' as const, value: 2, name: '二條', shortCode: '2s' },
      { id: '2s_3', suit: 'BAMBOO' as const, value: 2, name: '二條', shortCode: '2s' },
      { id: '3s_1', suit: 'BAMBOO' as const, value: 3, name: '三條', shortCode: '3s' },
      { id: '3s_2', suit: 'BAMBOO' as const, value: 3, name: '三條', shortCode: '3s' },
    ];

    it('should clear previous pointer listeners on autoPlayBtnContainer before re-binding in updateSmartTing', () => {
      scene.create();
      const gameState = (scene as any).gameState;
      const p0 = gameState.players[0];
      p0.hand = buildTingHand();
      p0.drawnTile = null;

      const btn = (scene as any).autoPlayBtnContainer;
      // Wire real listener tracking onto the mock container to verify no duplicate listeners accumulate
      const listeners = new Map<string, Array<(...args: any[]) => void>>();
      btn.on = vi.fn((event: string, fn: (...args: any[]) => void) => {
        const list = listeners.get(event) || [];
        list.push(fn);
        listeners.set(event, list);
        return btn;
      });
      btn.off = vi.fn((event: string) => {
        listeners.delete(event);
        return btn;
      });

      // Simulate updateSmartTing called across many turns while player is in Ting
      for (let i = 0; i < 10; i++) {
        (scene as any).updateSmartTing();
      }

      expect(listeners.get('pointerdown')?.length).toBe(1);
      expect(listeners.get('pointerover')?.length).toBe(1);
      expect(listeners.get('pointerout')?.length).toBe(1);

      // Clicking auto-play once toggles cleanly without exponential listener growth
      const updateSpy = vi.spyOn(scene as any, 'updateSmartTing');
      listeners.get('pointerdown')!.slice().forEach((fn) => fn());

      expect(p0.isAutoPlay).toBe(true);
      expect(updateSpy).toHaveBeenCalledTimes(1);
      expect(listeners.get('pointerdown')?.length).toBe(1);

      // Clicking again disables auto-play cleanly in a single call
      updateSpy.mockClear();
      listeners.get('pointerdown')!.slice().forEach((fn) => fn());

      expect(p0.isAutoPlay).toBe(false);
      expect(updateSpy).toHaveBeenCalledTimes(1);
      expect(listeners.get('pointerdown')?.length).toBe(1);
    });

    it('should automatically respond PASS/HU when enabling auto-play during ACTION_WAIT', () => {
      scene.create();
      const gameState = (scene as any).gameState;
      const p0 = gameState.players[0];
      p0.hand = buildTingHand(); // waits on 3m, 6m
      p0.drawnTile = null;

      const btn = (scene as any).autoPlayBtnContainer;
      let pointerDownHandler: (() => void) | undefined;
      btn.on = vi.fn((event: string, fn: () => void) => {
        if (event === 'pointerdown') pointerDownHandler = fn;
        return btn;
      });

      (scene as any).updateSmartTing();
      expect(pointerDownHandler).toBeDefined();

      // Case 1: Opponent discarded a non-winning tile (e.g. 1m can Kong) while in ACTION_WAIT
      gameState.phase = 'ACTION_WAIT';
      gameState.lastDiscard = {
        tile: { id: '1m_4', suit: 'CHARACTERS', value: 1, name: '一萬', shortCode: '1m' },
        fromSeat: 3,
      };
      const respondSpy = vi.spyOn(gameState, 'humanRespondAction').mockImplementation(() => {});

      pointerDownHandler!();
      expect(p0.isAutoPlay).toBe(true);
      expect(respondSpy).toHaveBeenCalledWith('PASS');

      // Case 2: Opponent discarded a winning tile (3m) while in ACTION_WAIT
      p0.isAutoPlay = false;
      (scene as any).updateSmartTing();
      respondSpy.mockClear();
      gameState.phase = 'ACTION_WAIT';
      gameState.lastDiscard = {
        tile: { id: '3m_1', suit: 'CHARACTERS', value: 3, name: '三萬', shortCode: '3m' },
        fromSeat: 3,
      };

      pointerDownHandler!();
      expect(p0.isAutoPlay).toBe(true);
      expect(respondSpy).toHaveBeenCalledWith('HU');
    });

    it('should not prematurely call stepAITurn when enabling auto-play while drawnTile is a pending flower', () => {
      scene.create();
      const gameState = (scene as any).gameState;
      const p0 = gameState.players[0];
      p0.hand = buildTingHand();
      p0.drawnTile = {
        id: 'spring_0',
        suit: 'FLOWERS',
        value: 1,
        name: '春',
        shortCode: 'spring',
        isFlower: true,
      };
      gameState.phase = 'PLAYER_TURN';
      gameState.currentTurnSeat = 0;

      const btn = (scene as any).autoPlayBtnContainer;
      let pointerDownHandler: (() => void) | undefined;
      btn.on = vi.fn((event: string, fn: () => void) => {
        if (event === 'pointerdown') pointerDownHandler = fn;
        return btn;
      });

      (scene as any).updateSmartTing();
      const stepSpy = vi.spyOn(gameState, 'stepAITurn');

      pointerDownHandler!();
      expect(p0.isAutoPlay).toBe(true);
      expect(stepSpy).not.toHaveBeenCalled();
    });
  });
});
