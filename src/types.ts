/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CardType = '광' | '열끗' | '띠' | '피';

export type CardSubType = 
  | '홍단' 
  | '청단' 
  | '초단' 
  | '고도리' 
  | '비광' 
  | '쌍피' 
  | '일반';

export interface Card {
  id: number;
  month: number;
  type: CardType;
  subType: CardSubType;
  name: string;
  symbol: string; // Emoji or simple icon identifier
}

export interface Player {
  id: 'user' | 'ai';
  name: string;
  hand: Card[];
  captured: Card[];
  score: number;
  goCount: number;
  lastGoScore: number; // Score at which the player last chose "Go"
}

export interface GameState {
  deck: Card[];
  board: Card[];
  user: Player;
  ai: Player;
  turn: 'user' | 'ai';
  status: 'playing' | 'choosing_board_match' | 'choosing_gostop' | 'ended';
  message: string;
  subMessage?: string;
  // Temporary state for card-matching step resolution
  pendingMatch?: {
    player: 'user' | 'ai';
    handCard: Card;
    boardMatches: Card[];
    deckCard?: Card;
    deckMatches?: Card[];
    step: 'hand_match' | 'deck_match';
  };
  winner?: 'user' | 'ai' | 'draw';
}
