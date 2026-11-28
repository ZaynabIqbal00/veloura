import React, { useState } from 'react';
import { Sparkles, SlidersHorizontal, Lock, Heart, LogOut, ChevronDown, Check, User } from 'lucide-react';
import AnimalAvatar, { ANIMAL_AVATARS } from './AnimalAvatar';

export default function Header({ 
  profile, 
  onOpenOnboarding, 
  onOpenUpgrade, 
  onOpenProfile,
  onModeChange, 
  onAvatarSelect,
  onLogout 
}) {
  const [showAvatarMenu, setShowAvatarMenu] = useState(false);

  const modes = [
    { key: 'track', label: 'Track Cycle' },
    { key: 'ttc', label: 'Trying to Conceive' },
    { key: 'perimenopause', label: 'Perimenopause' },
  ];

  const currentMode = profile?.goal || profile?.mode || 'track';
  const isIrregular = profile?.cycle_type === 'irregular';
  const isPremium = Boolean(profile?.is_premium);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-100 transition-all">
      <div className="max-w-xl mx-auto px-4 py-3 flex flex-col gap-2.5">
        {/* Top row: Brand + Avatar Menu + Plus Badge + Settings */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {/* Clickable Animal Avatar that opens Avatar Switcher */}
            <div className="relative">
              <button
                onClick={onOpenProfile || (() => setShowAvatarMenu(!showAvatarMenu))}
                className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#F8E8EE] via-[#EDE9FE] to-[#E4EFE7] p-1 shadow-xs border border-rose-100 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
                title="View Profile & Companion Avatar"
              >
                <AnimalAvatar avatarId={profile?.avatar_id || 'bunny'} size="sm" animate={true} />
              </button>

              {/* Avatar Switcher Dropdown */}
              {showAvatarMenu && (
                <div className="absolute top-12 left-0 z-50 w-64 bg-white p-3 rounded-3xl border border-gray-150 shadow-xl animate-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-100 text-xs font-bold text-gray-800">
                    <span>Change Mascot Avatar</span>
                    <button
                      onClick={() => setShowAvatarMenu(false)}
                      className="text-gray-400 hover:text-gray-600 text-xs"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {ANIMAL_AVATARS.map((a) => {
                      const isCur = (profile?.avatar_id || 'bunny') === a.id;
                      return (
                        <button
                          key={a.id}
                          onClick={() => {
                            if (onAvatarSelect) onAvatarSelect(a.id);
                            setShowAvatarMenu(false);
                          }}
                          className={`p-1.5 rounded-2xl flex flex-col items-center border transition-all ${
                            isCur ? 'border-rose-500 bg-rose-50 shadow-2xs' : 'border-gray-100 hover:bg-gray-50'
                          }`}
                          title={a.name}
                        >
                          <AnimalAvatar avatarId={a.id} size="xs" animate={false} />
                        </button>
                      );
                    })}
                  </div>
                  {onLogout && (
                    <button
                      onClick={() => { setShowAvatarMenu(false); onLogout(); }}
                      className="w-full mt-3 pt-2 border-t border-gray-100 flex items-center justify-center gap-1.5 text-xs text-red-600 hover:text-red-700 font-semibold"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log Out of Account</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-xl font-serif font-black text-gray-900 tracking-tight leading-none">
                  Veloura
                </h1>
                {/* Veloura Plus / Free Pill */}
                {isPremium ? (
                  <button
                    onClick={onOpenUpgrade}
                    className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-amber-950 font-extrabold text-[10px] tracking-wider uppercase shadow-2xs flex items-center gap-1 hover:brightness-105 transition-all"
                  >
                    <Sparkles className="w-2.5 h-2.5 fill-amber-950" />
                    <span>Plus</span>
                  </button>
                ) : (
                  <button
                    onClick={onOpenUpgrade}
                    className="px-2 py-0.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-[10px] uppercase tracking-wider flex items-center gap-1 transition-colors"
                  >
                    <span>Upgrade</span>
                  </button>
                )}
              </div>
              <p 
                onClick={onOpenProfile}
                className="text-[11px] text-gray-500 font-medium cursor-pointer hover:text-rose-600 transition-colors"
                title="View Profile & Account"
              >
                {isIrregular ? (
                  <span className="text-amber-700 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                    PCOS & Irregular Rhythm Mode
                  </span>
                ) : (
                  `Hi, ${profile?.name?.split(' ')[0] || 'Friend'} ✨`
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {profile?.pin_enabled && (
              <span className="p-1.5 rounded-full bg-purple-50 text-purple-600 border border-purple-200" title="PIN Protected">
                <Lock className="w-3.5 h-3.5" />
              </span>
            )}
            <button
              onClick={onOpenProfile}
              className="p-2 rounded-xl text-gray-700 hover:text-gray-900 hover:bg-rose-50 active:scale-95 transition-all flex items-center gap-1.5 text-xs font-semibold border border-rose-200/80 bg-white shadow-xs"
              title="My Profile & Account"
            >
              <User className="w-3.5 h-3.5 text-rose-500" />
              <span>Profile</span>
            </button>
            <button
              onClick={onOpenOnboarding}
              className="p-2 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 active:scale-95 transition-all flex items-center gap-1 text-xs font-medium border border-gray-200/80 bg-white shadow-xs"
              title="Cycle Preferences"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Settings</span>
            </button>
          </div>
        </div>

        {/* Multi-stage Mode Selector Pill */}
        <div className="flex p-1 bg-gray-100/90 rounded-xl overflow-x-auto no-scrollbar gap-1 border border-gray-200/50">
          {modes.map((m) => {
            const active = currentMode === m.key;
            return (
              <button
                key={m.key}
                onClick={() => onModeChange(m.key)}
                className={`flex-1 min-w-[105px] py-1.5 px-2.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap text-center ${
                  active
                    ? 'bg-white text-gray-900 shadow-sm border border-gray-200/60 font-bold'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
