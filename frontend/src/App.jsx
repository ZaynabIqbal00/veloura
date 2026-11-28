import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Droplet, Plus, Calendar, FileText, CheckCircle2, Heart, Moon, Zap, Shield, ChevronRight, Lock, Bot 
} from 'lucide-react';
import Header from './components/Header';
import BottomNav from './components/BottomNav';
import CycleRing from './components/CycleRing';
import PhaseCards from './components/PhaseCards';
import LogModal from './components/LogModal';
import CalendarTab from './components/CalendarTab';
import InsightsTab from './components/InsightsTab';
import HealthAssistantTab from './components/HealthAssistantTab';
import DoctorReportModal from './components/DoctorReportModal';
import ConditionCheckerModal from './components/ConditionCheckerModal';
import WellnessLibraryModal from './components/WellnessLibraryModal';
import VelouraPlusModal from './components/VelouraPlusModal';
import PartnerTab from './components/PartnerTab';
import PrivacyTab from './components/PrivacyTab';
import PinLockModal from './components/PinLockModal';
import OnboardingModal from './components/OnboardingModal';
import AuthScreen from './components/AuthScreen';
import PersonalizationWizard from './components/PersonalizationWizard';
import MascotCompanion from './components/MascotCompanion';
import ProfileModal from './components/ProfileModal';
import Toast from './components/Toast';

