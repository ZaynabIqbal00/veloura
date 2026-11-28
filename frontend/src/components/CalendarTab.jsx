import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Sparkles, Droplet, Plus, Edit2 } from 'lucide-react';
import { fetchCalendar } from '../api';
import { formatDate } from '../utils/cycleCalculations';

export default function CalendarTab({ onOpenLogForDate }) {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth() + 1); // 1-indexed
  const [calendarData, setCalendarData] = useState(null);
  const [selectedDate, setSelectedDate] = useState(formatDate(today));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadCalendar(currentYear, currentMonth);
  }, [currentYear, currentMonth]);

  async function loadCalendar(year, month) {
    setLoading(true);
    try {
      const data = await fetchCalendar(year, month);
      setCalendarData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function handlePrevMonth() {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  }

  function handleNextMonth() {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  }

  function handleJumpToday() {
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth() + 1);
    setSelectedDate(formatDate(today));
  }

  // Generate calendar grid days
  const firstDayOfMonth = new Date(currentYear, currentMonth - 1, 1);
  const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
  const startDayOfWeek = firstDayOfMonth.getDay(); // 0 for Sunday

  const monthName = firstDayOfMonth.toLocaleString('en-US', { month: 'long' });

  const logs = calendarData?.logs || {};
  const predictedPeriods = new Set(calendarData?.predicted_periods || []);
  const predictedFertile = new Set(calendarData?.predicted_fertile || []);
  const predictedOvulation = new Set(calendarData?.predicted_ovulation || []);

  const selectedLog = logs[selectedDate] || null;

  return (
    <div className="max-w-xl mx-auto px-4 py-4 space-y-4">
      {/* Calendar Header with navigation */}
      <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-soft">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-serif font-bold text-gray-900 tracking-tight">
              {monthName} {currentYear}
            </h2>
            <p className="text-xs text-gray-500 font-medium">
              Cycle predictions & logged history
            </p>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleJumpToday}
              className="px-2.5 py-1 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors border border-rose-100 mr-1"
            >
              Today
            </button>
            <button
              onClick={handlePrevMonth}
              className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-600 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-600 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Days of week */}
        <div className="grid grid-cols-7 gap-1 text-center mb-1">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d, i) => (
            <span key={i} className="text-[11px] font-bold text-gray-400 uppercase tracking-wider py-1">
              {d}
            </span>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1">
          {/* Empty cells before month start */}
          {Array.from({ length: startDayOfWeek }).map((_, i) => (
            <div key={`empty-${i}`} className="h-11 sm:h-12" />
          ))}

          {/* Month Days */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const dayNum = i + 1;
            const dateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const isToday = dateStr === formatDate(today);
            const isSelected = dateStr === selectedDate;

            const dayLog = logs[dateStr];
            const hasLoggedFlow = dayLog && ['spotting', 'light', 'medium', 'heavy'].includes(dayLog.flow);
            const hasSymptoms = dayLog && ((dayLog.symptoms && dayLog.symptoms.length > 0) || (dayLog.mood && dayLog.mood.length > 0));
            const isPredictedPeriod = predictedPeriods.has(dateStr);
            const isFertile = predictedFertile.has(dateStr);
            const isOvulation = predictedOvulation.has(dateStr);

            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDate(dateStr)}
                className={`h-11 sm:h-12 rounded-2xl flex flex-col items-center justify-center relative transition-all duration-150 touch-press ${
                  isSelected
                    ? 'ring-2 ring-gray-900 ring-offset-1 z-10'
                    : 'hover:bg-gray-50'
                } ${
                  hasLoggedFlow
                    ? 'bg-rose-500 text-white font-bold shadow-xs'
                    : isPredictedPeriod
                    ? 'bg-rose-50 text-rose-800 border border-dashed border-rose-300 font-semibold'
                    : isOvulation
                    ? 'bg-purple-100 text-purple-900 border border-purple-300 font-bold'
                    : isFertile
                    ? 'bg-purple-50 text-purple-700 font-medium'
                    : isToday
                    ? 'bg-gray-100 text-gray-900 font-bold'
                    : 'text-gray-700'
                }`}
              >
                <span className="text-xs">{dayNum}</span>

                {/* Micro indicators */}
                <div className="flex items-center gap-0.5 mt-0.5">
                  {hasSymptoms && (
                    <span
                      className={`w-1 h-1 rounded-full ${
                        hasLoggedFlow ? 'bg-white' : 'bg-rose-400'
                      }`}
                    />
                  )}
                  {isOvulation && (
                    <span className="text-[8px] leading-none">✨</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-center gap-3 text-[11px] text-gray-600">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-rose-500" />
            <span>Logged Period</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-rose-50 border border-dashed border-rose-300" />
            <span>Predicted Period</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-purple-50 border border-purple-200" />
            <span>Fertile Window</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-md bg-purple-100 border border-purple-400 text-[8px] flex items-center justify-center">✨</span>
            <span>Ovulation Day</span>
          </div>
        </div>
      </div>

      {/* Selected Day Detail Card */}
      <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-soft">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center text-gray-700">
              <CalendarIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                })}
              </h3>
              <p className="text-xs text-gray-500">
                {selectedDate === formatDate(today) ? "Today's Log" : 'Day Details'}
              </p>
            </div>
          </div>

          <button
            onClick={() => onOpenLogForDate(selectedDate)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200 transition-colors"
          >
            {selectedLog ? <Edit2 className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{selectedLog ? 'Edit Log' : 'Log Day'}</span>
          </button>
        </div>

        {selectedLog ? (
          <div className="space-y-2.5 text-xs">
            {/* Flow & BBT */}
            <div className="flex items-center gap-2 flex-wrap">
              {selectedLog.flow && selectedLog.flow !== 'none' && (
                <span className="px-2.5 py-1 rounded-lg bg-rose-100 text-rose-800 font-semibold capitalize flex items-center gap-1">
                  <Droplet className="w-3 h-3 fill-rose-600" />
                  Flow: {selectedLog.flow}
                </span>
              )}
              {selectedLog.bbt && (
                <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                  BBT: {selectedLog.bbt}°{selectedLog.bbt_unit || 'F'}
                </span>
              )}
              {selectedLog.discharge && (
                <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 font-semibold capitalize">
                  Fluid: {selectedLog.discharge.replace('_', ' ')}
                </span>
              )}
            </div>

            {/* Moods */}
            {selectedLog.mood && selectedLog.mood.length > 0 && (
              <div>
                <span className="text-gray-400 block text-[10px] uppercase font-bold tracking-wider mb-1">
                  Mood
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedLog.mood.map((m) => (
                    <span key={m} className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-800 border border-purple-200 capitalize">
                      {m.replace('_', ' ')}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Symptoms */}
            {selectedLog.symptoms && selectedLog.symptoms.length > 0 && (
              <div>
                <span className="text-gray-400 block text-[10px] uppercase font-bold tracking-wider mb-1">
                  Physical Symptoms
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedLog.symptoms.map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200 capitalize">
                      {s.replace('_', ' ')}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {selectedLog.notes && (
              <div className="p-2.5 rounded-xl bg-gray-50 text-gray-700 italic border border-gray-100">
                "{selectedLog.notes}"
              </div>
            )}
          </div>
        ) : (
          <div className="py-4 text-center text-gray-400">
            <p className="text-xs">No flow or symptoms logged for this day yet.</p>
            <button
              onClick={() => onOpenLogForDate(selectedDate)}
              className="mt-2 text-xs font-semibold text-rose-600 hover:underline"
            >
              + Tap to record this day
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
