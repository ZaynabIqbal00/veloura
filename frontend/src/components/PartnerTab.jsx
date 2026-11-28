import React, { useState, useEffect } from 'react';
import { 
  Users, Copy, Check, Shield, Eye, RefreshCw, Smartphone, Heart, Sparkles, MessageCircle, AlertCircle 
} from 'lucide-react';
import { fetchProfile, saveProfile, fetchPartnerView } from '../api';

export default function PartnerTab() {
  const [profile, setProfile] = useState(null);
  const [partnerData, setPartnerData] = useState(null);
  const [copied, setCopied] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const prof = await fetchProfile();
      setProfile(prof);
      const partner = await fetchPartnerView(prof.partner_code || 'VEL782');
      setPartnerData(partner);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleToggle(key, currentVal) {
    const newVal = !currentVal;
    try {
      const updated = await saveProfile({ [key]: newVal });
      setProfile(updated);
      const partner = await fetchPartnerView(updated.partner_code || 'VEL782');
      setPartnerData(partner);
    } catch (err) {
      console.error(err);
    }
  }

  function handleCopyCode() {
    if (!profile?.partner_code) return;
    navigator.clipboard.writeText(profile.partner_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-4 space-y-4">
      {/* Intro Header */}
      <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-soft">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#EDE9FE] text-purple-700 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">
              Granular Partner Sync
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Empathetic connection without sacrificing your intimacy privacy.
            </p>
          </div>
        </div>

        {/* 6-Digit Pairing Code Box */}
        <div className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-purple-50 via-rose-50 to-amber-50 border border-purple-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-purple-600 block">
              Your 6-Digit Partner Code
            </span>
            <div className="text-2xl font-mono font-extrabold tracking-widest text-gray-900 mt-0.5">
              {profile?.partner_code || 'VEL782'}
            </div>
          </div>

          <button
            onClick={handleCopyCode}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-gray-50 text-gray-800 text-xs font-bold border border-purple-200/80 shadow-2xs flex items-center gap-1.5 transition-all active:scale-95"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>
      </div>

      {/* Granular Permission Toggles */}
      <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-soft space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
            Sharing Permissions
          </h3>
          <span className="text-[11px] text-gray-400 font-medium">You hold complete control</span>
        </div>

        {/* Toggle 1: Phase & Mood Tips */}
        <div className="flex items-center justify-between py-1">
          <div className="pr-4">
            <h4 className="text-xs font-bold text-gray-900">
              Share Cycle Phase & Support Tips
            </h4>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Allows partner to see whether you are in your Menstrual, Follicular, Ovulatory, or Luteal phase, with gentle guidance on how to support you.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleToggle('partner_share_phase', profile?.partner_share_phase)}
            className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 shrink-0 ${
              profile?.partner_share_phase ? 'bg-purple-600' : 'bg-gray-300'
            }`}
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                profile?.partner_share_phase ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Toggle 2: Daily Moods */}
        <div className="flex items-center justify-between py-1 border-t border-gray-100 pt-3">
          <div className="pr-4">
            <h4 className="text-xs font-bold text-gray-900">
              Share General Mood Tags
            </h4>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Shares emotional sentiment (e.g., "Calm", "Reflective", "Low Energy") so your partner can meet your emotional tone with kindness.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleToggle('partner_share_mood', profile?.partner_share_mood)}
            className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 shrink-0 ${
              profile?.partner_share_mood ? 'bg-purple-600' : 'bg-gray-300'
            }`}
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                profile?.partner_share_mood ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Toggle 3: Detailed Physical Symptoms (Defaults to OFF!) */}
        <div className="flex items-center justify-between py-1 border-t border-gray-100 pt-3">
          <div className="pr-4">
            <div className="flex items-center gap-1.5">
              <h4 className="text-xs font-bold text-gray-900">
                Share Detailed Physical Symptoms
              </h4>
              <span className="text-[9px] uppercase font-extrabold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">
                Off by Default
              </span>
            </div>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Keeps cramping, bleeding intensity, cervical fluid, and BBT strictly private on your device unless you choose to share them.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleToggle('partner_share_symptoms', profile?.partner_share_symptoms)}
            className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 shrink-0 ${
              profile?.partner_share_symptoms ? 'bg-purple-600' : 'bg-gray-300'
            }`}
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                profile?.partner_share_symptoms ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Live Partner Preview Card */}
      <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-soft space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-600">
            <Eye className="w-4 h-4 text-purple-600" />
            <span>Live Partner Preview</span>
          </div>
          <span className="text-[10px] bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full font-bold">
            Simulated Phone View
          </span>
        </div>

        {/* Mockup Phone Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#FAFAFA] to-white border border-gray-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center font-bold text-xs">
                V
              </div>
              <span className="text-xs font-bold text-gray-800">
                Veloura Partner Care
              </span>
            </div>
            <span className="text-[10px] text-gray-400 font-mono">
              Sync Code: {profile?.partner_code || 'VEL782'}
            </span>
          </div>

          {/* Phase card */}
          {partnerData?.permissions?.phase_shared ? (
            <div className="p-3.5 rounded-xl bg-purple-50/70 border border-purple-200/70 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-purple-900 uppercase tracking-wide">
                  Current Phase: {partnerData?.phase}
                </span>
                <span className="text-xs font-bold text-purple-700 bg-white px-2 py-0.5 rounded-md shadow-2xs">
                  Day {partnerData?.cycle_day}
                </span>
              </div>
              {partnerData?.guidance && (
                <div className="text-xs text-purple-950 space-y-1">
                  <p className="font-semibold text-purple-900">
                    {partnerData.guidance.headline}
                  </p>
                  <p className="text-purple-800/90 leading-relaxed text-[11px]">
                    "{partnerData.guidance.partner_tip}"
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-center text-xs text-gray-400">
              <Shield className="w-4 h-4 mx-auto mb-1 text-gray-300" />
              Cycle phase is currently shared privately
            </div>
          )}

          {/* Mood status */}
          <div className="text-xs">
            <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">
              Today's Mood Status
            </span>
            {partnerData?.permissions?.mood_shared ? (
              <div className="flex flex-wrap gap-1">
                {(partnerData.today_mood || ['Calm']).map((m, i) => (
                  <span key={i} className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200 text-[11px] font-medium capitalize">
                    {m}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-gray-400 italic text-[11px]">Hidden by user preference</span>
            )}
          </div>

          {/* Physical Symptoms */}
          <div className="text-xs">
            <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">
              Detailed Symptoms
            </span>
            {partnerData?.permissions?.symptoms_shared ? (
              <div className="flex flex-wrap gap-1">
                {(partnerData.today_symptoms || []).map((s, i) => (
                  <span key={i} className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-800 text-[11px] capitalize">
                    {s}
                  </span>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-1 text-[11px] text-gray-400 italic">
                <Shield className="w-3 h-3 text-emerald-600" />
                <span>Protected: Detailed physical symptoms kept private</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
