import React, { useState } from 'react';
import { 
  X, User, Mail, ShieldCheck, Sparkles, LogOut, SlidersHorizontal, 
  Calendar, Heart, Check, ChevronRight, Edit3 
} from 'lucide-react';
import AnimalAvatar, { ANIMAL_AVATARS } from './AnimalAvatar';

export default function ProfileModal({
  isOpen,
  onClose,
  user,
  onAvatarSelect,
  onOpenEditCycle,
  onOpenUpgrade,
  onLogout
}) {
  const [showAvatarGrid, setShowAvatarGrid] = useState(false);

  if (!isOpen) return null;

  const isPremium = Boolean(user?.is_premium);
  const isIrregular = user?.cycle_type === 'irregular';
  const currentAvatarId = user?.avatar_id || 'bunny';

  function getGoalLabel(goal) {
    switch (goal) {
      case 'ttc':
        return 'Trying to Conceive';
      case 'perimenopause':
        return 'Perimenopause Tracking';
      case 'track':
      default:
        return 'Cycle & Period Tracking';
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div 
        className="bg-white max-w-md w-full rounded-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 pt-5 pb-3 border-b border-gray-100 flex items-center justify-between shrink-0 bg-[#FAF9F6]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold font-serif text-gray-900 tracking-tight">
              My Profile & Account
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* User Hero Banner */}
          <div className="flex flex-col items-center text-center p-5 rounded-3xl bg-gradient-to-b from-[#F8E8EE]/70 via-[#FAFAFA] to-[#EDE9FE]/50 border border-rose-100/70 shadow-xs">
            <div className="relative mb-3">
              <div className="w-20 h-20 rounded-3xl bg-white p-2 shadow-soft border border-rose-100 flex items-center justify-center">
                <AnimalAvatar avatarId={currentAvatarId} size="lg" animate={true} />
              </div>
              <button
                onClick={() => setShowAvatarGrid(!showAvatarGrid)}
                className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-full bg-[#1B3B2B] text-white text-[10px] font-bold shadow-xs hover:bg-[#142D21] transition-colors flex items-center gap-1"
                title="Change Avatar"
              >
                <Edit3 className="w-2.5 h-2.5" />
                <span>Avatar</span>
              </button>
            </div>

            <h3 className="text-lg font-bold text-gray-900">
              {user?.name || 'Veloura User'}
            </h3>
            <p className="text-xs text-gray-500 font-medium mt-0.5 flex items-center gap-1">
              <Mail className="w-3 h-3 text-gray-400" />
              <span>{user?.email || 'local@veloura.db'}</span>
            </p>

            {/* Membership Badge */}
            <div className="mt-3">
              {isPremium ? (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-900 border border-amber-300 text-xs font-bold shadow-2xs">
                  <Sparkles className="w-3 h-3 text-amber-600 fill-amber-500" />
                  <span>Veloura Plus Member</span>
                </span>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600 text-xs font-semibold">
                    Free Plan
                  </span>
                  <button
                    onClick={() => {
                      onClose();
                      if (onOpenUpgrade) onOpenUpgrade();
                    }}
                    className="px-2.5 py-0.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200 transition-colors flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3 text-rose-500" />
                    <span>Upgrade</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Change Avatar Grid Dropdown */}
          {showAvatarGrid && (
            <div className="p-4 rounded-3xl bg-gray-50 border border-gray-200/70 animate-in fade-in duration-150 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-gray-800">
                <span>Choose Your Companion Avatar</span>
                <span className="text-[11px] text-gray-500 font-normal">8 cute mascots</span>
              </div>
              <div className="grid grid-cols-4 gap-2 pt-1">
                {ANIMAL_AVATARS.map((a) => {
                  const isCur = currentAvatarId === a.id;
                  return (
                    <button
                      key={a.id}
                      onClick={() => {
                        if (onAvatarSelect) onAvatarSelect(a.id);
                        setShowAvatarGrid(false);
                      }}
                      className={`p-2 rounded-2xl flex flex-col items-center border transition-all ${
                        isCur
                          ? 'border-[#1B3B2B] bg-[#1B3B2B]/5 shadow-xs'
                          : 'border-gray-200 bg-white hover:bg-gray-100'
                      }`}
                    >
                      <AnimalAvatar avatarId={a.id} size="xs" animate={false} />
                      <span className="text-[10px] text-gray-700 font-medium mt-1 truncate max-w-[55px]">
                        {a.name.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Biological Cycle Details Card */}
          <div className="p-4 rounded-3xl bg-white border border-gray-150 shadow-soft space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
                  <Calendar className="w-3.5 h-3.5" />
                </div>
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Cycle & Health Profile
                </h4>
              </div>
              <button
                onClick={() => {
                  onClose();
                  if (onOpenEditCycle) onOpenEditCycle();
                }}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1"
              >
                <span>Edit</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-2xl bg-gray-50 border border-gray-100">
                <span className="text-[10px] uppercase font-bold text-gray-400 block">Cycle Length</span>
                <span className="text-sm font-bold text-gray-800">{user?.cycle_length || 28} Days</span>
              </div>
              <div className="p-2.5 rounded-2xl bg-gray-50 border border-gray-100">
                <span className="text-[10px] uppercase font-bold text-gray-400 block">Period Duration</span>
                <span className="text-sm font-bold text-gray-800">{user?.period_length || 5} Days</span>
              </div>
              <div className="p-2.5 rounded-2xl bg-gray-50 border border-gray-100">
                <span className="text-[10px] uppercase font-bold text-gray-400 block">Cycle Rhythm</span>
                <span className={`text-xs font-bold ${isIrregular ? 'text-amber-700' : 'text-emerald-700'}`}>
                  {isIrregular ? 'Irregular / PCOS Mode' : 'Regular Rhythm'}
                </span>
              </div>
              <div className="p-2.5 rounded-2xl bg-gray-50 border border-gray-100">
                <span className="text-[10px] uppercase font-bold text-gray-400 block">Current Goal</span>
                <span className="text-xs font-bold text-gray-800 truncate block">
                  {getGoalLabel(user?.goal)}
                </span>
              </div>
            </div>
          </div>

          {/* Privacy & Storage Guarantee */}
          <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-[11px] text-emerald-800 flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>100% Local Privacy: Data is saved only in your local SQLite <code className="bg-emerald-100/80 px-1 py-0.5 rounded text-[10px]">veloura.db</code>.</span>
          </div>

          {/* Prominent Log Out of Account Button */}
          <div className="pt-2">
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to log out of your account?')) {
                  onClose();
                  if (onLogout) onLogout();
                }
              }}
              className="w-full py-3.5 px-4 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center justify-center gap-2 active:scale-98 transition-all shadow-xs"
            >
              <LogOut className="w-4 h-4 text-rose-600" />
              <span>Log Out of Account</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
