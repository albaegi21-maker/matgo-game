/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Play, Power, HelpCircle } from 'lucide-react';

interface GoStopSelectorProps {
  score: number;
  onGo: () => void;
  onStop: () => void;
}

export const GoStopSelector: React.FC<GoStopSelectorProps> = ({
  score,
  onGo,
  onStop,
}) => {
  return (
    <div className="fixed inset-0 bg-neutral-950/85 backdrop-blur-md z-45 flex items-center justify-center p-4">
      {/* Decorative Traditional styled box */}
      <div className="w-full max-w-lg bg-[#fcfbf9] border-4 border-double border-red-700 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Lattice background overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px] opacity-2 pointer-events-none"></div>

        {/* Outer border decoration */}
        <div className="absolute inset-2 border border-red-700/10 pointer-events-none rounded-2xl"></div>

        <div className="relative z-10 flex flex-col items-center text-center">
          
          <div className="w-12 h-12 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-red-600 mb-3 animate-pulse">
            <HelpCircle className="w-6 h-6" />
          </div>

          <h2 className="text-xl sm:text-2xl font-black font-serif text-neutral-900 tracking-tight mb-1">
            승리 조건 달성! 고 또는 스톱?
          </h2>

          <p className="text-xs sm:text-sm text-neutral-500 max-w-md mb-6">
            현재 획득 점수 <span className="font-mono font-bold text-red-600 text-lg">{score}점</span>으로 승리할 수 있습니다. 
            판을 끝내시겠습니까, 아니면 계속 달리시겠습니까?
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            {/* GO Button (붉은색 - 전진) */}
            <button
              onClick={onGo}
              className="
                group flex flex-col items-center justify-between p-5 rounded-2xl border-2 border-red-200
                bg-red-50 hover:bg-red-100 hover:border-red-400 active:scale-98
                transition-all duration-150 text-left relative overflow-hidden text-red-800
                cursor-pointer
              "
            >
              <div className="w-full flex justify-between items-center mb-3">
                <span className="font-serif font-black text-lg tracking-wide">고! (GO)</span>
                <Play className="w-5 h-5 text-red-600 group-hover:translate-x-1 transition-transform" />
              </div>
              <p className="text-[11px] leading-relaxed text-red-700">
                대국을 계속 이어갑니다. 상대에게 패를 주기 전에 고를 추가로 선언해 <strong>점수 보너스(+1점)</strong>를 노립니다!
              </p>
            </button>

            {/* STOP Button (검은색/어두운색 - 마무리) */}
            <button
              onClick={onStop}
              className="
                group flex flex-col items-center justify-between p-5 rounded-2xl border-2 border-neutral-300
                bg-neutral-100 hover:bg-neutral-200 hover:border-neutral-500 active:scale-98
                transition-all duration-150 text-left text-neutral-800
                cursor-pointer
              "
            >
              <div className="w-full flex justify-between items-center mb-3">
                <span className="font-serif font-black text-lg tracking-wide">스톱! (STOP)</span>
                <Power className="w-5 h-5 text-neutral-600 group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-[11px] leading-relaxed text-neutral-600">
                여기서 대국을 안전하게 마무리하고, <strong>현재 점수로 즉시 승리</strong>를 확정 짓습니다!
              </p>
            </button>
          </div>

          <div className="mt-5 text-[10px] text-neutral-400">
            *고를 선언할 때마다 최종 승리 시 1점이 보너스로 더해집니다.
          </div>
        </div>
      </div>
    </div>
  );
};
