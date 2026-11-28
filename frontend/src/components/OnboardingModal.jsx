import React, { useState, useEffect } from 'react';
import { X, Calendar, Sparkles, Heart, Check, Flower2, ArrowRight, ArrowLeft } from 'lucide-react';
import { fetchProfile, saveProfile, resetDemoData } from '../api';
import { formatDate } from '../utils/cycleCalculations';

export default function OnboardingModal({ isOpen, onClose, onComplete }) {
  const [step, setStep] = useState(1);
  const [lastPeriodDate, setLastPeriodDate] = useState('');
  const [cycleLength, setCycleLength] = useState(28);
  const [periodLength, setPeriodLength] = useState(5);
  const [cycleType, setCycleType] = useState('regular'); // 'regular' or 'irregular'
  const [mode, setMode] = useState('track');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadCurrent();
    }
  }, [isOpen]);

  async function loadCurrent() {
    try {
      const p = await fetchProfile();
      if (p) {
        setLastPeriodDate(p.last_period_date || formatDate(new Date()));
        setCycleLength(p.cycle_length || 28);
        setPeriodLength(p.period_length || 5);
        setCycleType(p.cycle_type || 'regular');
        setMode(p.mode || 'track');
      }
    } catch (e) {
      console.error(e);
    }
  }

  if (!isOpen) return null;

  async function handleFinish() {
    setLoading(true);
    try {
      await saveProfile({
        last_period_date: lastPeriodDate,
        cycle_length: cycleLength,
        period_length: periodLength,
        cycle_type: cycleType,
        mode,
      });
      if (onComplete) onComplete();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleLoadDemo() {
    setLoading(true);
    try {
      await resetDemoData();
      if (onComplete) onComplete();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div 
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-rose-50/60 via-white to-emerald-50/40">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-rose-500">
              Step {step} of 4
            </span>
            <h2 className="text-base font-bold text-gray-900">
              Cycle Configuration
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Content */}
        <div className="p-6 space-y-6">
          {/* STEP 1: Last Period Date */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  When did your last period start?
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Day 1 of bleeding marks the start of your menstrual cycle.
                </p>
              </div>

              <input
                type="date"
                value={lastPeriodDate}
                onChange={(e) => setLastPeriodDate(e.target.value)}
                className="w-full py-3 px-4 rounded-2xl border border-gray-200 bg-gray-50 text-gray-900 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-400"
              />
            </div>
          )}

          {/* STEP 2: Average Cycle Length */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  How long is your typical cycle?
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  The number of days between the first day of one period and the first day of the next (typically 24–35 days).
                </p>
              </div>

              <div className="flex items-center justify-center py-4">
                <span className="text-5xl font-black text-gray-900 font-sans">
                  {cycleLength}
                </span>
                <span className="text-base font-bold text-gray-400 ml-2">days</span>
              </div>

              <input
                type="range"
                min={20}
                max={45}
                value={cycleLength}
                onChange={(e) => setCycleLength(Number(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer"
              />
            </div>
          )}

          {/* STEP 3: Period Bleeding Duration */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
                <Heart className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  How many days does bleeding usually last?
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Most periods last between 3 to 7 days.
                </p>
              </div>

              <div className="flex items-center justify-center py-4">
                <span className="text-5xl font-black text-gray-900 font-sans">
                  {periodLength}
                </span>
                <span className="text-base font-bold text-gray-400 ml-2">days</span>
              </div>

              <input
                type="range"
                min={2}
                max={10}
                value={periodLength}
                onChange={(e) => setPeriodLength(Number(e.target.value))}
                className="w-full accent-rose-500 cursor-pointer"
              />
            </div>
          )}

          {/* STEP 4: Regular vs Irregular / PCOS Mode */}
          {step === 4 && (
            <div className="space-y-4 animate-in fade-in">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <Flower2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Select Your Cycle Rhythm
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Veloura offers a dedicated non-alarmist mode designed specifically for irregular cycles and PCOS.
                </p>
              </div>

              <div className="space-y-3 pt-1">
                <div
                  onClick={() => setCycleType('regular')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    cycleType === 'regular'
                      ? 'border-gray-900 bg-gray-50 shadow-sm'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-gray-900">
                      Regular Rhythm Mode
                    </span>
                    {cycleType === 'regular' && <Check className="w-4 h-4 text-gray-900" />}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Standard countdowns and estimated arrival dates for cycles with consistent intervals.
                  </p>
                </div>

                <div
                  onClick={() => setCycleType('irregular')}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    cycleType === 'irregular'
                      ? 'border-amber-500 bg-amber-50/70 shadow-sm'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-amber-900 flex items-center gap-1.5">
                      <span>Irregular / PCOS Mode</span>
                      <span className="text-[10px] font-bold bg-amber-200 text-amber-800 px-1.5 py-0.2 rounded-md">
                        Calm & Supportive
                      </span>
                    </span>
                    {cycleType === 'irregular' && <Check className="w-4 h-4 text-amber-700" />}
                  </div>
                  <p className="text-xs text-amber-900/80 mt-1 leading-relaxed">
                    Replaces rigid dates with calm date ranges. Replaces stressful red "Period Late" alerts with supportive check-in prompts.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="p-4 border-t border-gray-100 bg-gray-50/80 flex items-center justify-between">
          {step > 1 ? (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-200 flex items-center gap-1 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          ) : (
            <button
              onClick={handleLoadDemo}
              className="text-[11px] font-semibold text-rose-600 hover:underline"
            >
              Load Demo Profile
            </button>
          )}

          {step < 4 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              className="px-5 py-2.5 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all ml-auto"
            >
              <span>Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-rose-200 active:scale-95 transition-all ml-auto"
            >
              <Check className="w-4 h-4" />
              <span>Save & Start</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
