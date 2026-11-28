import React, { useState } from 'react';
import { X, Sparkles, Check, Lock, ShieldCheck, Heart, Bot, FileText, BookOpen, Users } from 'lucide-react';
import { apiTogglePremium } from '../api';

export default function VelouraPlusModal({ isOpen, onClose, isPremium, onPremiumToggled }) {
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  async function handleToggle() {
    setLoading(true);
    try {
      const res = await apiTogglePremium();
      if (onPremiumToggled) onPremiumToggled(res.is_premium);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const features = [
    {
      title: 'Unlimited AI Health Assistant',
      desc: '24/7 personalized chat with symptom context (Free preview: 3/day)',
      icon: Bot,
    },
    {
      title: 'PCOS & Endometriosis Symptom Checker',
      desc: 'Interactive step-by-step risk evaluation & doctor consultation guide',
      icon: Heart,
    },
    {
      title: 'Expert Wellness & Audio Library',
      desc: 'Phase-synced nutrition, hormonal workouts, and sleep sound sessions',
      icon: BookOpen,
    },
    {
      title: 'Full 6-Month Printable Doctor Report',
      desc: 'Complete medical report export for OB/GYN consultations',
      icon: FileText,
    },
    {
      title: 'Granular Partner Sync & Live View',
      desc: 'Pair with partner with custom symptom privacy filters',
      icon: Users,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div 
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Gold/Rose Gradient */}
        <div className="relative p-6 bg-gradient-to-tr from-[#F8E8EE] via-[#EDE9FE] to-[#FEF3C7] border-b border-rose-100 flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 to-yellow-500 text-white flex items-center justify-center shadow-md">
              <Sparkles className="w-5 h-5 fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-lg font-serif font-black text-gray-900 tracking-tight">
                  Veloura Plus
                </h2>
                <span className="text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 shadow-xs">
                  Premium
                </span>
              </div>
              <p className="text-xs text-gray-600 font-medium">
                The complete clinical & wellness companion suite.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/60 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feature List */}
        <div className="p-6 space-y-3.5 max-h-[60vh] overflow-y-auto">
          <div className="text-center pb-1">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Everything in Free, plus:
            </span>
          </div>

          {features.map((f, idx) => {
            const Icon = f.icon;
            return (
              <div
                key={idx}
                className="flex items-start gap-3 p-3 rounded-2xl bg-gray-50/70 border border-gray-100 hover:bg-gray-50 transition-colors"
              >
                <div className="w-8 h-8 rounded-xl bg-purple-100/70 text-purple-700 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-gray-900">
                    {f.title}
                  </h4>
                  <p className="text-[11px] text-gray-500 leading-relaxed mt-0.5">
                    {f.desc}
                  </p>
                </div>
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
              </div>
            );
          })}
        </div>

        {/* 1-Click Free Demo Premium Toggle Footer */}
        <div className="p-5 border-t border-gray-100 bg-gray-50/80 space-y-3">
          <button
            onClick={handleToggle}
            disabled={loading}
            className={`w-full py-3.5 px-4 rounded-2xl text-xs font-bold shadow-md transition-all active:scale-98 flex items-center justify-center gap-2 ${
              isPremium
                ? 'bg-gray-800 hover:bg-gray-900 text-white'
                : 'bg-gradient-to-r from-amber-500 via-rose-500 to-pink-500 hover:from-amber-600 hover:to-pink-600 text-white shadow-rose-200'
            }`}
          >
            <Sparkles className="w-4 h-4 fill-white" />
            <span>
              {isPremium
                ? 'Deactivate Plus (Switch Back to Free)'
                : 'Activate Free Demo Premium (1-Click)'}
            </span>
          </button>

          <p className="text-[11px] text-gray-400 text-center flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Zero payment or credit card required. Test all features freely.</span>
          </p>
        </div>
      </div>
    </div>
  );
}
