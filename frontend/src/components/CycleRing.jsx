import React from 'react';
import { Calendar, Heart, Shield, Sparkles, AlertCircle, Flame, Moon, Sun, Flower2 } from 'lucide-react';

export default function CycleRing({ data, onOpenLogger }) {
  if (!data) return null;

  const {
    cycle_day = 1,
    cycle_length = 28,
    period_length = 5,
    phase = 'Follicular',
    phase_key = 'follicular',
    phase_color = '#34D399',
    phase_bg = '#E4EFE7',
    inner_season = 'Inner Spring',
    pregnancy_chance = 'Low',
    chance_score = 25,
    cycle_type = 'regular',
    mode = 'track',
    status_text = '',
    days_message = '',
    is_supportive_checkin = false,
    prediction_range = null,
    fertile_window = {},
    today_logged = false,
  } = data;

  const isIrregular = cycle_type === 'irregular';
  const progressRatio = Math.min(Math.max(cycle_day / cycle_length, 0.04), 1);

  // SVG circular dimensions
  const size = 280;
  const strokeWidth = 14;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (circumference * progressRatio);

  // Phase color gradients & badges
  const phaseColors = {
    menstrual: { stroke: '#FB7185', bg: '#FFF1F2', text: '#BE123C', badgeBg: 'bg-rose-100 text-rose-800' },
    follicular: { stroke: '#34D399', bg: '#F0FDF4', text: '#047857', badgeBg: 'bg-emerald-100 text-emerald-800' },
    ovulatory: { stroke: '#A78BFA', bg: '#FAF5FF', text: '#6D28D9', badgeBg: 'bg-purple-100 text-purple-800' },
    luteal: { stroke: '#FBBF24', bg: '#FFFBEB', text: '#B45309', badgeBg: 'bg-amber-100 text-amber-800' },
  };

  const activeTheme = phaseColors[phase_key] || phaseColors.follicular;

  return (
    <div className="flex flex-col items-center">
      {/* Top Phase Header Badge */}
      <div className="flex items-center gap-2 mb-3">
        <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase flex items-center gap-1.5 shadow-2xs ${activeTheme.badgeBg}`}>
          <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: activeTheme.stroke }}></span>
          {phase} Phase
        </span>
        <span className="text-xs text-gray-500 font-medium">
          • {inner_season}
        </span>
      </div>

      {/* Main Interactive Circular Ring */}
      <div 
        onClick={onOpenLogger}
        className="relative cursor-pointer group transition-transform duration-200 active:scale-98 select-none"
        title="Tap to log today's flow and symptoms"
      >
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Subtle drop shadow filter */}
          <defs>
            <filter id="ring-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor={activeTheme.stroke} floodOpacity="0.25" />
            </filter>
            <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={activeTheme.stroke} />
              <stop offset="100%" stopColor={phase_key === 'menstrual' ? '#F43F5E' : phase_key === 'ovulatory' ? '#8B5CF6' : '#10B981'} />
            </linearGradient>
          </defs>

          {/* Background Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#F3F4F6"
            strokeWidth={strokeWidth}
          />

          {/* Phase Segment Reference Ticks */}
          {/* Menstrual segment */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#FECDD3"
            strokeWidth={strokeWidth - 6}
            strokeDasharray={`${(period_length / cycle_length) * circumference} ${circumference}`}
            strokeDashoffset={0}
            strokeLinecap="round"
          />

          {/* Active Progress Ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="url(#ringGradient)"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            filter="url(#ring-glow)"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Center Ring Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
          <span className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-0.5">
            Cycle Day
          </span>
          <div className="flex items-baseline justify-center">
            <span className="text-5xl font-extrabold text-gray-900 tracking-tight font-sans">
              {cycle_day}
            </span>
            <span className="text-sm font-semibold text-gray-400 ml-1">
              /{cycle_length}
            </span>
          </div>

          {/* Status Message / Calm Prediction Range */}
          <div className="mt-1.5 px-3 max-w-[200px]">
            {isIrregular ? (
              <div className="flex flex-col items-center">
                <span className="text-xs font-semibold text-amber-800 leading-tight">
                  {days_message}
                </span>
                {predictionRange && (
                  <span className="text-[11px] text-gray-500 mt-0.5">
                    {predictionRange.label}
                  </span>
                )}
              </div>
            ) : (
              <span className="text-xs font-semibold text-gray-700 leading-tight">
                {days_message}
              </span>
            )}
          </div>

          {/* Tap to log prompt */}
          <div className="mt-2 flex items-center gap-1 text-[11px] font-semibold text-rose-600 bg-rose-50/90 hover:bg-rose-100 px-2.5 py-0.5 rounded-full transition-colors border border-rose-100">
            <Sparkles className="w-3 h-3" />
            <span>{today_logged ? 'Logged today ✓' : 'Tap to log'}</span>
          </div>
        </div>
      </div>

      {/* Irregular / PCOS Supportive Check-in Card (Empathetic & Non-Alarmist) */}
      {isIrregular && is_supportive_checkin && (
        <div className="mt-4 mx-4 p-3.5 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/80 rounded-2xl flex items-start gap-3 shadow-xs">
          <div className="p-2 rounded-xl bg-amber-100/90 text-amber-800 shrink-0">
            <Flower2 className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-amber-900">
              Supportive Rhythm Check-in
            </h4>
            <p className="text-xs text-amber-800/90 mt-0.5 leading-relaxed">
              Your body is following its own organic timing. Stress, sleep, and lifestyle naturally expand cycle windows. How are you feeling today?
            </p>
          </div>
        </div>
      )}

      {/* Mode-Specific Indicators (TTC or Perimenopause or Track) */}
      <div className="mt-3 flex items-center gap-2">
        {mode === 'ttc' ? (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-purple-50 text-purple-800 border border-purple-200 rounded-xl text-xs font-bold">
            <Flame className="w-3.5 h-3.5 text-purple-600" />
            <span>Conception Chance: <strong className="text-purple-900">{pregnancy_chance}</strong> ({chance_score}%)</span>
          </div>
        ) : mode === 'perimenopause' ? (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-medium">
            <Moon className="w-3.5 h-3.5 text-emerald-600" />
            <span>Symptom-First Tracking Active</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-gray-100/90 text-gray-700 rounded-xl text-xs font-medium">
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>Pregnancy Chance: <strong>{pregnancy_chance}</strong></span>
          </div>
        )}
      </div>
    </div>
  );
}
