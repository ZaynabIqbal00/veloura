import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine 
} from 'recharts';
import { 
  Sparkles, FileText, CheckCircle2, TrendingUp, AlertCircle, Heart, Zap, Shield, ArrowUpRight, BookOpen, Stethoscope, ChevronRight 
} from 'lucide-react';
import { fetchInsights } from '../api';

export default function InsightsTab({ onOpenDoctorReport, onOpenConditionChecker, onOpenWellnessLibrary, onOpenUpgrade }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const insights = await fetchInsights();
      setData(insights);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-xl mx-auto px-4 py-8 flex flex-col items-center justify-center text-gray-400">
        <Sparkles className="w-8 h-8 text-rose-400 animate-spin mb-2" />
        <p className="text-xs">Analyzing cycle patterns & biological data...</p>
      </div>
    );
  }

  const {
    cycle_history = [],
    avg_cycle_length = 28,
    avg_period_length = 5,
    symptoms = [],
    moods = [],
    bbt_trend = [],
    patterns = [],
    is_premium = false,
  } = data || {};

  return (
    <div className="max-w-xl mx-auto px-4 py-4 space-y-4">
      {/* 100% Free Guarantee & Unlocked Banner */}
      <div className="p-4 rounded-3xl bg-gradient-to-r from-[#F8E8EE] via-[#EDE9FE] to-[#E4EFE7] border border-rose-100 shadow-soft flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white shadow-xs flex items-center justify-center text-rose-500 shrink-0">
            <Sparkles className="w-5 h-5 fill-rose-500" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-gray-900 tracking-tight flex items-center gap-1.5">
              Evidence-Based Insights & Patterns
              <span className="px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 text-[10px] uppercase font-bold">
                100% Private
              </span>
            </h3>
            <p className="text-[11px] text-gray-600 mt-0.5 leading-snug">
              Other cycle apps lock historical analysis behind fees. Veloura provides your pattern detection locally and securely.
            </p>
          </div>
        </div>
      </div>

      {/* Signature Feature Grid: Condition Checker & Wellness Library */}
      <div className="grid grid-cols-2 gap-3">
        {/* Card 1: PCOS & Endometriosis Self-Assessment */}
        <div
          onClick={onOpenConditionChecker}
          className="p-4 rounded-3xl bg-white border border-purple-100 hover:border-purple-300 shadow-soft hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group active:scale-98"
        >
          <div>
            <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center mb-2">
              <Stethoscope className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-purple-600 block">
              Clinical Screener
            </span>
            <h4 className="text-xs font-bold text-gray-900 mt-0.5 group-hover:text-purple-900 transition-colors">
              PCOS & Endo Check
            </h4>
            <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">
              Evidence-based risk evaluation for your OB/GYN consultation.
            </p>
          </div>
          <div className="mt-3 flex items-center gap-1 text-[11px] font-bold text-purple-600">
            <span>Start quiz</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Card 2: Expert Wellness & Audio Library */}
        <div
          onClick={onOpenWellnessLibrary}
          className="p-4 rounded-3xl bg-white border border-emerald-100 hover:border-emerald-300 shadow-soft hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group active:scale-98"
        >
          <div>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-2">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 block">
              Audio & Guides
            </span>
            <h4 className="text-xs font-bold text-gray-900 mt-0.5 group-hover:text-emerald-900 transition-colors">
              Wellness Library
            </h4>
            <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">
              Phase-synced nutrition, workouts, and hormonal science.
            </p>
          </div>
          <div className="mt-3 flex items-center gap-1 text-[11px] font-bold text-emerald-600">
            <span>Explore guides</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      {/* Doctor Report CTA Banner */}
      <div className="p-4 rounded-3xl bg-white border border-gray-100 shadow-soft flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase font-bold tracking-wider text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">
              Clinical Summary
            </span>
            {is_premium ? (
              <span className="text-[10px] uppercase font-extrabold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">
                Full 6-Month Report
              </span>
            ) : (
              <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 rounded bg-gray-100 text-gray-600">
                3-Month Preview
              </span>
            )}
          </div>
          <h4 className="text-sm font-bold text-gray-900 mt-1">
            Generate Doctor Report
          </h4>
          <p className="text-xs text-gray-500 mt-0.5">
            A clean, printable medical synthesis ready for your OB/GYN visit.
          </p>
        </div>
        <button
          onClick={onOpenDoctorReport}
          className="shrink-0 px-4 py-2.5 rounded-2xl bg-gray-900 hover:bg-black text-white text-xs font-bold shadow-md active:scale-95 transition-all flex items-center gap-1.5"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>View Report</span>
        </button>
      </div>

      {/* Cycle Length History Chart */}
      <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-soft">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h4 className="text-sm font-bold text-gray-900">Cycle Length History</h4>
            <p className="text-xs text-gray-500">Days per menstrual cycle</p>
          </div>
          <div className="text-right">
            <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-lg border border-rose-100">
              Avg: {avg_cycle_length} Days
            </span>
          </div>
        </div>

        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={cycle_history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="cycle" tick={{ fontSize: 10, fill: '#9CA3AF' }} />
              <YAxis domain={['dataMin - 3', 'dataMax + 3']} tick={{ fontSize: 10, fill: '#9CA3AF' }} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1F2937', borderRadius: '12px', color: '#fff', fontSize: '11px', border: 'none' }}
                formatter={(val) => [`${val} days`, 'Cycle Length']}
              />
              <ReferenceLine y={avg_cycle_length} stroke="#F43F5E" strokeDasharray="3 3" label={{ value: 'Avg', fill: '#F43F5E', fontSize: 10 }} />
              <Bar dataKey="length" fill="#FB7185" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Basal Body Temperature Biphasic Chart */}
      {bbt_trend && bbt_trend.length > 0 && (
        <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-soft">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h4 className="text-sm font-bold text-gray-900">BBT Thermal Shift Curve</h4>
              <p className="text-xs text-gray-500">Biphasic ovulatory temperature tracking (°F)</p>
            </div>
            <span className="text-[11px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-lg border border-purple-200">
              Biphasic Progesterone Curve
            </span>
          </div>

          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={bbt_trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="bbtGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A78BFA" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#A78BFA" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 9, fill: '#9CA3AF' }}
                  tickFormatter={(val) => val.slice(5)} 
                />
                <YAxis domain={['dataMin - 0.2', 'dataMax + 0.2']} tick={{ fontSize: 10, fill: '#9CA3AF' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', borderRadius: '12px', color: '#fff', fontSize: '11px', border: 'none' }}
                  formatter={(val) => [`${val}°F`, 'BBT']}
                />
                <Area type="monotone" dataKey="bbt" stroke="#7C3AED" strokeWidth={2.5} fillOpacity={1} fill="url(#bbtGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Top Logged Symptoms Chart */}
      {symptoms && symptoms.length > 0 && (
        <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-soft">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 className="text-sm font-bold text-gray-900">Recurring Symptom Frequency</h4>
              <p className="text-xs text-gray-500">Most logged symptoms across recent cycles</p>
            </div>
          </div>

          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={symptoms} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                <XAxis type="number" tick={{ fontSize: 10, fill: '#9CA3AF' }} allowDecimals={false} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: '#374151' }} width={85} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', borderRadius: '12px', color: '#fff', fontSize: '11px', border: 'none' }}
                  formatter={(val) => [`${val} times logged`, 'Count']}
                />
                <Bar dataKey="count" fill="#34D399" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Automatic Pattern Detection Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
            Automatic Pattern Detection
          </h4>
          <span className="text-[11px] font-medium text-emerald-600 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Biological Signals
          </span>
        </div>

        {patterns.map((p) => (
          <div
            key={p.id}
            className="p-4 rounded-3xl bg-white border border-gray-100 shadow-soft hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200/60">
                {p.tag}
              </span>
              <span className="text-[11px] font-bold text-gray-500">
                {p.confidence}
              </span>
            </div>
            <h5 className="text-sm font-bold text-gray-900">
              {p.title}
            </h5>
            <p className="text-xs text-gray-600 mt-1 leading-relaxed">
              {p.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