import { 
  fetchDashboard, fetchProfile, saveProfile, getStoredUser, setStoredUser, apiLogout 
} from './api';
import { formatDate } from './utils/cycleCalculations';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isPersonalizing, setIsPersonalizing] = useState(false);
  const [activeTab, setActiveTab] = useState('today');
  const [dashboardData, setDashboardData] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Micro-animation trigger for mascot
  const [mascotBouncing, setMascotBouncing] = useState(false);

  // Modals state
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [logDate, setLogDate] = useState(formatDate(new Date()));
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isDoctorReportOpen, setIsDoctorReportOpen] = useState(false);
  const [isPlusModalOpen, setIsPlusModalOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isConditionCheckerOpen, setIsConditionCheckerOpen] = useState(false);
  const [isWellnessLibraryOpen, setIsWellnessLibraryOpen] = useState(false);

  // PIN lock state
  const [isLocked, setIsLocked] = useState(false);

  // Toast state
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  useEffect(() => {
    checkInitialAuth();
  }, []);

  async function checkInitialAuth() {
    setLoading(true);
    const stored = getStoredUser();
    if (stored) {
      setCurrentUser(stored);
      await loadUserData(stored);
    } else {
      setLoading(false);
    }
  }

  async function loadUserData(userObj) {
    try {
      const prof = await fetchProfile();
      setProfile(prof);
      if (prof?.pin_enabled) {
        setIsLocked(true);
      }
      const dash = await fetchDashboard();
      setDashboardData(dash);
    } catch (err) {
      console.error('Error loading user data:', err);
    } finally {
      setLoading(false);
    }
  }

  async function refreshDashboard() {
    try {
      const dash = await fetchDashboard();
      setDashboardData(dash);
      const prof = await fetchProfile();
      setProfile(prof);
      setCurrentUser((prev) => ({ ...prev, ...prof }));
    } catch (err) {
      console.error(err);
    }
  }

  function showToast(msg) {
    setToastMessage(msg);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2400);
  }

  function handleAuthSuccess(user) {
    setCurrentUser(user);
    loadUserData(user);
    showToast(`Welcome back, ${user.name.split(' ')[0]}! 🌸`);
  }

  function handleStartPersonalization(user) {
    setCurrentUser(user);
    setIsPersonalizing(true);
  }

  function handlePersonalizationComplete(updatedUser) {
    setCurrentUser(updatedUser);
    setIsPersonalizing(false);
    loadUserData(updatedUser);
    showToast(`Personalized for ${updatedUser.name.split(' ')[0]}! ✨`);
  }

  function handleLogout() {
    apiLogout();
    setCurrentUser(null);
    setProfile(null);
    setDashboardData(null);
    setActiveTab('today');
    showToast('Logged out safely');
  }

  async function handleAvatarSelect(newAvatarId) {
    try {
      const updated = await saveProfile({ avatar_id: newAvatarId });
      setProfile(updated);
      setCurrentUser((prev) => ({ ...prev, avatar_id: newAvatarId }));
      showToast('Companion avatar updated! 🐾');
    } catch (err) {
      console.error(err);
    }
  }

  async function handleModeChange(newMode) {
    try {
      await saveProfile({ goal: newMode });
      refreshDashboard();
      showToast(`Switched to ${newMode === 'ttc' ? 'TTC' : newMode === 'perimenopause' ? 'Perimenopause' : 'Track'} mode`);
    } catch (err) {
      console.error(err);
    }
  }

  function handleOpenLoggerForToday() {
    setLogDate(formatDate(new Date()));
    setIsLogOpen(true);
  }

  function handleOpenLoggerForDate(dateStr) {
    setLogDate(dateStr);
    setIsLogOpen(true);
  }

  function handleLogSaved(logData) {
    refreshDashboard();
    // Trigger happy mascot bounce animation!
    setMascotBouncing(true);
    setTimeout(() => setMascotBouncing(false), 1200);
    showToast(logData.deleted ? 'Entry cleared' : 'Flow & symptoms saved ✓');
  }

  function handlePremiumToggled(newVal) {
    refreshDashboard();
    showToast(newVal ? '✨ Veloura Plus Activated!' : 'Free Tier Activated');
  }

  // 1. If not authenticated, show welcoming Auth Screen
  if (!loading && !currentUser && !isPersonalizing) {
    return (
      <AuthScreen
        onAuthSuccess={handleAuthSuccess}
        onStartPersonalization={handleStartPersonalization}
      />
    );
  }

  // 2. If new user in 4-step Personalization Wizard
  if (isPersonalizing) {
    return (
      <PersonalizationWizard
        user={currentUser}
        onComplete={handlePersonalizationComplete}
      />
    );
  }

  // 3. Loading state
  if (loading && !dashboardData) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex flex-col items-center justify-center p-6 text-center select-none">
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-[#F8E8EE] via-[#EDE9FE] to-[#E4EFE7] flex items-center justify-center shadow-md border border-rose-100 mb-4 animate-bounce">
          <span className="text-3xl font-serif font-black text-rose-500">V</span>
        </div>
        <h2 className="text-lg font-serif font-bold text-gray-900">
          Veloura
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          Loading your private health rhythm...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#1F2937] flex flex-col pb-24 select-none">
      {/* Toast Alert */}
      <Toast message={toastMessage} visible={toastVisible} />

      {/* PIN Lock Screen Modal */}
      <PinLockModal 
        isLocked={isLocked} 
        onUnlocked={() => setIsLocked(false)} 
      />

      {/* App Header */}
      <Header
        profile={profile || currentUser}
        onOpenOnboarding={() => setIsOnboardingOpen(true)}
        onOpenUpgrade={() => setIsPlusModalOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        onModeChange={handleModeChange}
        onAvatarSelect={handleAvatarSelect}
        onLogout={handleLogout}
      />

      {/* Main Container */}
      <main className="flex-1 w-full max-w-xl mx-auto">
        {/* TAB 1: TODAY DASHBOARD */}
        {activeTab === 'today' && (
          <div className="px-4 py-4 space-y-4 animate-in fade-in duration-200">
            {/* Cute Animated Mascot Companion Widget */}
            <MascotCompanion
              avatarId={profile?.avatar_id || currentUser?.avatar_id || 'bunny'}
              mascotQuote={dashboardData?.mascot_quote}
              phaseName={dashboardData?.phase || 'Follicular'}
              cycleDay={dashboardData?.cycle_day || 1}
              isBouncing={mascotBouncing}
              onOpenAssistant={() => setActiveTab('assistant')}
            />

            {/* Primary Interactive Cycle Ring */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-soft">
              <CycleRing 
                data={dashboardData} 
                onOpenLogger={handleOpenLoggerForToday} 
              />
            </div>

            {/* Primary Action Button: "Log Today's Flow & Symptoms" */}
            <div className="w-full">
              <button
                onClick={handleOpenLoggerForToday}
                className={`w-full py-3.5 px-5 rounded-2xl flex items-center justify-between shadow-md transition-all active:scale-98 ${
                  dashboardData?.today_logged
                    ? 'bg-gradient-to-r from-rose-500 to-rose-600 text-white shadow-rose-200'
                    : 'bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white shadow-rose-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                    <Droplet className="w-4 h-4 fill-white text-white" />
                  </div>
                  <div className="text-left">
                    <span className="text-xs font-bold block leading-tight">
                      {dashboardData?.today_logged ? "Today's Symptoms Logged" : "Log Today's Flow & Symptoms"}
                    </span>
                    <span className="text-[11px] text-white/80 font-medium">
                      {dashboardData?.today_logged ? "Tap to view or update your entry" : "Track flow, moods, BBT & discharge"}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-white/20 px-2.5 py-1 rounded-xl text-xs font-bold">
                  <span>{dashboardData?.today_logged ? 'Edit' : 'Log'}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </button>
            </div>

            {/* Today's Logged Summary Pill (if logged) */}
            {dashboardData?.today_logged && dashboardData?.today_log && (
              <div className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-2xs flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] uppercase font-bold text-gray-400">
                    Logged Today:
                  </span>
                  {dashboardData.today_log.flow && dashboardData.today_log.flow !== 'none' && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 font-semibold capitalize border border-rose-200">
                      Flow: {dashboardData.today_log.flow}
                    </span>
                  )}
                  {dashboardData.today_log.mood?.slice(0, 2).map((m) => (
                    <span key={m} className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-medium capitalize border border-purple-200">
                      {m.replace('_', ' ')}
                    </span>
                  ))}
                  {dashboardData.today_log.symptoms?.slice(0, 2).map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 font-medium capitalize border border-rose-200">
                      {s.replace('_', ' ')}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Daily Phase Cards */}
            <PhaseCards cards={dashboardData?.phase_cards || []} />

            {/* Quick Health Assistant Card */}
            <div 
              onClick={() => setActiveTab('assistant')}
              className="bg-gradient-to-r from-purple-900 to-indigo-900 text-white p-4 rounded-3xl shadow-soft flex items-center justify-between cursor-pointer hover:shadow-md transition-all active:scale-98"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center text-white shrink-0">
                  <Bot className="w-5 h-5 text-purple-200" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-purple-300">
                    Veloura AI Companion
                  </span>
                  <h4 className="text-xs font-bold mt-0.5">
                    Have questions about Day {dashboardData?.cycle_day || 1}?
                  </h4>
                  <p className="text-[11px] text-purple-200 mt-0.5">
                    Ask about fatigue, food recommendations, or ovulation.
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-purple-300 shrink-0" />
            </div>
          </div>
        )}

        {/* TAB 2: CALENDAR */}
        {activeTab === 'calendar' && (
          <CalendarTab onOpenLogForDate={handleOpenLoggerForDate} />
        )}

        {/* TAB 3: VELOURA HEALTH ASSISTANT (CHATBOT) */}
        {activeTab === 'assistant' && (
          <HealthAssistantTab
            user={profile || currentUser}
            dashboardData={dashboardData}
            onOpenUpgrade={() => setIsPlusModalOpen(true)}
          />
        )}

        {/* TAB 4: INSIGHTS & ANALYTICS */}
        {activeTab === 'insights' && (
          <InsightsTab 
            onOpenDoctorReport={() => setIsDoctorReportOpen(true)}
            onOpenConditionChecker={() => setIsConditionCheckerOpen(true)}
            onOpenWellnessLibrary={() => setIsWellnessLibraryOpen(true)}
            onOpenUpgrade={() => setIsPlusModalOpen(true)}
          />
        )}

        {/* TAB 5: PARTNER SYNC */}
        {activeTab === 'partner' && (
          <PartnerTab />
        )}

        {/* TAB 6: PRIVACY & DATA */}
        {activeTab === 'privacy' && (
          <PrivacyTab 
            user={profile || currentUser}
            onLogout={handleLogout}
            onOpenProfile={() => setIsProfileOpen(true)}
            onDataReset={refreshDashboard} 
            showToast={showToast} 
          />
        )}
      </main>

      {/* Slide-Up Flow & Symptom Logger Modal */}
      <LogModal
        isOpen={isLogOpen}
        onClose={() => setIsLogOpen(false)}
        dateStr={logDate}
        onSaved={handleLogSaved}
      />

      {/* Onboarding / Setup Modal */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        onComplete={() => {
          refreshDashboard();
          showToast('Cycle preferences updated');
        }}
      />

      {/* Doctor Summary Report Modal */}
      <DoctorReportModal
        isOpen={isDoctorReportOpen}
        onClose={() => setIsDoctorReportOpen(false)}
      />

      {/* Veloura Plus (Premium) Upgrade Modal */}
      <VelouraPlusModal
        isOpen={isPlusModalOpen}
        onClose={() => setIsPlusModalOpen(false)}
        isPremium={Boolean(profile?.is_premium || currentUser?.is_premium)}
        onPremiumToggled={handlePremiumToggled}
      />

      {/* Condition Symptom Checker Modal */}
      <ConditionCheckerModal
        isOpen={isConditionCheckerOpen}
        onClose={() => setIsConditionCheckerOpen(false)}
      />

      {/* Expert Wellness & Audio Library Modal */}
      <WellnessLibraryModal
        isOpen={isWellnessLibraryOpen}
        onClose={() => setIsWellnessLibraryOpen(false)}
      />

      {/* User Profile & Account Modal */}
      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        user={profile || currentUser}
        onAvatarSelect={handleAvatarSelect}
        onOpenEditCycle={() => setIsOnboardingOpen(true)}
        onOpenUpgrade={() => setIsPlusModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Bottom Sticky Navigation */}
      <BottomNav 
        activeTab={activeTab} 
        onSelectTab={setActiveTab} 
      />
    </div>
  );
}
