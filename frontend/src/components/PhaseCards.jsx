import React from 'react';
import { Apple, Moon, Heart, Zap, Sparkles, Sun, Flame, Coffee, Activity, Shield, Thermometer, Smile, Droplet } from 'lucide-react';

const ICON_MAP = {
  Apple,
  Moon,
  Heart,
  Zap,
  Sparkles,
  Sun,
  Flame,
  Coffee,
  Activity,
  Shield,
  Thermometer,
  Smile,
  Droplet,
};

export default function PhaseCards({ cards = [] }) {
  if (!cards || cards.length === 0) return null;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between px-1 mb-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
          Today's Phase Guide
        </h3>
        <span className="text-[11px] font-medium text-gray-400">
          Tailored to your rhythm
        </span>
      </div>

      {/* Horizontal scroll cards */}
      <div className="flex gap-3 overflow-x-auto pb-2 pt-1 no-scrollbar -mx-4 px-4 snap-x snap-mandatory">
        {cards.map((card, idx) => {
          const Icon = ICON_MAP[card.icon] || Sparkles;
          return (
            <div
              key={idx}
              className={`min-w-[260px] max-w-[280px] p-4 rounded-2xl border border-gray-200/70 shadow-xs flex flex-col justify-between snap-start ${card.bg || 'bg-white'} hover:shadow-md transition-shadow duration-200`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gray-500 bg-white/80 px-2 py-0.5 rounded-md border border-gray-200/50">
                    {card.category}
                  </span>
                  <div className="w-7 h-7 rounded-xl bg-white shadow-2xs flex items-center justify-center text-gray-700">
                    <Icon className="w-4 h-4 text-rose-500" />
                  </div>
                </div>
                <h4 className="text-sm font-bold text-gray-900 leading-snug">
                  {card.title}
                </h4>
                <p className="text-xs text-gray-600 mt-1.5 leading-relaxed line-clamp-3">
                  {card.description}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-gray-200/40 flex items-center gap-1.5 text-[11px] text-gray-500 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
                <span>Evidence-based physiology</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
