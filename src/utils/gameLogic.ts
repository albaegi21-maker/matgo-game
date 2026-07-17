/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Card, Player, CardType } from '../types';

// The 48 Hwatu cards database
export const ALL_CARDS: Card[] = [
  // 1월 (송학)
  { id: 1, month: 1, type: '광', subType: '일반', name: '1월 송학 광', symbol: '☀️' },
  { id: 2, month: 1, type: '띠', subType: '홍단', name: '1월 송학 홍단', symbol: '🏮' },
  { id: 3, month: 1, type: '피', subType: '일반', name: '1월 송학 피 1', symbol: '🌿' },
  { id: 4, month: 1, type: '피', subType: '일반', name: '1월 송학 피 2', symbol: '🌿' },

  // 2월 (매화)
  { id: 5, month: 2, type: '열끗', subType: '고도리', name: '2월 매화 고도리', symbol: '🐦' },
  { id: 6, month: 2, type: '띠', subType: '홍단', name: '2월 매화 홍단', symbol: '🏮' },
  { id: 7, month: 2, type: '피', subType: '일반', name: '2월 매화 피 1', symbol: '🌸' },
  { id: 8, month: 2, type: '피', subType: '일반', name: '2월 매화 피 2', symbol: '🌸' },

  // 3월 (벚꽃)
  { id: 9, month: 3, type: '광', subType: '일반', name: '3월 벚꽃 광', symbol: '🌸' },
  { id: 10, month: 3, type: '띠', subType: '홍단', name: '3월 벚꽃 홍단', symbol: '🏮' },
  { id: 11, month: 3, type: '피', subType: '일반', name: '3월 벚꽃 피 1', symbol: '🌸' },
  { id: 12, month: 3, type: '피', subType: '일반', name: '3월 벚꽃 피 2', symbol: '🌸' },

  // 4월 (흑싸리)
  { id: 13, month: 4, type: '열끗', subType: '고도리', name: '4월 흑싸리 고도리', symbol: '🐦' },
  { id: 14, month: 4, type: '띠', subType: '초단', name: '4월 흑싸리 초단', symbol: '🎗️' },
  { id: 15, month: 4, type: '피', subType: '일반', name: '4월 흑싸리 피 1', symbol: '🍂' },
  { id: 16, month: 4, type: '피', subType: '일반', name: '4월 흑싸리 피 2', symbol: '🍂' },

  // 5월 (난초)
  { id: 17, month: 5, type: '열끗', subType: '일반', name: '5월 난초 열끗', symbol: '🌉' },
  { id: 18, month: 5, type: '띠', subType: '초단', name: '5월 난초 초단', symbol: '🎗️' },
  { id: 19, month: 5, type: '피', subType: '일반', name: '5월 난초 피 1', symbol: '🌱' },
  { id: 20, month: 5, type: '피', subType: '일반', name: '5월 난초 피 2', symbol: '🌱' },

  // 6월 (모란)
  { id: 21, month: 6, type: '열끗', subType: '일반', name: '6월 모란 열끗', symbol: '🦋' },
  { id: 22, month: 6, type: '띠', subType: '청단', name: '6월 모란 청단', symbol: '🔷' },
  { id: 23, month: 6, type: '피', subType: '일반', name: '6월 모란 피 1', symbol: '🌺' },
  { id: 24, month: 6, type: '피', subType: '일반', name: '6월 모란 피 2', symbol: '🌺' },

  // 7월 (홍싸리)
  { id: 25, month: 7, type: '열끗', subType: '일반', name: '7월 홍싸리 열끗', symbol: '🐗' },
  { id: 26, month: 7, type: '띠', subType: '청단', name: '7월 홍싸리 청단', symbol: '🔷' },
  { id: 27, month: 7, type: '피', subType: '일반', name: '7월 홍싸리 피 1', symbol: '🌿' },
  { id: 28, month: 7, type: '피', subType: '일반', name: '7월 홍싸리 피 2', symbol: '🌿' },

  // 8월 (공산)
  { id: 29, month: 8, type: '광', subType: '일반', name: '8월 공산 광', symbol: '🌕' },
  { id: 30, month: 8, type: '열끗', subType: '고도리', name: '8월 공산 고도리', symbol: '🐦' },
  { id: 31, month: 8, type: '피', subType: '일반', name: '8월 공산 피 1', symbol: '⛰️' },
  { id: 32, month: 8, type: '피', subType: '일반', name: '8월 공산 피 2', symbol: '⛰️' },

  // 9월 (국화)
  { id: 33, month: 9, type: '열끗', subType: '일반', name: '9월 국화 열끗', symbol: '🍶' },
  { id: 34, month: 9, type: '띠', subType: '청단', name: '9월 국화 청단', symbol: '🔷' },
  { id: 35, month: 9, type: '피', subType: '일반', name: '9월 국화 피 1', symbol: '🌼' },
  { id: 36, month: 9, type: '피', subType: '일반', name: '9월 국화 피 2', symbol: '🌼' },

  // 10월 (단풍)
  { id: 37, month: 10, type: '열끗', subType: '일반', name: '10월 단풍 열끗', symbol: '🦌' },
  { id: 38, month: 10, type: '띠', subType: '초단', name: '10월 단풍 초단', symbol: '🎗️' },
  { id: 39, month: 10, type: '피', subType: '일반', name: '10월 단풍 피 1', symbol: '🍁' },
  { id: 40, month: 10, type: '피', subType: '일반', name: '10월 단풍 피 2', symbol: '🍁' },

  // 11월 (오동)
  { id: 41, month: 11, type: '광', subType: '일반', name: '11월 오동 광', symbol: '👑' },
  { id: 42, month: 11, type: '피', subType: '쌍피', name: '11월 오동 쌍피', symbol: '🔥' },
  { id: 43, month: 11, type: '피', subType: '일반', name: '11월 오동 피 1', symbol: '🍃' },
  { id: 44, month: 11, type: '피', subType: '일반', name: '11월 오동 피 2', symbol: '🍃' },

  // 12월 (비)
  { id: 45, month: 12, type: '광', subType: '비광', name: '12월 비 광', symbol: '☔' },
  { id: 46, month: 12, type: '열끗', subType: '일반', name: '12월 비 열끗', symbol: '燕' },
  { id: 47, month: 12, type: '띠', subType: '일반', name: '12월 비 띠', symbol: '🎗️' },
  { id: 48, month: 12, type: '피', subType: '쌍피', name: '12월 비 쌍피', symbol: '🌀' }
];

