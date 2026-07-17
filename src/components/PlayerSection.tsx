/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Player, Card } from '../types';
import { CardUI } from './CardUI';
import { ScoreBreakdown } from '../utils/gameLogic';
import { Trophy, HelpCircle, Layers, Award, Sparkles } from 'lucide-react';

interface PlayerSectionProps {
  player: Player;
  isAI: boolean;
  isCurrentTurn: boolean;
  scoreBreakdown: ScoreBreakdown;
  selectedCardId?: number | null;
  onSelectCard?: (card: Card) => void;
}

export const PlayerSection: React.FC<PlayerSectionProps> = ({
  player,
  isAI,
  isCurrentTurn,
  scoreBreakdown,
  selectedCardId = null,
  onSelectCard,
}) => {
  // Categorize captured cards
  const capturedGwangs = player.captured.filter(c => c.type === '광');
  const capturedYuls = player.captured.filter(c => c.type === '열끗');
  const capturedTtis = player.captured.filter(c => c.type === '띠');
  const capturedPis = player.captured.filter(c => c.type === '피');

  return (
    <div
      className={`
        w-full p-4 sm:p-5 rounded-2xl border transition-all duration-300
        ${isCurrentTurn 
          ? 'bg-[#faf7f0] border-amber-600 shadow-md ring-1 ring-amber-500/20' 
          : 'bg-white border-neutral-200 opacity-90'
        }
      `}
    >
      {/* Header: Name, Score, Go count */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-neutral-100">
        <div className="flex items-center gap-2">
          {/* Active Turn indicator bullet */}
          <div className="relative flex h-3 w-3">
            {isCurrentTurn && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-500 opacity-75"></span>
            )}
            <span className={`relative inline-flex rounded-full h-3 w-3 ${isCurrentTurn ? 'bg-amber-600' : 'bg-neutral-300'}`}></span>
          </div>
          
          <h2 className="text-base sm:text-lg font-bold text-neutral-800 flex items-center gap-1.5">
            {isAI ? '🖥️ 컴퓨터 AI' : '👤 나 (사용자)'}
            {player.goCount > 0 && (
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-black bg-red-50 text-red-600 border border-red-200">
                <Sparkles className="w-3 h-3 animate-spin" /> {player.goCount} 고!
              </span>
            )}
          </h2>
        </div>

        {/* Score and Counters */}
        <div className="flex items-center gap-3">
          <div className="text-xs text-neutral-500 font-medium">
            획득 패: <span className="font-bold text-neutral-700">{player.captured.length}장</span>
          </div>
          
          <div className="flex items-center gap-1 bg-[#1a1a1a] text-[#f7f5f0] px-3.5 py-1.5 rounded-xl border border-neutral-800 shadow-inner">
            <span className="text-[10px] sm:text-xs text-neutral-400 font-serif font-semibold tracking-wider">점수</span>
            <span className="text-base sm:text-lg font-mono font-black text-amber-400 leading-none">
              {player.score}
            </span>
            <span className="text-xs text-amber-400/90 leading-none">점</span>
          </div>
        </div>
      </div>

      {/* Hand Row */}
      <div className="mb-5">
        <h3 className="text-xs font-semibold text-neutral-500 mb-2.5 tracking-wide flex items-center gap-1">
          {isAI ? '🎴 상대방 손패' : '🎴 내 손패'} 
          <span className="font-mono text-neutral-400 font-normal">({player.hand.length}장)</span>
        </h3>
        
        {player.hand.length === 0 ? (
          <div className="h-24 flex items-center justify-center border border-dashed border-neutral-200 rounded-xl bg-neutral-50 text-neutral-400 text-xs">
            손패가 없습니다
          </div>
        ) : (
          <div className="flex flex-wrap gap-2 py-1 overflow-x-auto select-none">
            {player.hand.map((card, idx) => {
              if (isAI) {
                // Obfuscated / Face-down for AI
                return (
                  <CardUI
                    key={`ai-hand-${card.id}`}
                    card={card}
                    isFaceDown={true}
                    size="md"
                  />
                );
              } else {
                // Render user card
                return (
                  <CardUI
                    key={`user-hand-${card.id}`}
                    card={card}
                    isFaceDown={false}
                    isSelected={selectedCardId === card.id}
                    onClick={() => onSelectCard && onSelectCard(card)}
                    disabled={!isCurrentTurn}
                    size="md"
                  />
                );
              }
            })}
          </div>
        )}
      </div>

      {/* Captured Dashboard (Bins: Gwang, Yul, Tti, Pi) */}
      <div className="bg-[#fcfbf9] border border-neutral-100 rounded-xl p-3 sm:p-4">
        <h3 className="text-[11px] font-bold text-neutral-400 uppercase tracking-widest mb-3 flex items-center gap-1">
          <Layers className="w-3.5 h-3.5 text-neutral-400" /> 획득한 패 현황
        </h3>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* 광 (Gwang) Column */}
          <div className="bg-white border border-neutral-200/50 rounded-lg p-2.5 flex flex-col justify-between min-h-[90px] shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-red-600 flex items-center gap-1">
                <Award className="w-3 h-3" /> 광 (Bright)
              </span>
              <span className="text-[11px] font-mono font-bold text-neutral-600 bg-red-50 px-1.5 py-0.5 rounded">
                {scoreBreakdown.gwangCount}장 ({scoreBreakdown.gwang}점)
              </span>
            </div>
            {capturedGwangs.length === 0 ? (
              <span className="text-[10px] text-neutral-400 italic">없음</span>
            ) : (
              <div className="flex flex-wrap gap-1">
                {capturedGwangs.map(c => (
                  <div key={c.id} className="text-lg" title={c.name}>
                    {c.symbol}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 열끗 (Yul) Column */}
          <div className="bg-white border border-neutral-200/50 rounded-lg p-2.5 flex flex-col justify-between min-h-[90px] shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-amber-600 flex items-center gap-1">
                <Trophy className="w-3 h-3" /> 열끗 (Animal)
              </span>
              <span className="text-[11px] font-mono font-bold text-neutral-600 bg-amber-50 px-1.5 py-0.5 rounded">
                {scoreBreakdown.yulCount}장 ({scoreBreakdown.yul}점)
              </span>
            </div>
            {capturedYuls.length === 0 ? (
              <span className="text-[10px] text-neutral-400 italic">없음</span>
            ) : (
              <div className="flex flex-col gap-1.5">
                <div className="flex flex-wrap gap-1">
                  {capturedYuls.map(c => (
                    <div key={c.id} className="text-lg" title={c.name}>
                      {c.symbol}
                    </div>
                  ))}
                </div>
                {scoreBreakdown.godori && (
                  <span className="text-[8px] sm:text-[9px] font-black text-amber-600 bg-amber-50 px-1 rounded-sm w-max">
                    🕊️ 고도리 완성 (+5)
                  </span>
                )}
              </div>
            )}
          </div>

          {/* 띠 (Tti) Column */}
          <div className="bg-white border border-neutral-200/50 rounded-lg p-2.5 flex flex-col justify-between min-h-[90px] shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-blue-600 flex items-center gap-1">
                <HelpCircle className="w-3 h-3" /> 띠 (Ribbon)
              </span>
              <span className="text-[11px] font-mono font-bold text-neutral-600 bg-blue-50 px-1.5 py-0.5 rounded">
                {scoreBreakdown.ttiCount}장 ({scoreBreakdown.tti}점)
              </span>
            </div>
            {capturedTtis.length === 0 ? (
              <span className="text-[10px] text-neutral-400 italic">없음</span>
            ) : (
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap gap-1">
                  {capturedTtis.map(c => (
                    <div key={c.id} className="text-lg" title={c.name}>
                      {c.symbol}
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-0.5 mt-1">
                  {scoreBreakdown.hongdan && (
                    <span className="text-[8px] font-bold text-red-600 bg-red-50 px-1 rounded-xs">🏮 홍단 (+3)</span>
                  )}
                  {scoreBreakdown.cheongdan && (
                    <span className="text-[8px] font-bold text-blue-600 bg-blue-50 px-1 rounded-xs">🔷 청단 (+3)</span>
                  )}
                  {scoreBreakdown.chodan && (
                    <span className="text-[8px] font-bold text-orange-600 bg-orange-50 px-1 rounded-xs">🎗️ 초단 (+3)</span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 피 (Pi) Column */}
          <div className="bg-white border border-neutral-200/50 rounded-lg p-2.5 flex flex-col justify-between min-h-[90px] shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-neutral-600 flex items-center gap-1">
                <Layers className="w-3 h-3" /> 피 (Junk)
              </span>
              <span className="text-[11px] font-mono font-bold text-neutral-600 bg-neutral-50 px-1.5 py-0.5 rounded">
                환산 {scoreBreakdown.piValue}장 ({scoreBreakdown.pi}점)
              </span>
            </div>
            {capturedPis.length === 0 ? (
              <span className="text-[10px] text-neutral-400 italic">없음</span>
            ) : (
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap gap-1">
                  {capturedPis.map(c => (
                    <div key={c.id} className="relative text-lg" title={c.name}>
                      {c.symbol}
                      {c.subType === '쌍피' && (
                        <span className="absolute -top-1 -right-1 text-[8px] font-bold bg-indigo-600 text-white rounded-full px-0.5 leading-none shadow-xs">
                          2
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                {scoreBreakdown.piValue >= 10 && (
                  <span className="text-[8px] font-bold text-neutral-600 bg-neutral-100 px-1 py-0.2 rounded-xs w-max">
                    피 점수 획득 개시!
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
