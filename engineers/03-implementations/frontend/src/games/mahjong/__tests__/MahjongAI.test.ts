/**
 * MahjongAI.test.ts
 * Unit tests for AI Shanten calculation, dynamic defense, live-Ting selection,
 * unified Kong evaluation (Screwdriver protection & fan preservation), and aggressive Meld progression.
 */

import { describe, it, expect } from 'vitest';
import { MahjongAI, ShantenResult } from '../logic/MahjongAI';
import { Tile, Meld, PlayerProfile, AvailableActions, KongOption } from '../logic/MahjongTypes';

describe('MahjongAI Unit Tests', () => {
  const createTile = (shortCode: string, idSuffix: string = '0'): Tile => {
    let suit: any = 'CHARACTERS';
    let value = 1;
    let name = shortCode;

    if (shortCode.endsWith('m')) {
      suit = 'CHARACTERS';
      value = parseInt(shortCode[0], 10);
      name = `${value}萬`;
    } else if (shortCode.endsWith('p')) {
      suit = 'DOTS';
      value = parseInt(shortCode[0], 10);
      name = `${value}筒`;
    } else if (shortCode.endsWith('s')) {
      suit = 'BAMBOO';
      value = parseInt(shortCode[0], 10);
      name = `${value}條`;
    } else if (['east', 'south', 'west', 'north'].includes(shortCode)) {
      suit = 'WINDS';
      name = shortCode;
    } else if (['red', 'green', 'white'].includes(shortCode)) {
      suit = 'DRAGONS';
      name = shortCode;
    }

    return {
      id: `${shortCode}_${idSuffix}`,
      suit,
      value,
      name,
      shortCode,
    };
  };

  it('should calculate 0-Shanten (Ting / Ready) accurately', () => {
    // 16 tiles waiting on 9s
    const handCodes = [
      '1m', '2m', '3m',
      '4m', '5m', '6m',
      '7m', '8m', '9m',
      '1p', '2p', '3p',
      '5s', '5s', '5s',
      '9s',
    ];
    const hand = handCodes.map((c, i) => createTile(c, `${i}`));
    const shanten = MahjongAI.calculateShanten(hand, []);
    expect(shanten).toBe(0);
  });

  describe('Discard Selection (Attack & Defense Mode)', () => {
    it('should choose discard that minimizes shanten in attack mode', () => {
      // 16 tiles + 1 extra useless 'east' tile
      const handCodes = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '7m', '8m', '9m',
        '1p', '2p', '3p',
        '5s', '5s', '5s',
        '9s', 'east',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      const mockOpponents: PlayerProfile[] = [];
      const best = MahjongAI.chooseBestDiscard(hand, [], [], mockOpponents, 60);

      // Discarding 'east' preserves 0-shanten on 9s
      expect(best.shortCode).toBe('east');
    });

    it('should prioritize Genbutsu (現物) in defense mode', () => {
      // Hand has 3m (dangerous middle card) and 1p (already in opponent discard river)
      // 2-Shanten hand: 345m (meld 1), 1p (floating), 9s, 8p (floating)
      // Wall remaining = 8 tiles -> M = 2 <= S (2), mathematically hopeless -> triggers defense mode!
      const hand = [
        createTile('3m', '1'),
        createTile('4m', '1'),
        createTile('5m', '1'),
        createTile('1p', '1'),
        createTile('8p', '1'),
        createTile('9s', '1'),
      ];

      const opponent: PlayerProfile = {
        seat: 1,
        name: '小刀',
        isHuman: false,
        wind: 'SOUTH',
        isDealer: false,
        chips: 10000,
        hand: [],
        drawnTile: null,
        melds: [
          { type: 'CHOW', tiles: [], sourceSeat: 0 },
          { type: 'CHOW', tiles: [], sourceSeat: 0 },
          { type: 'PONG', tiles: [], sourceSeat: 2 },
        ],
        flowers: [],
        discards: [createTile('9s', 'd1'), createTile('1p', 'd2')], // 1p is latest Genbutsu!
        isTing: true,
        isAutoPlay: false,
        isPassLockout: false,
        passPongCodesInTurn: new Set(),
      };

      // Remaining wall = 8 tiles (M = 2 draws <= S=2) -> triggers defense mode
      const safest = MahjongAI.chooseBestDiscard(hand, [], [], [opponent], 8);
      expect(safest.shortCode).toBe('1p'); // Genbutsu 100% safe
    });

    it('should prioritize Dead Honors (絕張字牌) when in defense mode and no Genbutsu exists', () => {
      // Hand has dangerous middle tile 5m (danger score 70) and Dead Dragon 'white' (3 visible -> danger score 5)
      // 2-Shanten hand, wall = 8 tiles (M = 2 <= S=2) -> defense mode
      const hand = [
        createTile('5m', '1'),
        createTile('white', '1'),
        createTile('1m', '1'),
        createTile('2m', '1'),
        createTile('3m', '1'),
        createTile('9s', '1'),
      ];

      const opponent: PlayerProfile = {
        seat: 1,
        name: '賭俠',
        isHuman: false,
        wind: 'SOUTH',
        isDealer: false,
        chips: 10000,
        hand: [],
        drawnTile: null,
        melds: [{ type: 'PONG', tiles: [], sourceSeat: 2 }],
        flowers: [],
        discards: [createTile('3s', 'd1'), createTile('4s', 'd2')], // No Genbutsu for 5m or white
        isTing: true,
        isAutoPlay: false,
        isPassLockout: false,
        passPongCodesInTurn: new Set(),
      };

      const allVisible = [
        createTile('white', 'v1'),
        createTile('white', 'v2'),
        createTile('white', 'v3'),
      ];

      const safest = MahjongAI.chooseBestDiscard(hand, [], allVisible, [opponent], 8);
      // 'white' is a Dead Honor (3 visible copies, danger 5) vs 5m (danger 70)
      expect(safest.shortCode).toBe('white');
    });

    it('should recognize dead honor when 2 copies are visible on table and 2 copies are held in hand', () => {
      // Hand contains 2 copies of 'east' (東風) and 1 copy of dangerous '5p'
      const hand = [
        createTile('east', '1'),
        createTile('east', '2'),
        createTile('5p', '1'),
        createTile('2m', '1'),
        createTile('3m', '1'),
        createTile('7s', '1'),
      ];

      const opponent: PlayerProfile = {
        seat: 1,
        name: '高進',
        isHuman: false,
        wind: 'SOUTH',
        isDealer: false,
        chips: 10000,
        hand: [],
        drawnTile: null,
        melds: [{ type: 'PONG', tiles: [], sourceSeat: 2 }],
        flowers: [],
        discards: [createTile('3s', 'd1')],
        isTing: true,
        isAutoPlay: false,
        isPassLockout: false,
        passPongCodesInTurn: new Set(),
      };

      // 2 copies of 'east' are visible on table
      const allVisible = [
        createTile('east', 'v1'),
        createTile('east', 'v2'),
      ];

      // Total 2 on table + 2 in hand = 4 copies accounted for -> 'east' is 100% Dead Honor!
      const safest = MahjongAI.chooseBestDiscard(hand, [], allVisible, [opponent], 8);
      expect(safest.shortCode).toBe('east');
    });

    it('should prioritize Suji (筋牌) in defense mode when no Genbutsu or dead honors exist', () => {
      // Opponent discarded 4m in river -> 1m is Suji of 4m (danger score 30 - 20 = 10)
      // Hand contains 1m (Suji, danger 10) and 5p (dangerous middle tile, danger 70)
      // 2-Shanten hand, wall = 8 tiles (M = 2 <= S=2) -> defense mode
      const hand = [
        createTile('1m', '1'),
        createTile('5p', '1'),
        createTile('2m', '1'),
        createTile('3m', '1'),
        createTile('7s', '1'),
        createTile('8s', '1'),
      ];

      const opponent: PlayerProfile = {
        seat: 1,
        name: '高進',
        isHuman: false,
        wind: 'SOUTH',
        isDealer: false,
        chips: 10000,
        hand: [],
        drawnTile: null,
        melds: [{ type: 'CHOW', tiles: [], sourceSeat: 0 }],
        flowers: [],
        discards: [createTile('4m', 'd1')], // 4m discarded -> makes 1m Suji!
        isTing: true,
        isAutoPlay: false,
        isPassLockout: false,
        passPongCodesInTurn: new Set(),
      };

      const safest = MahjongAI.chooseBestDiscard(hand, [], [], [opponent], 8);
      expect(safest.shortCode).toBe('1m'); // 1m (Suji danger 10) is much safer than 5p (danger 70)
    });

    it('should prioritize following immediate upper player discard (跟打上家同巡捨牌 100% 絕對安全)', () => {
      // Upper player just discarded 5p (normally a dangerous middle tile)
      // Hand has 5p, 8m, 2s. Even though 5p is a middle tile, following immediate discard is 0 danger!
      const hand = [
        createTile('5p', '1'),
        createTile('8m', '1'),
        createTile('2s', '1'),
        createTile('3s', '1'),
        createTile('7m', '1'),
        createTile('9m', '1'),
      ];

      const upperOpponent: PlayerProfile = {
        seat: 3,
        name: '陳小刀',
        isHuman: false,
        wind: 'NORTH',
        isDealer: false,
        chips: 10000,
        hand: [],
        drawnTile: null,
        melds: [],
        flowers: [],
        discards: [createTile('1m', 'd1'), createTile('5p', 'd2')], // 5p is latest turn 0 discard!
        isTing: true,
        isAutoPlay: false,
        isPassLockout: false,
        passPongCodesInTurn: new Set(),
      };

      const safest = MahjongAI.chooseBestDiscard(hand, [], [], [upperOpponent], 8);
      expect(safest.shortCode).toBe('5p'); // Follow immediate discard is 0 danger!
    });

    it('should prioritize True Wall (真·壁牌: 3m 4張全見保護 1m 免疫兩面聽)', () => {
      // 4 copies of 3m are visible on the table -> 3m is a Wall!
      // Hand has 1m (protected by 3m wall) and 9s (unprotected raw terminal)
      const hand = [
        createTile('1m', '1'),
        createTile('9s', '1'),
        createTile('5p', '1'),
        createTile('6p', '1'),
        createTile('7p', '1'),
        createTile('2s', '1'),
      ];

      const allVisible = [
        createTile('3m', 'v1'),
        createTile('3m', 'v2'),
        createTile('3m', 'v3'),
        createTile('3m', 'v4'),
      ];

      const opponent: PlayerProfile = {
        seat: 1,
        name: '賭神',
        isHuman: false,
        wind: 'EAST',
        isDealer: true,
        chips: 20000,
        hand: [],
        drawnTile: null,
        melds: [],
        flowers: [],
        discards: [createTile('2p', 'd1')],
        isTing: true,
        isAutoPlay: false,
        isPassLockout: false,
        passPongCodesInTurn: new Set(),
      };

      const safest = MahjongAI.chooseBestDiscard(hand, [], allVisible, [opponent], 8);
      expect(safest.shortCode).toBe('1m'); // 1m protected by 3m wall is much safer than 9s
    });

    it('should choose discard that advances Eight Pairs (嚦咕嚦咕 / 8對半) to 0-Shanten Ting', () => {
      // 17-tile hand: 1 triplet (111m) + 6 pairs (22m..77m) + 2 singles (1p, east) = 17 tiles
      // Discarding 1p or east reaches 0-Shanten Eight Pairs Ting (6 pairs + 1 triplet + 1 single = 16 tiles)
      const handCodes = [
        '1m', '1m', '1m',
        '2m', '2m',
        '3m', '3m',
        '4m', '4m',
        '5m', '5m',
        '6m', '6m',
        '7m', '7m',
        '1p', 'east',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      const best = MahjongAI.chooseBestDiscard(hand, [], [], [], 40);
      // Must discard one of the 2 single tiles (1p, east) to reach 0-Shanten Eight Pairs Ting
      expect(['1p', 'east']).toContain(best.shortCode);
    });
  });

  describe('Dynamic Shanten-to-Draw Defense (shouldDefend)', () => {
    it('should 100% attack when in live Ting (0-Shanten with > 0 live winning tiles)', () => {
      // 0-Shanten, not dead wait
      expect(MahjongAI.shouldDefend(0, 4, false)).toBe(false);
      expect(MahjongAI.shouldDefend(0, 40, false)).toBe(false);
    });

    it('should defend when in dead Ting (0-Shanten with 0 live winning tiles)', () => {
      expect(MahjongAI.shouldDefend(0, 40, true)).toBe(true);
    });

    it('should attack when remaining draws M >= S + 1 (hopeful draw line)', () => {
      // 1-Shanten with M = 2 draws (8 wall tiles left -> M = 2 >= 1+1 = 2)
      expect(MahjongAI.shouldDefend(1, 8, false)).toBe(false);
      // 2-Shanten with M = 3 draws (12 wall tiles left -> M = 3 >= 2+1 = 3)
      expect(MahjongAI.shouldDefend(2, 12, false)).toBe(false);
      // 2-Shanten with plenty of tiles (40 wall tiles -> M = 10)
      expect(MahjongAI.shouldDefend(2, 40, false)).toBe(false);
    });

    it('should defend when remaining draws M <= S (mathematically hopeless line)', () => {
      // 1-Shanten with only M = 1 draw left (4 wall tiles -> M = 1 <= 1)
      expect(MahjongAI.shouldDefend(1, 4, false)).toBe(true);
      // 2-Shanten with only M = 2 draws left (8 wall tiles -> M = 2 <= 2)
      expect(MahjongAI.shouldDefend(2, 8, false)).toBe(true);
      // 3-Shanten with only M = 3 draws left (12 wall tiles -> M = 3 <= 3)
      expect(MahjongAI.shouldDefend(3, 12, false)).toBe(true);
    });
  });

  describe('Ting Selection and Avoid Dead Wait', () => {
    it('should prefer discard that leads to live Ting over dead Ting', () => {
      // Hand: 123m, 456m, 123p, 456p, 555s (5 complete melds = 15 tiles) + 9s (16th) + 8m (17th)
      // If discard 8m -> waits on 9s (live)
      // If discard 9s -> waits on 8m (dead)
      const handCodes = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '1p', '2p', '3p',
        '4p', '5p', '6p',
        '5s', '5s', '5s',
        '9s',
        '8m',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      // 4 copies of 8m are visible on the table (dead)
      const allVisible = [
        createTile('8m', 'v1'),
        createTile('8m', 'v2'),
        createTile('8m', 'v3'),
        createTile('8m', 'v4'),
      ];

      const best = MahjongAI.chooseBestDiscard(hand, [], allVisible, [], 40);
      // Must discard 8m (which waits on live 9s), instead of discarding 9s (which would wait on dead 8m)
      expect(best.shortCode).toBe('8m');
    });

    it('should prefer discard that yields multi-way live wait with more remaining winning tiles', () => {
      // 17-tile hand: 123m, 456m, 789m, 123p (4 complete melds = 12 tiles) + 3s, 4s, 5s, 6s, 9p (5 tiles)
      // Discard Option A: Discard 9p -> leaves 3456s (2-way wait on 3s and 6s: 6 live remaining tiles)
      // Discard Option B: Discard 3s -> leaves 456s + 9p (1-way single wait on 9p: only 3 live remaining tiles)
      // Discard Option C: Discard 6s -> leaves 345s + 9p (1-way single wait on 9p: only 3 live remaining tiles)
      // Both options yield 0-Shanten Ting! AI must choose 9p to maximize live winning count!
      const handCodes = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '7m', '8m', '9m',
        '1p', '2p', '3p',
        '3s', '4s', '5s', '6s',
        '9p',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      const best = MahjongAI.chooseBestDiscard(hand, [], [], [], 40);
      expect(best.shortCode).toBe('9p'); // Discard 9p to Ting on 3s & 6s (2-way wait)!
    });
  });

  describe('Universal Kong Evaluation (isKongBeneficial & Screwdriver Protection)', () => {
    it('should REJECT Concealed Kong on "Screwdriver" shape (5556m) to protect 3-way Ting', () => {
      // 16-tile hand in 0-Shanten: 123p (3), 456p (3), 789p (3), 123s (3), 5556m (4) = 16 tiles
      // 4 melds: 123p, 456p, 789p, 123s (12 tiles).
      // 5556m: 55m (eye) + 56m (waits 4/7m) OR 555m (meld) + 6m (waits 6m) -> 3-way wait on 4m, 6m, 7m!
      // Drawn 17th tile is the 4th 5m.
      const handCodes = [
        '1p', '2p', '3p',
        '4p', '5p', '6p',
        '7p', '8p', '9p',
        '1s', '2s', '3s',
        '5m', '5m', '5m', '5m', // 4 copies of 5m
        '6m',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      const kong: KongOption = {
        type: 'CONCEALED_KONG',
        tileCode: '5m',
        handTileIds: hand.filter((t) => t.shortCode === '5m').map((t) => t.id),
      };

      const isBeneficial = MahjongAI.isKongBeneficial(kong, hand, []);
      expect(isBeneficial).toBe(false); // Rejected! Protects 3-way Ting (4/6/7m)
    });

    it('should ALLOW Concealed Kong when it does not reduce winning tiles count', () => {
      // 17-tile hand in 0-Shanten: 123m (3), 456m (3), 789m (3), 12p (2), 99s (2, eye) + 5555s (4, independent quad) = 17 tiles
      // Waits on 3p. If 5s is konged, it still waits on 3p (winning count unchanged).
      const handCodes = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '7m', '8m', '9m',
        '1p', '2p',
        '9s', '9s',
        '5s', '5s', '5s', '5s',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));
      // Drawn 17th tile is one of the 5s
      const kong: KongOption = {
        type: 'CONCEALED_KONG',
        tileCode: '5s',
        handTileIds: hand.filter((t) => t.shortCode === '5s').map((t) => t.id),
      };

      const isBeneficial = MahjongAI.isKongBeneficial(kong, hand, []);
      expect(isBeneficial).toBe(true); // Allowed!
    });

    it('should REJECT Melded Kong (大明槓) when hand is Concealed (門清)', () => {
      // 16-tile hand on opponent discard: 123m (3), 456m (3), 789m (3), 12p (2), 99s (2), 555s (3) = 16 tiles
      const handCodes = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '7m', '8m', '9m',
        '1p', '2p',
        '9s', '9s',
        '5s', '5s', '5s',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      const kong: KongOption = {
        type: 'MELDED_KONG',
        tileCode: '5s',
        handTileIds: hand.filter((t) => t.shortCode === '5s').map((t) => t.id),
      };

      // melds.length === 0 -> Concealed (門清)
      expect(MahjongAI.isKongBeneficial(kong, hand, [])).toBe(false);
    });

    it('should REJECT Melded Kong when hand holds 3 or more Concealed Triplets (三暗刻)', () => {
      // 16-tile total: 1 open Chow (3 tiles) + 13 concealed tiles (111m, 222m, 333m, 555s, 9s = 13 tiles) = 16 tiles
      const handCodes = [
        '1m', '1m', '1m',
        '2m', '2m', '2m',
        '3m', '3m', '3m',
        '5s', '5s', '5s',
        '9s',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));
      const openMelds: Meld[] = [{ type: 'CHOW', tiles: [createTile('1p'), createTile('2p'), createTile('3p')], sourceSeat: 3 }];

      const kong: KongOption = {
        type: 'MELDED_KONG',
        tileCode: '5s',
        handTileIds: hand.filter((t) => t.shortCode === '5s').map((t) => t.id),
      };

      // Taking Melded Kong on 5s would break 3 Concealed Triplets -> Rejected
      expect(MahjongAI.isKongBeneficial(kong, hand, openMelds)).toBe(false);
    });

    it('should ALLOW Melded Kong when hand is open and has no concealed triplet fan loss', () => {
      // 16-tile hand: 2 open Chows (6 tiles) + 10 concealed tiles (123m, 99s, 8s, 9p, 555s)
      const handCodes = ['1m', '2m', '3m', '9s', '9s', '8s', '9p', '5s', '5s', '5s'];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));
      const openMelds: Meld[] = [
        { type: 'CHOW', tiles: [createTile('1p'), createTile('2p'), createTile('3p')], sourceSeat: 3 },
        { type: 'CHOW', tiles: [createTile('7p'), createTile('8p'), createTile('9p')], sourceSeat: 3 },
      ];

      const kong: KongOption = {
        type: 'MELDED_KONG',
        tileCode: '5s',
        handTileIds: hand.filter((t) => t.shortCode === '5s').map((t) => t.id),
      };

      expect(MahjongAI.isKongBeneficial(kong, hand, openMelds)).toBe(true);
    });

    it('should ALLOW Added Kong (加槓) when it maintains Ting and does not reduce winning tiles count', () => {
      // Open Pong: 333m (3 tiles)
      // Concealed 13 tiles in 0-Shanten waiting on 9s: 123p, 456p, 789p, 123s, 9s (13 tiles)
      // Drawn 14th tile is the 4th 3m.
      const handCodes = ['1p', '2p', '3p', '4p', '5p', '6p', '7p', '8p', '9p', '1s', '2s', '3s', '9s', '3m'];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));
      const openMelds: Meld[] = [
        {
          type: 'PONG',
          tiles: [createTile('3m', 'p1'), createTile('3m', 'p2'), createTile('3m', 'p3')],
          sourceSeat: 1,
        },
      ];

      const kong: KongOption = {
        type: 'ADDED_KONG',
        tileCode: '3m',
        handTileIds: [hand[hand.length - 1].id],
        meldIndex: 0,
      };

      const isBeneficial = MahjongAI.isKongBeneficial(kong, hand, openMelds);
      expect(isBeneficial).toBe(true);

      const chosenKong = MahjongAI.decideSelfKong([kong], hand, openMelds);
      expect(chosenKong).toEqual(kong);
    });

    it('should REJECT Added Kong when it breaks Ting (destroys 567m meld and regresses to 1-Shanten)', () => {
      // Exactly 4 copies of 5m in existence: 3 in open Pong meld + 1 in hand!
      // Open Pong: 555m (3 tiles)
      // Concealed hand in 0-Shanten: 123p (3), 456p (3), 789p (3), 5m, 6m, 7m (3: forms 567m meld), 9s (eye wait = 1), 1s (drawn = 1) = 14 tiles
      // Without kong: AI discards 1s, leaving 4 sequence melds + 555m pong meld + 9s -> in 0-Shanten Ting (waiting on 9s)!
      // If Added Kong on 5m is executed:
      // Concealed hand becomes: 123p, 456p, 789p, 67m, 9s -> loses 567m meld and drops to 1-Shanten!
      // AI must REJECT Added Kong to preserve Ting!
      const handCodes = ['1p', '2p', '3p', '4p', '5p', '6p', '7p', '8p', '9p', '5m', '6m', '7m', '9s', '1s'];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));
      const openMelds: Meld[] = [
        {
          type: 'PONG',
          tiles: [createTile('5m', 'p1'), createTile('5m', 'p2'), createTile('5m', 'p3')],
          sourceSeat: 1,
        },
      ];

      const kong: KongOption = {
        type: 'ADDED_KONG',
        tileCode: '5m',
        handTileIds: [hand.find((t) => t.shortCode === '5m')!.id],
        meldIndex: 0,
      };

      const isBeneficial = MahjongAI.isKongBeneficial(kong, hand, openMelds);
      expect(isBeneficial).toBe(false);
      expect(MahjongAI.decideSelfKong([kong], hand, openMelds)).toBeNull();
    });
  });

  describe('Aggressive Meld Decisions (decideAction: Chow & Pong)', () => {
    it('should Pong Honor tiles with Fan (中發白/正風) even if it is the only pair in hand', () => {
      // Hand with only 1 pair: 'red' (紅中, Dragon = 1 Fan)
      const handCodes = ['1m', '2m', '3m', '4m', '5m', '6m', '7m', '8m', '9m', '1p', '2p', '3p', '1s', '2s', 'red', 'red'];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      const actions: AvailableActions = {
        canHu: false,
        canKong: false,
        kongOptions: [],
        canPong: true,
        canChow: false,
        chowOptions: [],
        canTing: false,
        canPass: true,
      };

      const decision = MahjongAI.decideAction(
        actions,
        hand,
        [],
        'EAST',
        'SOUTH',
        [],
        createTile('red', 'called')
      );

      expect(decision.action).toBe('PONG');
    });

    it('should PASS on Dragon tile if AI already holds 3 copies (concealed triplet)', () => {
      // Hand with 3x 'red' (concealed triplet of Red Dragon)
      const handCodes = ['1m', '2m', '3m', '4m', '5m', '6m', '7m', '8m', '9m', '1p', '2p', '3p', '1s', 'red', 'red', 'red'];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      const actions: AvailableActions = {
        canHu: false,
        canKong: false,
        kongOptions: [],
        canPong: true,
        canChow: false,
        chowOptions: [],
        canTing: false,
        canPass: true,
      };

      const decision = MahjongAI.decideAction(
        actions,
        hand,
        [],
        'EAST',
        'SOUTH',
        [],
        createTile('red', 'called')
      );

      // AI keeps the concealed triplet intact, does not Pong!
      expect(decision.action).toBe('PASS');
    });

    it('should PASS on Guest Wind (無台字牌) if it is the SOLE eye in hand', () => {
      // Hand with only 1 pair: 'west' (西風, Guest Wind for South player in East round -> 0 Fan)
      const handCodes = ['1m', '2m', '3m', '4m', '5m', '6m', '7m', '8m', '9m', '1p', '2p', '3p', '1s', '2s', 'west', 'west'];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      const actions: AvailableActions = {
        canHu: false,
        canKong: false,
        kongOptions: [],
        canPong: true,
        canChow: false,
        chowOptions: [],
        canTing: false,
        canPass: true,
      };

      const decision = MahjongAI.decideAction(
        actions,
        hand,
        [],
        'EAST',
        'SOUTH',
        [],
        createTile('west', 'called')
      );

      expect(decision.action).toBe('PASS'); // Preserves the only eye!
    });

    it('should PONG Guest Wind if hand has OTHER pairs (not sole eye)', () => {
      // Hand with 2 pairs: 'west' (guest wind) AND '9s' (9s pair)
      const handCodes = ['1m', '2m', '3m', '4m', '5m', '6m', '7m', '8m', '9m', '1p', '2p', '3p', '9s', '9s', 'west', 'west'];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      const actions: AvailableActions = {
        canHu: false,
        canKong: false,
        kongOptions: [],
        canPong: true,
        canChow: false,
        chowOptions: [],
        canTing: false,
        canPass: true,
      };

      const decision = MahjongAI.decideAction(
        actions,
        hand,
        [],
        'EAST',
        'SOUTH',
        [],
        createTile('west', 'called')
      );

      expect(decision.action).toBe('PONG'); // Reduces Shanten directly!
    });

    it('should PASS on Number Tile Pong if Shanten is not strictly reduced', () => {
      // 16-tile hand in 1-Shanten: 123m (1), 456m (2), 789m (3) = 9 tiles.
      // 23p (partial), 56s (partial), 9p (single), 2s, 2s (pair / eyes) = 7 tiles.
      // Total = 16 tiles (3 complete melds + 2 partials + 1 pair + 1 single = 1-Shanten).
      // Discard is 2s.
      // If Pong 2s -> consumes the only pair 22s into 222s, leaving 23p, 56s, 9p (no pair).
      // Post-pong hand is still 1-Shanten!
      // AI chooses PASS to preserve eyes and avoid unnecessary open hand without Shanten gain!
      const handCodes = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '7m', '8m', '9m',
        '2p', '3p',
        '5s', '6s',
        '9p',
        '2s', '2s',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));
      const calledTile = createTile('2s', 'called');

      const actions: AvailableActions = {
        canHu: false,
        canKong: false,
        kongOptions: [],
        canPong: true,
        canChow: false,
        chowOptions: [],
        canTing: false,
        canPass: true,
      };

      const decision = MahjongAI.decideAction(
        actions,
        hand,
        [],
        'EAST',
        'SOUTH',
        [],
        calledTile
      );

      expect(decision.action).toBe('PASS'); // 1-Shanten to 1-Shanten -> PASS!
    });

    it('should CHOW when it strictly reduces Shanten', () => {
      // 16-tile hand: 12m (partial), 456m, 789m, 123p, 55s (pair), 9p, 9s, east (2-Shanten)
      const handCodes = [
        '1m', '2m',
        '4m', '5m', '6m',
        '7m', '8m', '9m',
        '1p', '2p', '3p',
        '5s', '5s',
        '9p', '9s', 'east',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      const calledTile = createTile('3m', 'called');
      const actions: AvailableActions = {
        canHu: false,
        canKong: false,
        kongOptions: [],
        canPong: false,
        canChow: true,
        chowOptions: [
          {
            tiles: [hand[0], hand[1], calledTile],
            discardTileIds: [hand[0].id, hand[1].id],
          },
        ],
        canTing: false,
        canPass: true,
      };

      const decision = MahjongAI.decideAction(
        actions,
        hand,
        [],
        'EAST',
        'SOUTH',
        [],
        calledTile
      );

      expect(decision.action).toBe('CHOW'); // Advances hand from 2-Shanten to 1-Shanten!
    });

    it('should CHOW on 2345s shape when 1s is discarded to generate 45s partial and reduce Shanten', () => {
      // 16-tile hand in 2-Shanten: 123m (1), 456m (2), 789m (3), 2345s (1 meld + 5s single), 9p, 8s, east (3 singles)
      // Current Shanten = (5 - 4) * 2 - 0 - 0 = 2 (2-Shanten)
      // Upper player discards 1s. Chow option: 123s (uses 2s, 3s from hand).
      // Post-hand has: 123m, 456m, 789m, 45s (new partial meld!), 9p, 8s, east + open meld 123s
      // Post-shanten = (5 - 4) * 2 - 1 - 0 = 1 (1-Shanten!).
      // Shanten strictly decreases from 2 to 1 -> AI executes CHOW!
      const handCodes = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '7m', '8m', '9m',
        '2s', '3s', '4s', '5s',
        '9p', '8s', 'east',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      const calledTile = createTile('1s', 'called');
      const actions: AvailableActions = {
        canHu: false,
        canKong: false,
        kongOptions: [],
        canPong: false,
        canChow: true,
        chowOptions: [
          {
            tiles: [calledTile, hand[9], hand[10]], // 1s, 2s, 3s
            discardTileIds: [hand[9].id, hand[10].id],
          },
        ],
        canTing: false,
        canPass: true,
      };

      const decision = MahjongAI.decideAction(
        actions,
        hand,
        [],
        'EAST',
        'SOUTH',
        [],
        calledTile
      );

      expect(decision.action).toBe('CHOW'); // Advances hand from 2-Shanten to 1-Shanten!
    });

    it('should CHOW to upgrade hand flexibility and shape quality (e.g. turning dead isolated tile into flexible 4p)', () => {
      // 16-tile hand in 2-Shanten: 123m (1), 456m (2), 789m (3), 234p (4), 9p, 5s, 8s, east (4 singles)
      // Upper player discards 1p. Chow option is 123p (using 2p, 3p from hand).
      // If AI chows 1p -> Post-hand has 123m, 456m, 789m, 4p, 9p, 5s, 8s, east + open meld 123p.
      // Discarding isolated 'east' leaves 4p (high connectivity middle tile with 2,3,5,6p outs).
      // The hand quality and Acceptance score strictly improve -> AI executes CHOW!
      const handCodes = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '7m', '8m', '9m',
        '2p', '3p', '4p',
        '9p', '5s', '8s', 'east',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));
      const calledTile = createTile('1p', 'called');

      const actions: AvailableActions = {
        canHu: false,
        canKong: false,
        kongOptions: [],
        canPong: false,
        canChow: true,
        chowOptions: [
          {
            tiles: [calledTile, hand[9], hand[10]], // 1p, 2p, 3p
            discardTileIds: [hand[9].id, hand[10].id],
          },
        ],
        canTing: false,
        canPass: true,
      };

      const decision = MahjongAI.decideAction(
        actions,
        hand,
        [],
        'EAST',
        'SOUTH',
        [],
        calledTile
      );

      expect(decision.action).toBe('CHOW');
    });

    it('should PASS on Chow if eating does not improve hand score over standing hand', () => {
      // 16-tile hand in 0-Shanten Ting: 123m, 456m, 789m, 123p, 45s (two-sided tatsu waiting on 36s), 9s, 9s (eyes)
      // Upper player discards 4p. Chow option: 234p (using 2p, 3p from hand).
      // Eating 4p leaves 1p (which must be discarded) and still waits on 36s (score is identical 25,800).
      // Because score and shanten are tied, AI PASSes to preserve concealed hand (門清)!
      const handCodes = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '7m', '8m', '9m',
        '1p', '2p', '3p',
        '4s', '5s',
        '9s', '9s',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));
      const calledTile = createTile('4p', 'called4p');

      const actions: AvailableActions = {
        canHu: false,
        canKong: false,
        kongOptions: [],
        canPong: false,
        canChow: true,
        chowOptions: [
          {
            tiles: [hand[10], hand[11], calledTile], // 2p, 3p, 4p
            discardTileIds: [hand[10].id, hand[11].id],
          },
        ],
        canTing: false,
        canPass: true,
      };

      const decision = MahjongAI.decideAction(
        actions,
        hand,
        [],
        'EAST',
        'SOUTH',
        [],
        calledTile
      );

      expect(decision.action).toBe('PASS');
    });
  });

  describe('Flower Tile Discard Protection', () => {
    it('should never select a flower tile as best discard when hand contains flower tiles', () => {
      const normalTiles = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '7m', '8m', '9m',
        '1p', '2p', '3p',
        '5s', '5s', '5s',
        '9s',
      ].map((c, i) => createTile(c, `${i}`));

      const flowerTile: Tile = {
        id: 'f_spring_0',
        suit: 'FLOWERS',
        value: 1,
        name: '春',
        shortCode: 'f_spring',
        isFlower: true,
      };

      const handWithFlower = [...normalTiles, flowerTile];
      const best = MahjongAI.chooseBestDiscard(handWithFlower, [], [], [], 40);

      expect(best.isFlower).toBeFalsy();
      expect(best.id).not.toBe('f_spring_0');
    });

    it('should never select a flower tile in defense mode (chooseSafestDiscard)', () => {
      const normalTiles = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '7m', '8m', '9m',
        '1p', '2p', '3p',
        '5s', '5s', '5s',
        '9s',
      ].map((c, i) => createTile(c, `${i}`));

      const flowerTile: Tile = {
        id: 'f_summer_0',
        suit: 'FLOWERS',
        value: 2,
        name: '夏',
        shortCode: 'f_summer',
        isFlower: true,
      };

      const handWithFlower = [...normalTiles, flowerTile];
      // Remaining walls = 0 forces defense mode
      const safest = MahjongAI.chooseBestDiscard(handWithFlower, [], [], [], 0);

      expect(safest.isFlower).toBeFalsy();
      expect(safest.id).not.toBe('f_summer_0');
    });

    it('should discard dead tile (5s) to Ting on live dragon tile (red) in attack mode', () => {
      const handCodes = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '1p', '2p', '3p',
        '4p', '5p', '6p',
        '1s', '2s', '3s',
        '5s',
        'red',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      // 3 copies of 5s are visible on table (5s is dead outside, 0 outs)
      // red dragon is live outside (3 live outs)
      const visibleWithDead5s = [
        ...hand,
        createTile('5s', 'v1'),
        createTile('5s', 'v2'),
        createTile('5s', 'v3'),
      ];

      const best = MahjongAI.chooseBestDiscard(hand, [], visibleWithDead5s, [], 40);
      // In attack mode, AI discards dead 5s to Ting on live red dragon with fan
      expect(best.shortCode).toBe('5s');
    });

    it('should trigger defense mode and discard safest tile (red) when all Ting options are 0-tile dead waits', () => {
      const handCodes = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '1p', '2p', '3p',
        '4p', '5p', '6p',
        '1s', '2s', '3s',
        '5s',
        'red',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      // 3 copies of 5s and 3 copies of red dragon are visible on table (both are dead outside)
      const visibleWithAllDead = [
        ...hand,
        createTile('5s', 'v1'),
        createTile('5s', 'v2'),
        createTile('5s', 'v3'),
        createTile('red', 'v1'),
        createTile('red', 'v2'),
        createTile('red', 'v3'),
      ];

      const best = MahjongAI.chooseBestDiscard(hand, [], visibleWithAllDead, [], 0);
      // Under dead Ting defense, AI safely discards 100% dead honor (red) over dangerous middle tile (5s)
      expect(best.shortCode).toBe('red');
    });
  });

  describe('Backtracking Shanten, True Isolated Tatsu Protection & Optimal Decisions', () => {
    it('should correctly calculate Shanten for composite shapes (3456777 Screwdriver shape)', () => {
      // 16-tile hand: 123m (1), 456p (2), 789p (3), 3456777s (1 meld + 1 tatsu + 1 pair)
      // 345s (meld) + 67s (tatsu) + 77s (pair) -> 4 complete melds + 1 tatsu + 1 pair = 0-Shanten (Ting)!
      const handCodes = [
        '1m', '2m', '3m',
        '4p', '5p', '6p',
        '7p', '8p', '9p',
        '3s', '4s', '5s', '6s', '7s', '7s', '7s',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));
      const shanten = MahjongAI.calculateShanten(hand, []);
      expect(shanten).toBe(0); // 0-Shanten / Tenpai!
    });

    it('should correctly count 4-of-a-kind as 2 pairs in Eight Pairs (嚦咕嚦咕)', () => {
      // 16-tile hand with 6 regular pairs + 1 quad (4 of a kind = 2 pairs) -> total 8 pairs -> 0-Shanten!
      const handCodes = [
        '1m', '1m',
        '2m', '2m',
        '3m', '3m',
        '4p', '4p',
        '5p', '5p',
        '6s', '6s',
        '9s', '9s', '9s', '9s', // Quad (4-of-a-kind)
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));
      const shanten = MahjongAI.calculateShanten(hand, []);
      expect(shanten).toBe(0); // 8 pairs achieved -> 0-Shanten!

      const res = MahjongAI.calculateShantenWithOuts(hand, 0);
      expect(res.shanten).toBe(0);
      // 6-way wait: all 6 regular pairs are meldedOuts, while 4-of-a-kind (9s) has 0 copies left outside
      expect(res.meldedOuts).toContain('1m');
      expect(res.meldedOuts).not.toContain('9s');
      expect(res.liveWinningCount).toBeGreaterThan(0);
    });

    it('should correctly identify 6 pairs + 1 triplet + 1 single as Eight Pairs single wait Ting', () => {
      // 16-tile hand: 6 pairs (11m, 22m, 33m, 44p, 55p, 66s) + 1 triplet (999s) + 1 single (east)
      const handCodes = [
        '1m', '1m',
        '2m', '2m',
        '3m', '3m',
        '4p', '4p',
        '5p', '5p',
        '6s', '6s',
        '9s', '9s', '9s',
        'east',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));
      const res = MahjongAI.calculateShantenWithOuts(hand, 0);
      expect(res.shanten).toBe(0);
      expect(res.meldedOuts).toEqual(['east']); // Single wait on east!
    });

    it('should correctly identify 5 pairs + 2 triplets as Eight Pairs dual wait Ting', () => {
      // 16-tile hand: 5 pairs (11m, 22m, 33m, 44p, 55p) + 2 triplets (666s, 999s)
      const handCodes = [
        '1m', '1m',
        '2m', '2m',
        '3m', '3m',
        '4p', '4p',
        '5p', '5p',
        '6s', '6s', '6s',
        '9s', '9s', '9s',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));
      // Directly evaluate Eight Pairs (passing hand so visible tile counts include hand tiles):
      const eightPairsRes = MahjongAI.calculateEightPairsShanten(hand, hand);
      expect(eightPairsRes.shanten).toBe(0);
      expect(eightPairsRes.meldedOuts).toContain('6s');
      expect(eightPairsRes.meldedOuts).toContain('9s');
      expect(eightPairsRes.meldedOuts).toHaveLength(2);
      expect(eightPairsRes.liveWinningCount).toBe(2); // 1 copy of 6s and 1 copy of 9s left outside (4 - 3 = 1 each)

      // With non-sequential pairs where standard shape is not in 4-out Ting:
      const isolatedHandCodes = [
        '1m', '1m',
        '3m', '3m',
        '5m', '5m',
        '7p', '7p',
        '9p', '9p',
        '6s', '6s', '6s',
        '9s', '9s', '9s',
      ];
      const isolatedHand = isolatedHandCodes.map((c, i) => createTile(c, `${i}`));
      const res = MahjongAI.calculateShantenWithOuts(isolatedHand, 0);
      expect(res.shanten).toBe(0);
      expect(res.meldedOuts).toContain('6s');
      expect(res.meldedOuts).toContain('9s');
      expect(res.meldedOuts).toHaveLength(2);
      expect(res.liveWinningCount).toBe(2);
    });

    it('should protect 1/9 tiles in tatsus (e.g. 12m, 89s) and discard true isolated tiles (e.g. single 5p or dead honor) instead', () => {
      // Hand in 1-Shanten: 123m (1), 456m (2), 789m (3) = 9 tiles.
      // 12p (border tatsu), 89s (border tatsu), 99p (pair), 5s (isolated middle), east (isolated honor) = 8 tiles.
      // Total 17 tiles.
      // AI should discard the isolated honor 'east' first, and NEVER break 12p or 89s!
      const handCodes = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '7m', '8m', '9m',
        '1p', '2p',
        '8s', '9s',
        '9p', '9p',
        '5s',
        'east',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));
      const best = MahjongAI.chooseBestDiscard(hand, [], [], [], 40);

      // AI should discard an isolated wind (east), NOT 1p or 9s!
      expect(best.shortCode).toBe('east');
    });

    it('should prioritize discarding dead honor tiles (0 copies left outside) over live tiles', () => {
      // Hand in 2-Shanten: 123m (1), 456m (2), 789m (3) = 9 tiles.
      // 23p (tatsu), 78s (tatsu), green (single dragon, 0 copies outside), 5p (single 5p, 3 copies outside) = 7 tiles.
      // Total 16 tiles + 1 extra = 17 tiles.
      const handCodes = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '7m', '8m', '9m',
        '2p', '3p',
        '7s', '8s',
        '5p',
        'green',
        'south',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      // 3 copies of 'green' are visible on table (meaning 0 copies left outside for AI)
      const allVisible = [
        ...hand,
        createTile('green', 'v1'),
        createTile('green', 'v2'),
        createTile('green', 'v3'),
      ];

      const best = MahjongAI.chooseBestDiscard(hand, [], allVisible, [], 40);
      // AI must immediately discard dead green dragon (+80 bonus) and not keep it!
      expect(best.shortCode).toBe('green');
    });

    it('should select optimal Chow combination (preferring 234 leaving 56 over 345 leaving 26)', () => {
      // Hand has: 123m (1), 456m (2), 789m (3), 2356s (holding 23 and 56), 9p, 9p (pair)
      // Discard is 4s.
      // Option 1: [2, 3, 4]s -> leaves 56s (two-sided tatsu) -> 1-Shanten with 8 outs!
      // Option 2: [3, 4, 5]s -> leaves 26s (crippled split singles) -> 2-Shanten!
      const handCodes = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '7m', '8m', '9m',
        '2s', '3s', '5s', '6s',
        '9p', '9p', 'east',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));
      const calledTile = createTile('4s', 'called');

      const opt1 = {
        tiles: [hand[9], hand[10], calledTile], // 2s, 3s, 4s
        discardTileIds: [hand[9].id, hand[10].id],
      };
      const opt2 = {
        tiles: [hand[10], calledTile, hand[11]], // 3s, 4s, 5s
        discardTileIds: [hand[10].id, hand[11].id],
      };

      const actions: AvailableActions = {
        canHu: false,
        canKong: false,
        kongOptions: [],
        canPong: false,
        canChow: true,
        chowOptions: [opt2, opt1], // Notice: opt2 (the worse option) is first in array!
        canTing: false,
        canPass: true,
      };

      const decision = MahjongAI.decideAction(
        actions,
        hand,
        [],
        'EAST',
        'SOUTH',
        [],
        calledTile
      );

      expect(decision.action).toBe('CHOW');
      // AI must intelligently pick opt1 (234s leaving 56s), NOT blindly execute chowOptions[0]!
      expect(decision.chosenChowOption).toEqual(opt1);
    });
  });

  describe('Suit Decomposition DP & Quality-Weighted Acceptance Tests', () => {
    it('should support up to 17 tiles in a single suit for Taiwanese Pure Suit (清一色)', () => {
      // 17 Characters: 111m (meld), 234m (meld), 456m (meld), 789m (meld), 99m (eye), 23m (tatsu)
      const countsM = [0, 3, 2, 2, 2, 1, 1, 1, 1, 2];
      const plans = MahjongAI.decomposeNumberSuit(countsM);
      expect(plans.length).toBeGreaterThan(0);

      // Verify that the best plan recognizes 4 melds, 1 eye, 1 tatsu (or 5 melds)
      const bestPlan = plans.find((p) => p.hasEye && p.comp >= 4);
      expect(bestPlan).toBeDefined();

      const handCodes = [
        '1m', '1m', '1m',
        '2m', '3m', '4m',
        '4m', '5m', '6m',
        '7m', '8m', '9m',
        '9m', '9m',
        '2m', '3m',
      ]; // 16 standing tiles (Pure Suit)
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));
      const shanten = MahjongAI.calculateShanten(hand, []);
      // 16 tiles: 4 melds + 1 eye + 1 tatsu (23m) -> 0-Shanten (Ting waiting on 1m, 4m)!
      expect(shanten).toBe(0);
    });

    it('should correctly score Melded (100), Good Tatsu (50), and Bad Tatsu (20) with de-duplication', () => {
      const shantenRes: ShantenResult = {
        shanten: 1,
        score: 0,
        acceptance: 0,
        liveWinningCount: 0,
        meldedOuts: ['3m'],        // 100 pts
        goodTatsuOuts: ['3m', '6p'], // 3m is in meldedOuts -> should stay 100 pts; 6p -> 50 pts
        badTatsuOuts: ['1s', '6p'],  // 6p is in goodTatsuOuts -> should stay 50 pts; 1s -> 20 pts
      };

      // Visible tiles: 0 copies visible (each has 4 remaining)
      const score = MahjongAI.calculateTileAcceptance(shantenRes, []);
      // 3m (100 * 4 = 400) + 6p (50 * 4 = 200) + 1s (20 * 4 = 80) = 680 pts
      expect(score).toBe(680);
    });

    it('should reject self-defeating Pong when holding concealed triplet (e.g. 11123m called on 1m)', () => {
      const handCodes = [
        '1m', '1m', '1m', '2m', '3m',
        '4p', '5p', '6p',
        '7s', '8s', '9s',
        '2s', '3s', '4s',
        'east', 'east',
      ]; // 16 tiles
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));
      const calledTile = createTile('1m', 'called1m');

      const actions: AvailableActions = {
        canHu: false,
        canKong: false,
        kongOptions: [],
        canPong: true,
        canChow: false,
        chowOptions: [],
        canTing: false,
        canPass: true,
      };

      const decision = MahjongAI.decideAction(
        actions,
        hand,
        [],
        'EAST',
        'SOUTH',
        [],
        calledTile
      );

      // AI should PASS and not Pong-then-Discard 1m
      expect(decision.action).toBe('PASS');
    });

    it('should reject self-defeating Chow when holding complete sequence (e.g. 234m called on 4m)', () => {
      const handCodes = [
        '2m', '3m', '4m',
        '1p', '2p', '3p',
        '7s', '8s', '9s',
        '2s', '3s', '4s',
        '5s', '6s',
        'east', 'east',
      ]; // 16 tiles
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));
      const calledTile = createTile('4m', 'called4m');

      const actions: AvailableActions = {
        canHu: false,
        canKong: false,
        kongOptions: [],
        canPong: false,
        canChow: true,
        chowOptions: [
          {
            tiles: [hand[0], hand[1], calledTile], // 2m, 3m, 4m
            discardTileIds: [hand[0].id, hand[1].id],
          },
        ],
        canTing: false,
        canPass: true,
      };

      const decision = MahjongAI.decideAction(
        actions,
        hand,
        [],
        'EAST',
        'SOUTH',
        [],
        calledTile
      );

      // AI should PASS because eating 4m with 23m leaves 4m as the single discard (eating 4m to discard 4m)
      expect(decision.action).toBe('PASS');
    });

    it('should protect concealed Dragon triplet in pre-Ting turns and discard isolated tile instead', () => {
      // 17-tile hand in 1-Shanten: 123m (1), 456m (2), 789m (3), 23p (tatsu 1), 56s (tatsu 2), white white white (Dragon Triplet), east (single)
      const handCodes = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '7m', '8m', '9m',
        '2p', '3p',
        '5s', '6s',
        'white', 'white', 'white',
        'east',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      const best = MahjongAI.chooseBestDiscard(hand, [], [], [], 50);

      // AI must discard floating 'east', and NEVER discard 'white' to break the concealed Dragon triplet!
      expect(best.shortCode).toBe('east');
    });

    it('should discard from 0-fan guest wind triplet to enter 2-sided Ting (聽雙頭) instead of single-wait Ting', () => {
      // 17-tile hand: 123m (1), 456m (2), 789m (3), 123p (4), 45s (two-sided tatsu), north north north (3 Norths, Guest wind in EAST round / SOUTH player)
      const handCodes = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '7m', '8m', '9m',
        '1p', '2p', '3p',
        '4s', '5s',
        'north', 'north', 'north',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      const best = MahjongAI.chooseBestDiscard(
        hand,
        [],
        [],
        [],
        50,
        'EAST',
        'SOUTH'
      );

      // Discarding 1 'north' leaves 'north north' as Eye and 45s as tatsu -> Ting on 3s, 6s (8 outs)!
      // Discarding 4s leaves north north north as meld and single 5s -> Single wait (3 outs)!
      // AI must discard 'north' to get 8-out two-sided wait!
      expect(best.shortCode).toBe('north');
    });

    it('should protect concealed Guest Wind triplet in pre-Ting turns and discard isolated tile instead (28 outs)', () => {
      // 17-tile hand in 1-Shanten: 123m (1), 456m (2), 789m (3), 23p (tatsu 1), 56s (tatsu 2), north north north (3 Norths, Guest wind), east (single)
      const handCodes = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '7m', '8m', '9m',
        '2p', '3p',
        '5s', '6s',
        'north', 'north', 'north',
        'east',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      const best = MahjongAI.chooseBestDiscard(hand, [], [], [], 50, 'EAST', 'SOUTH');

      // Discarding isolated 'east' gives 4 melds + 2 tatsus (28 total outs: 14p, 47s, 23p, 56s), easily beating breaking north!
      expect(best.shortCode).toBe('east');
    });

    it('should discard from Dragon triplet to enter 2-sided Ting (聽雙頭) instead of single-wait Ting', () => {
      // 17-tile hand: 123m (1), 456m (2), 789m (3), 123p (4), 45s (two-sided tatsu), white white white (3 Whites, Dragon)
      const handCodes = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '7m', '8m', '9m',
        '1p', '2p', '3p',
        '4s', '5s',
        'white', 'white', 'white',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      const best = MahjongAI.chooseBestDiscard(
        hand,
        [],
        [],
        [],
        50,
        'EAST',
        'SOUTH'
      );

      // Discarding 1 'white' leaves 'white white' as Eye and 45s as tatsu -> Ting on 3s, 6s (8 outs)!
      // Discarding 4s leaves white white white as meld and single 5s -> Single wait (3 outs)!
      // AI must discard 'white' to get 8-out two-sided wait!
      expect(best.shortCode).toBe('white');
    });

    it('should calculate exact 5-way wait score on 2345666s shape', () => {
      // 16-tile hand in 0-Shanten 5-way wait (147s + 25s): 123m, 456m, 789m, 2345666s
      const handCodes = [
        '1m', '2m', '3m',
        '4m', '5m', '6m',
        '7m', '8m', '9m',
        '2s', '3s', '4s', '5s', '6s', '6s', '6s',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      const result = MahjongAI.calculateShantenWithOuts(hand, 0, []);
      expect(result.shanten).toBe(0);
      expect(result.score).toBe(26700);
      expect(result.acceptance).toBe(1700);
      expect(result.liveWinningCount).toBe(17);
      expect(result.meldedOuts.sort()).toEqual(['1s', '2s', '4s', '5s', '7s'].sort());
    });

    it('should calculate exact 9-way wait score on Nine Gates (1112345678999m + red red red)', () => {
      // 16-tile hand in 0-Shanten 9-way wait (1m~9m): 1112345678999m, red red red
      const handCodes = [
        '1m', '1m', '1m',
        '2m', '3m', '4m', '5m', '6m', '7m', '8m',
        '9m', '9m', '9m',
        'red', 'red', 'red',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));

      const result = MahjongAI.calculateShantenWithOuts(hand, 0, []);
      expect(result.shanten).toBe(0);
      expect(result.score).toBe(27300);
      expect(result.acceptance).toBe(2300);
      expect(result.liveWinningCount).toBe(23);
      expect(result.meldedOuts.sort()).toEqual(['1m', '2m', '3m', '4m', '5m', '6m', '7m', '8m', '9m'].sort());
    });
  });

  describe('Defense Mode Meld & Self-Kong Suppression', () => {
    it('should PASS on Chow/Pong/Melded Kong in decideAction when in defense mode (e.g. 1-Shanten with <= 4 wall tiles)', () => {
      // 1-Shanten 16-tile hand: 111s 222s 333s + 55m + 77p + 23p + 9p
      // Normally AI would PONG 5m (drops 1-Shanten -> 0-Shanten), but with 4 wall tiles left (M = 1 <= S = 1) -> Defend!
      const handCodes = [
        '1s', '1s', '1s',
        '2s', '2s', '2s',
        '3s', '3s', '3s',
        '5m', '5m',
        '7p', '7p',
        '2p', '3p',
        '9p',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `${i}`));
      const called5m = createTile('5m', 'called');

      const actions: AvailableActions = {
        canHu: false,
        canKong: false,
        kongOptions: [],
        canPong: true,
        canChow: false,
        chowOptions: [],
        canTing: false,
        canPass: true,
      };

      // Early game (72 tiles left): AI Pongs 5m
      const earlyDecision = MahjongAI.decideAction(actions, hand, [], 'EAST', 'SOUTH', [], called5m, 72);
      expect(earlyDecision.action).toBe('PONG');

      // Last round (4 tiles left -> M=1 <= S=1 -> defense mode): AI must PASS
      const defenseDecision = MahjongAI.decideAction(actions, hand, [], 'EAST', 'SOUTH', [], called5m, 4);
      expect(defenseDecision.action).toBe('PASS');

      // Even in defense mode, if canHu is true, AI must still HU
      const huDecision = MahjongAI.decideAction(
        { ...actions, canHu: true },
        hand,
        [],
        'EAST',
        'SOUTH',
        [],
        called5m,
        4
      );
      expect(huDecision.action).toBe('HU');
    });

    it('should reject Concealed/Added Kong in decideSelfKong when in defense mode, but allow when in live Ting', () => {
      // 1-Shanten 17-tile hand with 4x 1s (Concealed Kong option)
      const oneShantenCodes = [
        '1s', '1s', '1s', '1s',
        '2s', '2s', '2s',
        '3s', '3s', '3s',
        '5m', '5m',
        '7p', '7p',
        '2p', '3p',
        '9p',
      ];
      const oneShantenHand = oneShantenCodes.map((c, i) => createTile(c, `${i}`));
      const kongOpt: KongOption = {
        type: 'CONCEALED_KONG',
        tileCode: '1s',
        handTileIds: oneShantenHand.slice(0, 4).map((t) => t.id),
      };

      // Early game: Kong allowed
      expect(MahjongAI.decideSelfKong([kongOpt], oneShantenHand, [], [], 72)).not.toBeNull();
      // Defense mode (4 tiles left, 1-Shanten): Kong rejected
      expect(MahjongAI.decideSelfKong([kongOpt], oneShantenHand, [], [], 4)).toBeNull();

      // Live Ting 17-tile hand (0-Shanten waiting 1p/4p) with 4x 1s: Kong still allowed even with 4 tiles left
      const tingCodes = [
        '1s', '1s', '1s', '1s',
        '2s', '2s', '2s',
        '3s', '3s', '3s',
        '5m', '5m', '5m',
        '7p', '7p',
        '2p', '3p',
      ];
      const tingHand = tingCodes.map((c, i) => createTile(c, `t${i}`));
      const tingKongOpt: KongOption = {
        type: 'CONCEALED_KONG',
        tileCode: '1s',
        handTileIds: tingHand.slice(0, 4).map((t) => t.id),
      };
      expect(MahjongAI.decideSelfKong([tingKongOpt], tingHand, [], [], 4)).not.toBeNull();
    });

    it('should always defend on sea-bottom final discard (remainingWallTiles === 0) even when in live Ting', () => {
      expect(MahjongAI.shouldDefend(0, 0, false)).toBe(true);

      // 17-tile live Ting hand: 111s 222s 333s 444s 77p 23p + 9m (discarding 9m keeps live Ting on 1p/4p)
      // Upper opponent just discarded 1s -> 1s is 0-danger Genbutsu, while 9m is unseen
      const handCodes = [
        '1s', '1s', '1s',
        '2s', '2s', '2s',
        '3s', '3s', '3s',
        '4s', '4s', '4s',
        '7p', '7p',
        '2p', '3p',
        '9m',
      ];
      const hand = handCodes.map((c, i) => createTile(c, `sb${i}`));
      const upperOpponent = {
        seat: 3 as const,
        name: '上家',
        isHuman: false,
        wind: 'NORTH' as const,
        isDealer: false,
        chips: 10000,
        hand: [],
        drawnTile: null,
        melds: [],
        flowers: [],
        discards: [createTile('1s', 'opp_last')],
        isTing: false,
        tingInfo: null,
        isAutoPlay: false,
        isPassLockout: false,
        passPongCodesInTurn: new Set<string>(),
      };

      // With 0 wall tiles left, AI folds Ting and discards 0-danger Genbutsu (1s) instead of unseen 9m
      const discard = MahjongAI.chooseBestDiscard(hand, [], [...hand, ...upperOpponent.discards], [upperOpponent], 0);
      expect(discard.shortCode).toBe('1s');
    });

    it('should fold live Ting in last 2 rounds (<= 8 wall tiles) when keeping Ting requires discarding a high-danger unseen tile (>= 55), but keep Ting for safe tiles', () => {
      // Simulate late-game opponent rivers (40 total discards) where 1s was just discarded (0-danger Genbutsu)
      // and 5m / 1m were never discarded
      const makeOpponent = (seat: 1 | 2 | 3, discardCodes: string[]) => ({
        seat,
        name: `AI${seat}`,
        isHuman: false,
        wind: 'EAST' as const,
        isDealer: false,
        chips: 10000,
        hand: [],
        drawnTile: null,
        melds: [],
        flowers: [],
        discards: discardCodes.map((c, i) => createTile(c, `op${seat}_${i}`)),
        isTing: false,
        tingInfo: null,
        isAutoPlay: false,
        isPassLockout: false,
        passPongCodesInTurn: new Set<string>(),
      });

      const fillerDiscards = [
        '9s', '8s', '9p', '8p', '9m', '7p', 'east', 'south', 'west', 'north', 'green', 'white', '7s',
      ];
      const opponents = [
        makeOpponent(1, fillerDiscards),
        makeOpponent(2, fillerDiscards),
        makeOpponent(3, [...fillerDiscards, '1s']), // upper player just discarded 1s -> 0-danger Genbutsu
      ];
      const tableDiscards = opponents.flatMap((o) => o.discards);

      // Case 1: Keeping Ting requires discarding unseen middle tile 5m (danger ~62 >= 55) -> Fold to 1s!
      const dangerousHandCodes = [
        '1s', '1s', '1s',
        '2s', '2s', '2s',
        '3s', '3s', '3s',
        '4s', '4s', '4s',
        '7p', '7p',
        '2p', '3p',
        '5m',
      ];
      const dangerousHand = dangerousHandCodes.map((c, i) => createTile(c, `dh${i}`));
      const foldedDiscard = MahjongAI.chooseBestDiscard(
        dangerousHand,
        [],
        [...dangerousHand, ...tableDiscards],
        opponents,
        8
      );
      expect(foldedDiscard.shortCode).toBe('1s');

      // Case 2: Keeping Ting only requires discarding unseen terminal 1m (danger ~36 < 55) -> Keep Ting and discard 1m!
      const safeTingHandCodes = [
        '1s', '1s', '1s',
        '2s', '2s', '2s',
        '3s', '3s', '3s',
        '4s', '4s', '4s',
        '7p', '7p',
        '2p', '3p',
        '1m',
      ];
      const safeTingHand = safeTingHandCodes.map((c, i) => createTile(c, `sh${i}`));
      const keptTingDiscard = MahjongAI.chooseBestDiscard(
        safeTingHand,
        [],
        [...safeTingHand, ...tableDiscards],
        opponents,
        8
      );
      expect(keptTingDiscard.shortCode).toBe('1m');
    });
  });
});







