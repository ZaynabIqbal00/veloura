import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, Lock, Download, Upload, RotateCcw, Trash2, Check, AlertTriangle, KeyRound, HardDrive,
  LogOut, User, Sparkles, ChevronRight
} from 'lucide-react';
import AnimalAvatar from './AnimalAvatar';
import { fetchProfile, saveProfile, resetDemoData, wipeAllData, exportDataJson, importDataJson } from '../api';

export default function PrivacyTab({ user, onLogout, onOpenProfile, onDataReset, showToast }) {
  const [profile, setProfile] = useState(null);
  const [pinInput, setPinInput] = useState('');
  const [isSettingPin, setIsSettingPin] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const p = await fetchProfile();
      setProfile(p);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleTogglePin() {
    if (!profile?.pin_enabled) {
      setIsSettingPin(true);
    } else {
      // Disable PIN
      const updated = await saveProfile({ pin_enabled: false, pin_code: '' });
      setProfile(updated);
      showToast('PIN lock disabled');
    }
  }

  async function handleSavePin() {
    if (pinInput.length !== 4) {
      showToast('PIN must be exactly 4 digits');
      return;
    }
    const updated = await saveProfile({ pin_enabled: true, pin_code: pinInput });
    setProfile(updated);
    setIsSettingPin(false);
    setPinInput('');
    showToast('4-digit PIN lock activated');
  }

  async function handleExport() {
    try {
      const data = await exportDataJson();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `veloura-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Data exported successfully');
    } catch (err) {
      showToast('Export failed');
    }
  }

  async function handleImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      await importDataJson(json);
      showToast('Backup data imported successfully');
      if (onDataReset) onDataReset();
      loadProfile();
    } catch (err) {
      showToast('Invalid backup file');
    }
  }

  async function handleResetDemo() {
    if (!window.confirm('Reset to 3 months of realistic sample cycle & symptom data?')) return;
    setLoading(true);
    try {
      await resetDemoData();
      showToast('Demo data re-seeded with 3 full cycles');
      if (onDataReset) onDataReset();
      loadProfile();
    } catch (err) {
      showToast('Reset failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleWipe() {
    if (!window.confirm('Are you sure you want to permanently delete all cycle logs and personal settings? This cannot be undone.')) return;
    setLoading(true);
    try {
      await wipeAllData();
      showToast('All personal logs and settings permanently erased');
      if (onDataReset) onDataReset();
      loadProfile();
    } catch (err) {
      showToast('Wipe failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-4 space-y-4">
      {/* Account Profile & Log Out Card */}
      <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-soft space-y-3.5">
        <div className="flex items-center justify-between">
          <div 
            onClick={onOpenProfile}
            className="flex items-center gap-3 cursor-pointer group"
            title="Click to view full profile"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#F8E8EE] via-[#EDE9FE] to-[#E4EFE7] p-1.5 shadow-xs border border-rose-100 flex items-center justify-center group-hover:scale-105 transition-transform">
              <AnimalAvatar avatarId={user?.avatar_id || profile?.avatar_id || 'bunny'} size="sm" animate={true} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-gray-900 group-hover:text-rose-600 transition-colors">
                  {user?.name || profile?.name || 'Veloura User'}
                </h2>
                {Boolean(user?.is_premium || profile?.is_premium) ? (
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-extrabold flex items-center gap-0.5 shadow-2xs">
                    <Sparkles className="w-2.5 h-2.5 text-amber-600 fill-amber-500" />
                    Plus
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-semibold">
                    Free
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 font-medium">
                {user?.email || profile?.email || 'local@veloura.db'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenProfile && (
              <button
                onClick={onOpenProfile}
                className="px-3 py-1.5 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 text-xs font-semibold transition-colors flex items-center gap-1"
                title="View Account Details"
              >
                <span>Profile</span>
                <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
              </button>
            )}
            {onLogout && (
              <button
                onClick={() => {
                  if (window.confirm('Are you sure you want to log out of your account?')) {
                    onLogout();
                  }
                }}
                className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1.5 transition-colors active:scale-95 shadow-2xs"
                title="Log Out of Veloura"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-600" />
                <span>Log Out</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Privacy Manifesto Card */}
      <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-soft space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100/70 text-emerald-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">
              Privacy First & Forever
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Zero cloud tracking. Zero advertising IDs. Zero data selling.
            </p>
          </div>
        </div>

        <p className="text-xs text-gray-600 leading-relaxed bg-emerald-50/60 p-3.5 rounded-2xl border border-emerald-100/80">
          Unlike commercial apps that sell reproductive data to data brokers or lock your own insights behind monthly subscriptions, 
          <strong> Veloura stores all records inside your local database and browser storage.</strong> No third party ever has access to your biological health journal.
        </p>
      </div>

      {/* App PIN Lock Settings */}
      <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-soft space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-gray-900">
                4-Digit PIN Lock
              </h3>
              <p className="text-[11px] text-gray-500">
                Require a passcode to view the app on this device
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleTogglePin}
            className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 shrink-0 ${
              profile?.pin_enabled ? 'bg-purple-600' : 'bg-gray-300'
            }`}
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                profile?.pin_enabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Set PIN Form */}
        {isSettingPin && (
          <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2 animate-in fade-in">
            <input
              type="password"
              maxLength={4}
              placeholder="Enter 4 digits"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
              className="w-36 text-center text-sm font-mono tracking-widest py-2 px-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
            <button
              onClick={handleSavePin}
              disabled={pinInput.length !== 4}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs font-bold transition-colors"
            >
              Set PIN
            </button>
            <button
              onClick={() => setIsSettingPin(false)}
              className="px-3 py-2 rounded-xl text-gray-500 hover:bg-gray-100 text-xs font-medium"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Backup & Data Portability */}
      <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-soft space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
          Data Portability & Backup
        </h3>
        <p className="text-xs text-gray-600 leading-snug">
          Export your cycle history as a standard JSON file or restore from a previous backup.
        </p>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            onClick={handleExport}
            className="p-3 rounded-2xl border border-gray-200 hover:bg-gray-50 text-gray-800 text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-colors shadow-2xs"
          >
            <Download className="w-4 h-4 text-purple-600" />
            <span>Export JSON</span>
          </button>

          <label className="p-3 rounded-2xl border border-gray-200 hover:bg-gray-50 text-gray-800 text-xs font-bold flex flex-col items-center justify-center gap-1.5 transition-colors shadow-2xs cursor-pointer">
            <Upload className="w-4 h-4 text-emerald-600" />
            <span>Import Backup</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Demo Data & Danger Zone */}
      <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-soft space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
          Data Management
        </h3>

        <div className="space-y-2.5">
          <button
            onClick={handleResetDemo}
            disabled={loading}
            className="w-full p-3.5 rounded-2xl border border-rose-200 bg-rose-50/50 hover:bg-rose-100/60 text-rose-800 text-xs font-bold flex items-center justify-between transition-colors"
          >
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-rose-600" />
              <span>Reset 3-Month Demo Data</span>
            </div>
            <span className="text-[10px] bg-rose-200/60 text-rose-900 px-2 py-0.5 rounded-md">
              Instant Rich Preview
            </span>
          </button>

          <button
            onClick={handleWipe}
            disabled={loading}
            className="w-full p-3.5 rounded-2xl border border-red-200 bg-white hover:bg-red-50 text-red-600 text-xs font-bold flex items-center justify-between transition-colors"
          >
            <div className="flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-red-500" />
              <span>Wipe All Data</span>
            </div>
            <span className="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded-md">
              Fresh Blank Slate
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
