/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Player } from '../types';
import { Award, RefreshCw, Trophy, AlertTriangle } from 'lucide-react';

interface GameEndModalProps {
  user: Player;
  ai: Player;
  winner: 'user' | 'ai' | 'draw' | undefined;
  onRestart: () => void;
}

export const GameEndModal: React.FC<GameEndModalProps> = ({
  user,
  ai,
  winner,
  onRestart,
}) => {
  const getOutcomeDetails = () => {
    if (winner === 'user') {
      return {
        title: '🎉 축하합니다! 승리하셨습니다!',
        bgColor: 'bg-emerald-500/10',
        borderColor: 'border-emerald-500/30',
        textColor: 'text-emerald-700',
        accentColor: 'text-emerald-600',
        message: '전통의 고수가 따로 없군요! 멋진 대국이었습니다.',
        icon: <Trophy className="w-14 h-14 text-emerald-600 animate-bounce" />,
      };
    }
    if (winner === 'ai') {
      return {
        title: '😢 아쉽게도 패배하셨습니다...',
        bgColor: 'bg-red-500/10',
        borderColor: 'border-red-500/30',
        textColor: 'text-red-700',
        accentColor: 'text-red-600',
        message: '컴퓨터 AI의 수읽기가 매서웠네요. 다시 도전해 보세요!',
        icon: <AlertTriangle className="w-14 h-14 text-red-600 animate-pulse" />,
      };
    }
    return {
      title: '🤝 비겼습니다! (무승부)',
      bgColor: 'bg-amber-500/10',
      borderColor: 'border-amber-500/30',
      textColor: 'text-amber-700',
      accentColor: 'text-amber-600',
      message: '서로 양보할 수 없는 치열한 승부였습니다.',
      icon: <Award className="w-14 h-14 text-amber-600" />,
    };
  };

  const outcome = getOutcomeDetails();

  return (
    <div className="fixed inset-0 bg-neutral-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      {/* Container */}
      <div className="w-full max-w-lg bg-[#fcfbf9] border-4 border-double border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Lattice background overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px] opacity-2 pointer-events-none"></div>

        {/* Outer border decoration */}
        <div className="absolute inset-2 border border-neutral-200 pointer-events-none rounded-2xl"></div>

        <div className="relative z-10 flex flex-col items-center text-center">
          {/* Main Icon */}
          <div className="mb-4">{outcome.icon}</div>

          {/* Title */}
          <h2 className="text-xl sm:text-2xl font-black font-serif text-neutral-900 tracking-tight mb-2">
            {outcome.title}
          </h2>

          <p className="text-sm text-neutral-500 max-w-sm mb-6">
            {outcome.message}
          </p>

          {/* Outcome scoreboard box */}
          <div className="w-full bg-white border border-neutral-200 rounded-2xl p-4 sm:p-5 mb-6 shadow-xs">
            <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-4">
              최종 스코어보드
            </h3>

            <div className="grid grid-cols-2 gap-4 divide-x divide-neutral-100">
              {/* User stats */}
              <div className="flex flex-col items-center justify-center p-2">
                <span className="text-xs font-bold text-neutral-700">👤 나 (사용자)</span>
                <span className="text-3xl font-mono font-black text-amber-600 mt-2">
                  {user.score}
                  <span className="text-sm font-sans font-normal text-neutral-500 ml-1">점</span>
                </span>
                {user.goCount > 0 && (
                  <span className="text-[10px] font-bold text-red-600 bg-red-50 border border-red-100 px-1.5 py-0.5 rounded-full mt-2">
                    {user.goCount} 고 선언
                  </span>
                )}
              </div>

              {/* AI stats */}
              <div className="flex flex-col items-center justify-center p-2">
                <span className="text-xs font-bold text-neutral-700">🖥️ 컴퓨터 AI</span>
                <span className="text-3xl font-mono font-black text-neutral-800 mt-2">
                  {ai.score}
                  <span className="text-sm font-sans font-normal text-neutral-500 ml-1">점</span>
                </span>
                {ai.goCount > 0 && (
                  <span className="text-[10px] font-bold text-neutral-600 bg-neutral-50 border border-neutral-200 px-1.5 py-0.5 rounded-full mt-2">
                    {ai.goCount} 고 선언
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Play again CTA button */}
          <button
            onClick={onRestart}
            className="
              w-full py-4.5 px-6 rounded-2xl font-black font-serif text-sm tracking-widest
              bg-[#1a1a1a] text-amber-300 hover:text-white hover:bg-neutral-800
              border-2 border-neutral-800 hover:border-black active:scale-98
              transition-all duration-150 shadow-md flex items-center justify-center gap-2
              cursor-pointer
            "
          >
            <RefreshCw className="w-4 h-4" /> 다시 시작하기 (한 판 더!)
          </button>
        </div>
      </div>
    </div>
  );
};
