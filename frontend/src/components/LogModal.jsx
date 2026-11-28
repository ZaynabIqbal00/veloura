import React, { useState, useEffect } from 'react';
import { X, Droplet, Sparkles, Heart, Activity, Check, Trash2, Calendar, Thermometer, MessageSquare } from 'lucide-react';
import { fetchLogForDate, saveLog, deleteLog } from '../api';
import { formatDate } from '../utils/cycleCalculations';

export default function LogModal({ isOpen, onClose, dateStr, onSaved }) {
  const targetDate = dateStr || formatDate(new Date());

  const [loading, setLoading] = useState(false);
  const [flow, setFlow] = useState('none');
  const [moods, setMoods] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [discharge, setDischarge] = useState('');
  const [bbt, setBbt] = useState('');
  const [bbtUnit, setBbtUnit] = useState('F');
  const [notes, setNotes] = useState('');
  const [sexualActivity, setSexualActivity] = useState('none');
  const [ovulationTest, setOvulationTest] = useState('not_taken');

  useEffect(() => {
    if (isOpen && targetDate) {
      loadDateLog(targetDate);
    }
  }, [isOpen, targetDate]);

  async function loadDateLog(date) {
    setLoading(true);
    try {
      const data = await fetchLogForDate(date);
      setFlow(data.flow || 'none');
      setMoods(data.mood || []);
      setSymptoms(data.symptoms || []);
      setDischarge(data.discharge || '');
      setBbt(data.bbt !== null && data.bbt !== undefined ? String(data.bbt) : '');
      setBbtUnit(data.bbt_unit || 'F');
      setNotes(data.notes || '');
      setSexualActivity(data.sexual_activity || 'none');
      setOvulationTest(data.ovulation_test || 'not_taken');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) return null;

  const flowOptions = [
    { id: 'none', label: 'None', drops: 0 },
    { id: 'spotting', label: 'Spotting', drops: 1 },
    { id: 'light', label: 'Light', drops: 2 },
    { id: 'medium', label: 'Medium', drops: 3 },
    { id: 'heavy', label: 'Heavy', drops: 4 },
  ];

  const moodOptions = [
    { id: 'calm', label: 'Calm', emoji: '😌' },
    { id: 'happy', label: 'Happy', emoji: '😊' },
    { id: 'sensitive', label: 'Sensitive', emoji: '🥺' },
    { id: 'anxious', label: 'Anxious', emoji: '😰' },
    { id: 'irritable', label: 'Irritable', emoji: '😤' },
    { id: 'low_energy', label: 'Low Energy', emoji: '🥱' },
  ];

  const symptomOptions = [
    { id: 'cramps', label: 'Cramps', emoji: '⚡' },
    { id: 'fatigue', label: 'Fatigue', emoji: '🔋' },
    { id: 'headache', label: 'Headache', emoji: '🤕' },
    { id: 'bloating', label: 'Bloating', emoji: '🎈' },
    { id: 'acne', label: 'Acne', emoji: '🌸' },
    { id: 'backache', label: 'Backache', emoji: '🪵' },
    { id: 'tender_breasts', label: 'Tender Breasts', emoji: '🪶' },
    { id: 'nausea', label: 'Nausea', emoji: '🌊' },
    { id: 'insomnia', label: 'Insomnia', emoji: '🌙' },
  ];

  const dischargeOptions = [
    { id: 'dry', label: 'Dry' },
    { id: 'sticky', label: 'Sticky' },
    { id: 'creamy', label: 'Creamy' },
    { id: 'egg_white', label: 'Egg-White (Fertile)' },
    { id: 'watery', label: 'Watery' },
  ];

  function toggleMood(id) {
    setMoods((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  }

  function toggleSymptom(id) {
    setSymptoms((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  }

  async function handleSave() {
    setLoading(true);
    const payload = {
      date: targetDate,
      flow,
      mood: moods,
      symptoms,
      discharge: discharge || null,
      bbt: bbt ? parseFloat(bbt) : null,
      bbt_unit: bbtUnit,
      notes,
      sexual_activity: sexualActivity,
      ovulation_test: ovulationTest,
    };

    try {
      await saveLog(payload);
      if (onSaved) onSaved(payload);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete log for this day?')) return;
    setLoading(true);
    try {
      await deleteLog(targetDate);
      if (onSaved) onSaved({ date: targetDate, deleted: true });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div 
        className="bg-white w-full sm:max-w-lg max-h-[90vh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-8 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-rose-50/50 via-white to-purple-50/30">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-rose-100/70 text-rose-600 flex items-center justify-center">
              <Droplet className="w-4 h-4 fill-rose-500" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">
                Log Flow & Symptoms
              </h2>
              <p className="text-xs text-gray-500 flex items-center gap-1 font-medium">
                <Calendar className="w-3 h-3 text-gray-400" />
                {new Date(targetDate + 'T00:00:00').toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* 1. Menstrual Flow Section */}
          <section>
            <label className="text-xs font-bold uppercase tracking-wider text-gray-500 block mb-2.5">
              Period Flow
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {flowOptions.map((opt) => {
                const active = flow === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFlow(opt.id)}
                    className={`py-2 px-1 rounded-xl flex flex-col items-center justify-center gap-1 transition-all border ${
                      active
                        ? 'bg-rose-500 text-white border-rose-500 shadow-sm font-semibold'
                        : 'bg-gray-50 text-gray-700 border-gray-200/70 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-0.5">
                      {opt.drops === 0 ? (
                        <span className="text-xs opacity-60">—</span>
                      ) : (
                        Array.from({ length: opt.drops }).map((_, i) => (
                          <Droplet
                            key={i}
                            className={`w-3 h-3 ${active ? 'fill-white text-white' : 'fill-rose-400 text-rose-400'}`}
                          />
                        ))
                      )}
                    </div>
                    <span className="text-[11px]">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Mood Multi-Select */}
          <section>
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Today's Mood
              </label>
              <span className="text-[11px] text-gray-400">Select multiple</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {moodOptions.map((m) => {
                const active = moods.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleMood(m.id)}
                    className={`py-1.5 px-3 rounded-full text-xs flex items-center gap-1.5 transition-all border ${
                      active
                        ? 'bg-[#EDE9FE] text-purple-900 border-purple-300 font-bold shadow-2xs'
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <span>{m.emoji}</span>
                    <span>{m.label}</span>
                    {active && <Check className="w-3 h-3 text-purple-700" />}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Physical Symptoms Multi-Select */}
          <section>
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Physical Symptoms
              </label>
              <span className="text-[11px] text-gray-400">Select multiple</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {symptomOptions.map((s) => {
                const active = symptoms.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleSymptom(s.id)}
                    className={`py-1.5 px-3 rounded-full text-xs flex items-center gap-1.5 transition-all border ${
                      active
                        ? 'bg-[#F8E8EE] text-rose-900 border-rose-300 font-bold shadow-2xs'
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <span>{s.emoji}</span>
                    <span>{s.label}</span>
                    {active && <Check className="w-3 h-3 text-rose-600" />}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. Cervical Fluid & Basal Body Temp (BBT) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-500 block mb-1.5">
                Cervical Fluid
              </label>
              <select
                value={discharge}
                onChange={(e) => setDischarge(e.target.value)}
                className="w-full text-xs py-2 px-3 rounded-xl border border-gray-200 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-rose-400"
              >
                <option value="">None / Not recorded</option>
                {dischargeOptions.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1">
                  <Thermometer className="w-3 h-3 text-rose-500" />
                  Basal Body Temp
                </label>
                <div className="flex items-center text-[10px] font-bold border border-gray-200 rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setBbtUnit('F')}
                    className={`px-1.5 py-0.5 ${bbtUnit === 'F' ? 'bg-rose-500 text-white' : 'bg-gray-100 text-gray-600'}`}
                  >
                    °F
                  </button>
                  <button
                    type="button"
                    onClick={() => setBbtUnit('C')}
                    className={`px-1.5 py-0.5 ${bbtUnit === 'C' ? 'bg-rose-500 text-white' : 'bg-gray-100 text-gray-600'}`}
                  >
                    °C
                  </button>
                </div>
              </div>
              <input
                type="number"
                step="0.01"
                placeholder={bbtUnit === 'F' ? 'e.g. 97.80' : 'e.g. 36.55'}
                value={bbt}
                onChange={(e) => setBbt(e.target.value)}
                className="w-full text-xs py-2 px-3 rounded-xl border border-gray-200 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-rose-400"
              />
            </div>
          </div>

          {/* 5. Intimacy & Ovulation Test */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-500 block mb-1.5">
                Intimacy
              </label>
              <select
                value={sexualActivity}
                onChange={(e) => setSexualActivity(e.target.value)}
                className="w-full text-xs py-2 px-3 rounded-xl border border-gray-200 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-rose-400"
              >
                <option value="none">None</option>
                <option value="protected">Protected</option>
                <option value="unprotected">Unprotected</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gray-500 block mb-1.5">
                LH / Ovulation Test
              </label>
              <select
                value={ovulationTest}
                onChange={(e) => setOvulationTest(e.target.value)}
                className="w-full text-xs py-2 px-3 rounded-xl border border-gray-200 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-rose-400"
              >
                <option value="not_taken">Not Taken</option>
                <option value="negative">Negative</option>
                <option value="positive">Positive (LH Surge)</option>
              </select>
            </div>
          </div>

          {/* 6. Quick Note */}
          <section>
            <label className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1 mb-1.5">
              <MessageSquare className="w-3 h-3 text-gray-400" />
              Daily Journal & Notes
            </label>
            <textarea
              rows={2}
              placeholder="How are you feeling? Any observations, cravings, or tea remedies?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full text-xs p-3 rounded-xl border border-gray-200 bg-white text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-rose-400 resize-none"
            />
          </section>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleDelete}
            className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
            title="Clear day log"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={handleSave}
              className="px-6 py-2.5 rounded-xl text-xs font-bold bg-rose-500 hover:bg-rose-600 text-white shadow-md shadow-rose-200 active:scale-95 transition-all flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Save Entry</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
