/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Card } from '../types';
import { CardUI } from './CardUI';
import { Layers, HelpCircle, ArrowRightLeft } from 'lucide-react';

interface BoardSectionProps {
  boardCards: Card[];
  deckCount: number;
  currentTurn: 'user' | 'ai';
  message: string;
  subMessage?: string;
  selectedMonth?: number | null;
  historyLogs: string[];
  revealedDeckCard?: Card | null;
}

export const BoardSection: React.FC<BoardSectionProps> = ({
  boardCards,
  deckCount,
  currentTurn,
  message,
  subMessage,
  selectedMonth = null,
  historyLogs,
  revealedDeckCard = null,
}) => {
  return (
    <div className="w-full bg-[#1a1c1e] border-4 border-[#c84b31]/40 rounded-2xl p-4 sm:p-5 text-neutral-100 shadow-xl relative overflow-hidden my-4">
      {/* Background traditional lattice pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none"></div>

      {/* Grid: Left/Center Board Cards, Right Deck Column */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 relative z-10">
        
        {/* 1. Board Cards Panel (8-10 cols) */}
        <div className="md:col-span-9 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 pb-1 border-b border-neutral-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                <ArrowRightLeft className="w-3.5 h-3.5 text-neutral-500" /> 바닥에 놓인 패
                <span className="font-mono text-[11px] font-normal text-neutral-500 bg-neutral-900 px-1.5 py-0.2 rounded-sm">
                  {boardCards.length}장
                </span>
              </h3>
              
              {selectedMonth && (
                <span className="text-[10px] text-amber-400 font-bold bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded-full animate-pulse">
                  {selectedMonth}월 매칭 가능 패 하이라이트 중
                </span>
              )}
            </div>

            {boardCards.length === 0 ? (
              <div className="h-32 sm:h-40 flex items-center justify-center border border-dashed border-neutral-800 rounded-xl bg-neutral-900/40 text-neutral-500 text-xs">
                바닥이 비었습니다.
              </div>
            ) : (
              <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-3 py-1">
                {boardCards.map((card) => {
                  const isMatching = selectedMonth === card.month;
                  return (
                    <div
                      key={`board-${card.id}`}
                      className={`
                        transition-all duration-300 rounded-md
                        ${isMatching 
                          ? 'ring-4 ring-amber-400 ring-offset-2 ring-offset-[#1a1c1e] scale-105 z-10 shadow-lg shadow-amber-500/30' 
                          : ''
                        }
                      `}
                    >
                      <CardUI
                        card={card}
                        isFaceDown={false}
                        disabled={true}
                        size="md"
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Action Status Bar */}
          <div className="mt-4 p-3 rounded-xl bg-neutral-900/80 border border-neutral-800 flex flex-col sm:flex-row items-center sm:justify-between gap-3 shadow-inner">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              {/* Animated state bubble */}
              <div className="relative flex h-3.5 w-3.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-red-600"></span>
              </div>
              <div className="text-left">
                <div className="text-sm font-extrabold text-neutral-100 font-serif tracking-wide">
                  {message}
                </div>
                {subMessage && (
                  <div className="text-xs text-neutral-400 mt-0.5 font-sans">
                    {subMessage}
                  </div>
                )}
              </div>
            </div>
            
            <div className="text-xs bg-[#c84b31] text-white font-black px-3 py-1 rounded-md uppercase tracking-wider shrink-0">
              {currentTurn === 'user' ? '내 차례 (Player)' : '컴퓨터 차례 (AI)'}
            </div>
          </div>
        </div>

        {/* 2. Deck & Game Logs Panel (3 cols) */}
        <div className="md:col-span-3 flex flex-col gap-4">
          
          {/* Deck pile representation */}
          <div className="bg-neutral-900/60 border border-neutral-800 p-3.5 rounded-xl flex flex-col items-center justify-center min-h-[140px] text-center relative overflow-hidden">
            <h4 className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-3 flex items-center gap-1">
              <Layers className="w-3 h-3 text-neutral-500" /> 뒤집을 더미
            </h4>

            {revealedDeckCard ? (
              <div className="flex flex-col items-center justify-center gap-1 animate-fade-in">
                <span className="text-[9px] font-bold text-amber-400">뒤집은 패</span>
                <CardUI card={revealedDeckCard} isFaceDown={false} size="md" />
              </div>
            ) : deckCount === 0 ? (
              <div className="w-14 h-21 sm:w-16 sm:h-24 border-2 border-dashed border-neutral-800 rounded-md flex items-center justify-center text-neutral-700 text-xs">
                소진됨
              </div>
            ) : (
              <div className="relative w-16 h-24 select-none flex items-center justify-center">
                {/* 3D stacked cards effect */}
                {[...Array(Math.min(5, deckCount))].map((_, i) => (
                  <div
                    key={`deck-shadow-${i}`}
                    className="absolute bg-red-800 border border-red-950 rounded-md shadow-md"
                    style={{
                      width: '56px',
                      height: '84px',
                      top: `${-i * 2}px`,
                      left: `${-i * 1.5}px`,
                      zIndex: i,
                      opacity: 1 - i * 0.15,
                    }}
                  >
                    {/* Tiny lattice inside for real card back look */}
                    <div className="absolute inset-0.5 border border-red-500/20 rounded-[2px] flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full border border-yellow-500/25 rotate-45 bg-yellow-500/5"></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-3.5 text-xs font-bold text-neutral-300 font-mono">
              남은 카드: <span className="text-amber-400">{deckCount}장</span>
            </div>
          </div>

          {/* Game Event Logs */}
          <div className="bg-neutral-900/40 border border-neutral-850 p-3 rounded-xl flex-1 flex flex-col min-h-[120px] max-h-[160px] md:max-h-none overflow-hidden justify-between">
            <h4 className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest mb-2 flex items-center gap-1">
              📜 진행 로그
            </h4>
            
            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 max-h-[100px] md:max-h-[150px] scrollbar-thin scrollbar-thumb-neutral-800 scrollbar-track-transparent">
              {historyLogs.length === 0 ? (
                <div className="text-[10px] text-neutral-600 italic">진행 내역이 여기에 표시됩니다.</div>
              ) : (
                historyLogs.slice().reverse().map((log, idx) => (
                  <div
                    key={`log-${idx}`}
                    className={`
                      text-[10px] leading-tight font-serif p-1 rounded-sm border-l-2
                      ${log.startsWith('👤') 
                        ? 'text-neutral-200 border-amber-600 bg-amber-500/5' 
                        : log.startsWith('🖥️') 
                        ? 'text-neutral-300 border-neutral-600 bg-neutral-500/5' 
                        : 'text-amber-300 border-red-500 bg-red-500/5'
                      }
                    `}
                  >
                    {log}
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
