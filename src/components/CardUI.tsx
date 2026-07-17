/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Card } from '../types';

interface CardUIProps {
  card: Card;
  isFaceDown?: boolean;
  isSelected?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const CardUI: React.FC<CardUIProps> = ({
  card,
  isFaceDown = false,
  isSelected = false,
  onClick,
  disabled = false,
  size = 'md',
}) => {
  // Dimensions based on size
  const sizeClasses = {
    sm: 'w-10 h-15 text-[10px] rounded-sm shadow-xs',
    md: 'w-14 h-21 sm:w-16 sm:h-24 text-xs rounded-md shadow-sm',
    lg: 'w-18 h-27 sm:w-20 sm:h-30 text-sm rounded-lg shadow-md',
  };

  if (isFaceDown) {
    return (
      <div
        className={`
          ${sizeClasses[size]}
          relative flex items-center justify-center
          bg-red-700 border-2 border-red-800
          transition-all duration-200 select-none
          overflow-hidden
        `}
      >
        {/* Hwatu Card Back: Red textured look with a gold geometric diamond or cloud */}
        <div className="absolute inset-1 border border-red-500/30 rounded-sm flex items-center justify-center">
          <div className="w-4 h-4 rounded-full border border-yellow-400/40 flex items-center justify-center rotate-45">
            <div className="w-2 h-2 bg-yellow-400/20 border border-yellow-400/30"></div>
          </div>
        </div>
        {/* Left and right traditional stripe decoration */}
        <div className="absolute left-1 top-2 bottom-2 w-[1px] bg-red-900/40"></div>
        <div className="absolute right-1 top-2 bottom-2 w-[1px] bg-red-900/40"></div>
      </div>
    );
  }

  // Determine season-based color accent for the face
  // 1-3 Spring, 4-6 Summer, 7-9 Autumn, 10-12 Winter
  const getSeasonGradient = (month: number) => {
    if (month >= 1 && month <= 3) return 'from-pink-50/60 to-rose-50/80';
    if (month >= 4 && month <= 6) return 'from-emerald-50/60 to-teal-50/80';
    if (month >= 7 && month <= 9) return 'from-amber-50/60 to-orange-50/80';
    return 'from-slate-50/60 to-indigo-50/80';
  };

  const getTypeStyles = (type: string, subType: string) => {
    if (type === '광') {
      return {
        badgeBg: 'bg-red-600 text-white border-red-700',
        label: subType === '비광' ? '비광' : '광',
        borderClass: 'border-red-500/20',
      };
    }
    if (type === '열끗') {
      return {
        badgeBg: 'bg-amber-500 text-white border-amber-600',
        label: subType === '고도리' ? '고도리' : '열',
        borderClass: 'border-amber-500/20',
      };
    }
    if (type === '띠') {
      let ribbonColor = 'bg-rose-500';
      if (subType === '청단') ribbonColor = 'bg-blue-600';
      else if (subType === '초단') ribbonColor = 'bg-red-500';
      
      return {
        badgeBg: `${ribbonColor} text-white border-opacity-40`,
        label: subType,
        borderClass: 'border-blue-500/20',
      };
    }
    // 피
    return {
      badgeBg: subType === '쌍피' ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-400 text-slate-950 border-slate-500',
      label: subType === '쌍피' ? '쌍피' : '피',
      borderClass: 'border-slate-500/10',
    };
  };

  const { badgeBg, label, borderClass } = getTypeStyles(card.type, card.subType);
  const bgGradient = getSeasonGradient(card.month);

  return (
    <button
      onClick={() => {
        if (!disabled && onClick) onClick();
      }}
      disabled={disabled}
      className={`
        ${sizeClasses[size]}
        relative flex flex-col justify-between p-1.5
        bg-white bg-gradient-to-br ${bgGradient}
        border-2 ${isSelected ? 'border-amber-500 scale-105 -translate-y-2 ring-2 ring-amber-400/40 z-10' : 'border-neutral-300 hover:border-neutral-500 hover:scale-102 hover:-translate-y-1'}
        ${disabled ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'}
        shadow-sm rounded-md transition-all duration-200 select-none overflow-hidden
      `}
    >
      {/* Top row: Month indicator & Card Type Badge */}
      <div className="w-full flex justify-between items-center z-5">
        <span className="font-serif font-black text-[13px] sm:text-[14px] leading-none text-neutral-800">
          {card.month}
        </span>
        <span
          className={`
            px-1 py-0.5 rounded-[2px] leading-none font-bold text-[8px] sm:text-[9px] border
            ${badgeBg}
          `}
        >
          {label}
        </span>
      </div>

      {/* Center: Seasonal Symbol Emoji & Traditional Graphic Frame */}
      <div className="flex-1 flex flex-col items-center justify-center my-0.5 z-5 relative">
        <span className="text-xl sm:text-2xl drop-shadow-sm select-none">{card.symbol}</span>
        
        {/* Subtle decorative ring behind symbol */}
        <div className={`absolute w-7 h-7 sm:w-9 sm:h-9 rounded-full border ${borderClass} opacity-40`}></div>
      </div>

      {/* Bottom row: Beautiful text helper for types */}
      <div className="w-full text-center z-5">
        <span className="text-[7px] sm:text-[8px] tracking-tighter text-neutral-400 font-sans leading-none block truncate">
          {card.name.split(' ')[2] || card.name}
        </span>
      </div>

      {/* Watermark of traditional lattice motif in the background */}
      <div className="absolute inset-0 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px] opacity-2 pointer-events-none"></div>
    </button>
  );
};
