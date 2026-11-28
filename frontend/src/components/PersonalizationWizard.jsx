import React, { useState } from 'react';
import { ArrowRight, ArrowLeft, Check, Sparkles, Heart, Calendar, Flower2, Baby, Compass } from 'lucide-react';
import AnimalAvatar, { ANIMAL_AVATARS } from './AnimalAvatar';
import { apiPersonalize } from '../api';
import { formatDate } from '../utils/cycleCalculations';

export default function PersonalizationWizard({ user, onComplete }) {
  const [step, setStep] = useState(1);
  const [avatarId, setAvatarId] = useState(user?.avatar_id || 'bunny');
  const [goal, setGoal] = useState(user?.goal || 'track');
  const [lastPeriodDate, setLastPeriodDate] = useState(user?.last_period_date || formatDate(new Date()));
  const [cycleLength, setCycleLength] = useState(user?.cycle_length || 28);
  const [periodLength, setPeriodLength] = useState(user?.period_length || 5);
  const [cycleType, setCycleType] = useState(user?.cycle_type || 'regular');
  const [loading, setLoading] = useState(false);

  const goals = [
    {
      id: 'track',
      title: 'Track My Cycle',
      desc: 'Predict periods, understand cycle phases, and tune into daily body rhythms.',
      icon: Compass,
      color: 'rose',
    },
    {
      id: 'ttc',
      title: 'Trying to Conceive (TTC)',
      desc: 'Pinpoint peak fertile days, track BBT thermal shifts, and monitor cervical fluid.',
      icon: Heart,
      color: 'purple',
    },
    {
      id: 'perimenopause',
      title: 'Pregnancy / Perimenopause',
      desc: 'Focus on symptom trends, temperature swings, sleep, and hormonal stability.',
      icon: Baby,
      color: 'emerald',
    },
  ];

  async function handleFinish() {
    setLoading(true);
    try {
      const payload = {
        avatar_id: avatarId,
        goal,
        last_period_date: lastPeriodDate,
        cycle_length: cycleLength,
        period_length: periodLength,
        cycle_type: cycleType,
      };
      const res = await apiPersonalize(payload);
      onComplete(res.user);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const selectedAnimal = ANIMAL_AVATARS.find((a) => a.id === avatarId) || ANIMAL_AVATARS[0];

  return (
    <div className="fixed inset-0 z-50 bg-[#FAFAFA] flex flex-col justify-between p-4 sm:p-6 overflow-y-auto select-none animate-in fade-in duration-200">
      {/* Top Wizard Progress Bar */}
      <div className="max-w-lg w-full mx-auto pt-2">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] uppercase font-bold tracking-widest text-rose-500">
            Personalization Wizard • Step {step} of 4
          </span>
          <span className="text-xs font-semibold text-gray-400">
            {Math.round((step / 4) * 100)}%
          </span>
        </div>
        <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-rose-400 via-purple-400 to-pink-500 rounded-full transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
      </div>

      {/* Main Step Container */}
      <div className="max-w-lg w-full mx-auto my-auto py-6">
        {/* STEP 1: Animal Avatar Selection */}
        {step === 1 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-2 rounded-3xl bg-white shadow-soft p-1.5 border border-rose-100 flex items-center justify-center animate-bounce">
                <AnimalAvatar avatarId={avatarId} size="lg" animate={true} />
              </div>
              <h2 className="text-xl sm:text-2xl font-serif font-black text-gray-900">
                Choose Your Cute Animal Companion
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Your mascot accompanies your daily cycle guide and Health Assistant chat.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
              {ANIMAL_AVATARS.map((animal) => {
                const isSelected = avatarId === animal.id;
                return (
                  <button
                    key={animal.id}
                    type="button"
                    onClick={() => setAvatarId(animal.id)}
                    className={`p-3 rounded-2xl flex flex-col items-center text-center transition-all border ${
                      isSelected
                        ? 'bg-white border-rose-500 shadow-md ring-2 ring-rose-300'
                        : 'bg-white/80 border-gray-200/80 hover:bg-white hover:border-gray-300'
                    }`}
                  >
                    <div className="mb-1.5">
                      <AnimalAvatar avatarId={animal.id} size="md" animate={isSelected} />
                    </div>
                    <span className="text-xs font-bold text-gray-900 leading-tight">
                      {animal.name}
                    </span>
                    <span className="text-[10px] text-gray-400 mt-0.5 line-clamp-1">
                      {animal.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: Goal Selection */}
        {step === 2 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="text-center">
              <h2 className="text-xl sm:text-2xl font-serif font-black text-gray-900">
                What is your main cycle goal?
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Veloura personalizes your daily dashboard and phase insights to your goal.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {goals.map((g) => {
                const Icon = g.icon;
                const isSelected = goal === g.id;
                return (
                  <div
                    key={g.id}
                    onClick={() => setGoal(g.id)}
                    className={`p-4 rounded-3xl border cursor-pointer transition-all flex items-start gap-3.5 ${
                      isSelected
                        ? 'bg-white border-rose-500 shadow-md ring-2 ring-rose-200'
                        : 'bg-white/80 border-gray-200/80 hover:bg-white'
                    }`}
                  >
                    <div className={`p-2.5 rounded-2xl ${isSelected ? 'bg-rose-100 text-rose-600' : 'bg-gray-100 text-gray-500'} shrink-0`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-gray-900">
                          {g.title}
                        </h4>
                        {isSelected && <Check className="w-4 h-4 text-rose-600" />}
                      </div>
                      <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                        {g.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: Cycle Details */}
        {step === 3 && (
          <div className="space-y-5 animate-in fade-in bg-white p-6 rounded-3xl border border-gray-100 shadow-soft">
            <div className="text-center">
              <h2 className="text-xl sm:text-2xl font-serif font-black text-gray-900">
                Tell Us About Your Period
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Estimates can always be adjusted later in Settings.
              </p>
            </div>

            <div className="space-y-4 pt-1">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500 block mb-1.5">
                  When did your last period start?
                </label>
                <input
                  type="date"
                  value={lastPeriodDate}
                  onChange={(e) => setLastPeriodDate(e.target.value)}
                  className="w-full text-xs py-2.5 px-3.5 rounded-2xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-400 font-medium"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Average Cycle Length
                  </label>
                  <span className="text-sm font-black text-rose-600 font-sans">
                    {cycleLength} days
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={45}
                  value={cycleLength}
                  onChange={(e) => setCycleLength(Number(e.target.value))}
                  className="w-full accent-rose-500 cursor-pointer"
                />
                <span className="text-[10px] text-gray-400 block mt-0.5">
                  Interval from Day 1 of one period to Day 1 of the next (typical: 28 days)
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Bleeding Duration
                  </label>
                  <span className="text-sm font-black text-rose-600 font-sans">
                    {periodLength} days
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={10}
                  value={periodLength}
                  onChange={(e) => setPeriodLength(Number(e.target.value))}
                  className="w-full accent-rose-500 cursor-pointer"
                />
                <span className="text-[10px] text-gray-400 block mt-0.5">
                  Typical bleeding period (usually 3–7 days)
                </span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Regular vs Irregular / PCOS Mode */}
        {step === 4 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="text-center">
              <h2 className="text-xl sm:text-2xl font-serif font-black text-gray-900">
                Cycle Regularity Style
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Veloura is designed to reduce cycle anxiety with our signature calm mode.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div
                onClick={() => setCycleType('regular')}
                className={`p-4 rounded-3xl border cursor-pointer transition-all ${
                  cycleType === 'regular'
                    ? 'bg-white border-gray-900 shadow-md ring-2 ring-gray-200'
                    : 'bg-white/80 border-gray-200 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-gray-900">
                    Regular Rhythm Mode
                  </h4>
                  {cycleType === 'regular' && <Check className="w-4 h-4 text-gray-900" />}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Standard countdowns and single estimated dates for consistent 26–32 day cycles.
                </p>
              </div>

              <div
                onClick={() => setCycleType('irregular')}
                className={`p-4 rounded-3xl border cursor-pointer transition-all ${
                  cycleType === 'irregular'
                    ? 'bg-amber-50/70 border-amber-500 shadow-md ring-2 ring-amber-200'
                    : 'bg-white/80 border-gray-200 hover:bg-white'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-amber-900">
                      Irregular / PCOS Mode
                    </h4>
                    <span className="text-[10px] font-bold bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full">
                      Calm & Supportive
                    </span>
                  </div>
                  {cycleType === 'irregular' && <Check className="w-4 h-4 text-amber-600" />}
                </div>
                <p className="text-xs text-amber-900/80 mt-1 leading-relaxed">
                  Replaces rigid single dates with gentle prediction ranges (e.g. *"Dec 2 – Dec 12"*). Swaps stressful red "Late" banners with empathetic check-in prompts.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Navigation */}
      <div className="max-w-lg w-full mx-auto pt-4 flex items-center justify-between border-t border-gray-200/80">
        {step > 1 ? (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            className="px-4 py-2.5 rounded-2xl text-xs font-semibold text-gray-600 hover:bg-gray-100 flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        ) : (
          <div />
        )}

        {step < 4 ? (
          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            className="px-6 py-3 rounded-2xl bg-gray-900 hover:bg-black text-white text-xs font-bold flex items-center gap-2 shadow-sm active:scale-95 transition-all ml-auto"
          >
            <span>Next</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            disabled={loading}
            onClick={handleFinish}
            className="px-8 py-3 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-rose-200 active:scale-95 transition-all ml-auto"
          >
            <Sparkles className="w-4 h-4" />
            <span>Finish & Enter Veloura</span>
          </button>
        )}
      </div>
    </div>
  );
}