// Shuffle helper
export function shuffleCards(cards: Card[]): Card[] {
  const arr = [...cards];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface ScoreBreakdown {
  gwang: number;
  yul: number;
  tti: number;
  pi: number;
  godori: boolean;
  hongdan: boolean;
  cheongdan: boolean;
  chodan: boolean;
  piValue: number;
  gwangCount: number;
  yulCount: number;
  ttiCount: number;
}

/**
 * Calculates scores according to South Korean Matgo rules
 */
export function calculateScore(captured: Card[]): { total: number; breakdown: ScoreBreakdown } {
  let gwangScore = 0;
  let yulScore = 0;
  let ttiScore = 0;
  let piScore = 0;

  // Filter captured cards
  const gwangs = captured.filter(c => c.type === '광');
  const yuls = captured.filter(c => c.type === '열끗');
  const ttis = captured.filter(c => c.type === '띠');
  const pis = captured.filter(c => c.type === '피');

  // 1. 광 (Gwang) Score
  const gwangCount = gwangs.length;
  const hasBiGwang = gwangs.some(c => c.subType === '비광');

  if (gwangCount === 5) {
    gwangScore = 15;
  } else if (gwangCount === 4) {
    gwangScore = 4;
  } else if (gwangCount === 3) {
    gwangScore = hasBiGwang ? 2 : 3;
  }

  // 2. 열끗 (Yul) Score
  const yulCount = yuls.length;
  if (yulCount >= 5) {
    yulScore = 1 + (yulCount - 5);
  }

  // Check Godori
  const godoriIds = [5, 13, 30]; // 2월, 4월, 8월 고도리 cards
  const godoriCount = yuls.filter(c => godoriIds.includes(c.id)).length;
  const hasGodori = godoriCount === 3;
  if (hasGodori) {
    yulScore += 5;
  }

  // 3. 띠 (Tti) Score
  const ttiCount = ttis.length;
  if (ttiCount >= 5) {
    ttiScore = 1 + (ttiCount - 5);
  }

  // Check Tti Special Sets
  // Hongdan: 1월, 2월, 3월
  const hasHongdan = ttis.filter(c => c.subType === '홍단').length === 3;
  if (hasHongdan) ttiScore += 3;

  // Cheongdan: 6월, 7월, 9월
  const hasCheongdan = ttis.filter(c => c.subType === '청단').length === 3;
  if (hasCheongdan) ttiScore += 3;

  // Chodan: 4월, 5월, 10월
  const hasChodan = ttis.filter(c => c.subType === '초단').length === 3;
  if (hasChodan) ttiScore += 3;

  // 4. 피 (Pi) Score
  // Regular Pi count is 1, Ssangpi is 2
  let piValue = 0;
  pis.forEach(c => {
    piValue += c.subType === '쌍피' ? 2 : 1;
  });

  if (piValue >= 10) {
    piScore = 1 + (piValue - 10);
  }

  const total = gwangScore + yulScore + ttiScore + piScore;

  return {
    total,
    breakdown: {
      gwang: gwangScore,
      yul: yulScore,
      tti: ttiScore,
      pi: piScore,
      godori: hasGodori,
      hongdan: hasHongdan,
      cheongdan: hasCheongdan,
      chodan: hasChodan,
      piValue,
      gwangCount,
      yulCount,
      ttiCount,
    }
  };
}

/**
 * AI rules: Prioritize matching cards.
 * Returns the index of the card to play in AI's hand.
 */
export function getAICardToPlay(hand: Card[], board: Card[]): number {
  if (hand.length === 0) return 0;

  // 1. Find cards in hand that have matching month on board
  const matchableIndices: number[] = [];
  const capturePriorities: { index: number; bestCategory: number }[] = [];

  hand.forEach((card, idx) => {
    const matches = board.filter(b => b.month === card.month);
    if (matches.length > 0) {
      matchableIndices.push(idx);

      // Determine highest value card on the board or hand to capture
      // Priorities: Gwang (4) > Yul (3) > Tti (2) > Pi (1)
      let bestCategory = 1;
      const allCardsInvolved = [card, ...matches];
      allCardsInvolved.forEach(c => {
        let val = 1;
        if (c.type === '광') val = 4;
        else if (c.type === '열끗') val = 3;
        else if (c.type === '띠') val = 2;

        if (val > bestCategory) {
          bestCategory = val;
        }
      });

      capturePriorities.push({ index: idx, bestCategory });
    }
  });

  // If matchable cards exist, play the one with the highest target priority
  if (capturePriorities.length > 0) {
    // Sort descending by bestCategory priority
    capturePriorities.sort((a, b) => b.bestCategory - a.bestCategory);
    return capturePriorities[0].index;
  }

  // 6. If no matchable cards, play a random/least valuable card
  // Prefer keeping high-value cards, so discard Pi, then Tti, then Yul, then Gwang
  const typeDiscards: Record<CardType, number> = {
    '피': 1,
    '띠': 2,
    '열끗': 3,
    '광': 4
  };

  let worstIndex = 0;
  let worstVal = 99;

  hand.forEach((card, idx) => {
    const val = typeDiscards[card.type] || 1;
    if (val < worstVal) {
      worstVal = val;
      worstIndex = idx;
    }
  });

  return worstIndex;
}

/**
 * AI decides whether to Go or Stop
 * - 7 or 8 points -> 50% Go, 50% Stop
 * - 9+ points -> Stop (100%)
 * - Remaining hand cards <= 4 -> Stop (100%)
 */
export function decideAIGoStop(aiScore: number, remainingCardsCount: number): 'go' | 'stop' {
  if (remainingCardsCount <= 4) {
    return 'stop';
  }
  if (aiScore >= 9) {
    return 'stop';
  }
  if (aiScore >= 7) {
    return Math.random() < 0.5 ? 'go' : 'stop';
  }
  return 'stop';
}

/**
 * Calculates the final score considering the Go count according to South Korean Matgo rules.
 * - 1 Go: +1 point
 * - 2 Go: +2 points
 * - 3 Go: (rawScore + 2) * 2 (double the score)
 * - 4 Go: (rawScore + 2) * 4 (quadruple the score)
 * - 5 Go: (rawScore + 2) * 8 (octuple the score)
 * - And so on...
 */
export function getFinalScore(rawScore: number, goCount: number): number {
  if (goCount === 0) return rawScore;
  if (goCount === 1) return rawScore + 1;
  if (goCount === 2) return rawScore + 2;
  return (rawScore + 2) * Math.pow(2, goCount - 2);
}
