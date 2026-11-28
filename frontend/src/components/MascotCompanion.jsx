import React, { useState } from 'react';
import AnimalAvatar from './AnimalAvatar';
import { Sparkles, MessageCircle, Heart, ChevronRight } from 'lucide-react';

export default function MascotCompanion({ avatarId = 'bunny', mascotQuote, phaseName, cycleDay, onOpenAssistant, isBouncing = false }) {
  const [bubbleDismissed, setBubbleDismissed] = useState(false);

  return (
    <div className="relative flex items-center gap-3.5 p-3.5 rounded-3xl bg-gradient-to-r from-[#F8E8EE]/80 via-[#EDE9FE]/70 to-[#E4EFE7]/80 border border-rose-100/80 shadow-soft">
      {/* Animated Mascot Avatar */}
      <div 
        onClick={onOpenAssistant}
        className={`cursor-pointer transition-transform duration-300 relative shrink-0 ${
          isBouncing ? 'animate-bounce' : 'animate-float'
        }`}
        title="Tap to chat with your Veloura Assistant"
      >
        <AnimalAvatar avatarId={avatarId} size="lg" animate={true} />
        {/* Floating Heart / Sparkle badge */}
        <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center text-[10px] shadow-sm animate-pulse">
          ✨
        </span>
      </div>

      {/* Interactive Speech / Thought Bubble */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1 mb-0.5">
          <span className="text-[10px] uppercase font-bold tracking-wider text-rose-700 bg-rose-100/80 px-2 py-0.5 rounded-md flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5" />
            Your Daily Companion
          </span>
          <button 
            onClick={onOpenAssistant}
            className="text-[11px] font-bold text-purple-700 hover:text-purple-900 flex items-center gap-0.5 transition-colors"
          >
            <span>Ask AI</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        <p className="text-xs text-gray-700 leading-relaxed font-medium line-clamp-2">
          {mascotQuote || `Cheering you on through Day ${cycleDay} of your ${phaseName} phase! How are you feeling today?`}
        </p>

        {/* Quick tap chip */}
        <div className="mt-1.5 flex items-center gap-2">
          <button
            onClick={onOpenAssistant}
            className="text-[10px] font-semibold text-rose-600 bg-white/90 hover:bg-white px-2 py-0.5 rounded-full border border-rose-200/80 shadow-2xs flex items-center gap-1 transition-all active:scale-95"
          >
            <MessageCircle className="w-2.5 h-2.5" />
            <span>Chat about symptoms</span>
          </button>
        </div>
      </div>
    </div>
  );
}
