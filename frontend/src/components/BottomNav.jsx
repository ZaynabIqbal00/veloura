import React from 'react';
import { Sparkles, CalendarDays, BarChart3, Users, ShieldCheck, Bot } from 'lucide-react';

export default function BottomNav({ activeTab, onSelectTab }) {
  const tabs = [
    { id: 'today', label: 'Today', icon: Sparkles },
    { id: 'calendar', label: 'Calendar', icon: CalendarDays },
    { id: 'assistant', label: 'Assistant', icon: Bot, isAi: true },
    { id: 'insights', label: 'Insights', icon: BarChart3 },
    { id: 'partner', label: 'Partner', icon: Users },
    { id: 'privacy', label: 'Privacy', icon: ShieldCheck },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-lg border-t border-gray-200/80 safe-area-bottom">
      <div className="max-w-xl mx-auto px-2 py-2 flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-2xl transition-all duration-150 touch-press relative ${
                isActive
                  ? 'text-rose-600 font-bold'
                  : 'text-gray-400 hover:text-gray-600 font-medium'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                  isActive
                    ? tab.isAi
                      ? 'bg-purple-100 text-purple-700 scale-105 shadow-2xs'
                      : 'bg-[#F8E8EE] scale-105'
                    : ''
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.8]'}`} />
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight font-sans">
                {tab.label}
              </span>
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 absolute -top-1" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
