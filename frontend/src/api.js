// Unified API client with multi-user auth, session headers, and seamless localStorage fallback
import { calculateCycleState, formatDate, addDays, generateOfflineSampleData } from './utils/cycleCalculations';

const API_BASE = '/api';

let backendAvailable = null;

async function checkBackend() {
  if (backendAvailable !== null) return backendAvailable;
  try {
    const res = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(1500) });
    backendAvailable = res.ok;
  } catch (err) {
    backendAvailable = false;
  }
  return backendAvailable;
}

// ----------------- AUTH & USER SESSION -----------------
const AUTH_KEYS = {
  USER: 'veloura_auth_user',
  TOKEN: 'veloura_auth_token',
};

export function getStoredUser() {
  const raw = localStorage.getItem(AUTH_KEYS.USER);
  if (raw) {
    try { return JSON.parse(raw); } catch (e) {}
  }
  return null;
}

export function setStoredUser(user, token) {
  if (user) {
    localStorage.setItem(AUTH_KEYS.USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(AUTH_KEYS.USER);
  }
  if (token) {
    localStorage.setItem(AUTH_KEYS.TOKEN, token);
  } else if (!user) {
    localStorage.removeItem(AUTH_KEYS.TOKEN);
  }
}

function getAuthHeaders() {
  const user = getStoredUser();
  const token = localStorage.getItem(AUTH_KEYS.TOKEN) || '';
  return {
    'Content-Type': 'application/json',
    'x-user-id': user ? String(user.id) : '1',
    'Authorization': token ? `Bearer ${token}` : '',
  };
}

// ----------------- LOCAL STORAGE REPOSITORY (FALLBACK) -----------------
const STORAGE_KEYS = {
  PROFILE: 'veloura_profile',
  LOGS: 'veloura_logs',
  CHAT: 'veloura_chat',
};

function getLocalProfile() {
  const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
  if (raw) {
    try { return JSON.parse(raw); } catch (e) {}
  }
  const defaultLastPeriod = formatDate(addDays(new Date(), -12));
  const defaultProfile = {
    id: 1,
    name: 'Emma (Demo)',
    email: 'demo@veloura.app',
    avatar_id: 'bunny',
    is_premium: true,
    goal: 'track',
    mode: 'track',
    cycle_length: 28,
    period_length: 5,
    cycle_type: 'regular',
    last_period_date: defaultLastPeriod,
    onboarding_completed: true,
    pin_code: '',
    pin_enabled: false,
    partner_code: 'VEL782',
    partner_share_phase: true,
    partner_share_mood: true,
    partner_share_symptoms: false,
  };
  localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(defaultProfile));
  
  if (!localStorage.getItem(STORAGE_KEYS.LOGS)) {
    const sampleLogs = generateOfflineSampleData(defaultLastPeriod, 28, 5);
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(sampleLogs));
  }

  return defaultProfile;
}

function setLocalProfile(profile) {
  localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  // Keep stored user in sync
  const curUser = getStoredUser();
  if (curUser) {
    setStoredUser({ ...curUser, ...profile });
  }
}

function getLocalLogs() {
  const raw = localStorage.getItem(STORAGE_KEYS.LOGS);
  if (raw) {
    try { return JSON.parse(raw); } catch (e) {}
  }
  return {};
}

function setLocalLogs(logs) {
  localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
}

// ----------------- AUTH ENDPOINTS -----------------

export async function apiSignup(name, email, password) {
  const isOnline = await checkBackend();
  if (isOnline) {
    const res = await fetch(`${API_BASE}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Sign up failed');
    }
    const data = await res.json();
    setStoredUser(data.user, data.token);
    return data;
  }
  // Offline fallback user
  const newUser = {
    id: Date.now(),
    name,
    email,
    avatar_id: 'bunny',
    is_premium: false,
    goal: 'track',
    cycle_length: 28,
    period_length: 5,
    cycle_type: 'regular',
    last_period_date: formatDate(addDays(new Date(), -12)),
    onboarding_completed: false,
    partner_code: 'VEL' + Math.floor(100 + Math.random() * 900),
    partner_share_phase: true,
    partner_share_mood: true,
    partner_share_symptoms: false,
  };
  setStoredUser(newUser, 'offline_token');
  setLocalProfile(newUser);
  return { user: newUser, token: 'offline_token' };
}

export async function apiLogin(email, password) {
  const isOnline = await checkBackend();
  if (isOnline) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Invalid email or password');
    }
    const data = await res.json();
    setStoredUser(data.user, data.token);
    return data;
  }
  const cur = getLocalProfile();
  setStoredUser(cur, 'offline_token');
  return { user: cur, token: 'offline_token' };
}

export async function apiDemoLogin() {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/auth/demo`);
      if (res.ok) {
        const data = await res.json();
        setStoredUser(data.user, data.token);
        return data;
      }
    } catch (e) {
      backendAvailable = false;
    }
  }
  const demo = getLocalProfile();
  setStoredUser(demo, 'demo_token');
  return { user: demo, token: 'demo_token' };
}

export async function apiPersonalize(payload) {
  const isOnline = await checkBackend();
  if (isOnline) {
    const res = await fetch(`${API_BASE}/auth/personalize`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      setStoredUser(data.user);
      return data;
    }
  }
  const current = getLocalProfile();
  const updated = { ...current, ...payload, onboarding_completed: true };
  setLocalProfile(updated);
  setStoredUser(updated);
  return { status: 'success', user: updated };
}

export function apiLogout() {
  setStoredUser(null, null);
}

// ----------------- PROFILE & SETTINGS -----------------

export async function fetchProfile() {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/profile`, { headers: getAuthHeaders() });
      if (res.ok) return await res.json();
    } catch (e) {
      backendAvailable = false;
    }
  }
  return getLocalProfile();
}

export async function saveProfile(updates) {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/profile`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(updates),
      });
      if (res.ok) return await res.json();
    } catch (e) {
      backendAvailable = false;
    }
  }
  const current = getLocalProfile();
  const merged = { ...current, ...updates };
  setLocalProfile(merged);
  return merged;
}

export async function apiTogglePremium() {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/profile/premium-toggle`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      if (res.ok) return await res.json();
    } catch (e) {
      backendAvailable = false;
    }
  }
  const cur = getLocalProfile();
  const nextVal = !cur.is_premium;
  cur.is_premium = nextVal;
  setLocalProfile(cur);
  return { is_premium: nextVal, message: nextVal ? 'Veloura Plus activated!' : 'Free Tier activated' };
}

export async function verifyPin(pin) {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/verify-pin`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ pin }),
      });
      if (res.ok) return await res.json();
    } catch (e) {
      backendAvailable = false;
    }
  }
  const profile = getLocalProfile();
  if (!profile.pin_enabled) return { valid: true };
  return { valid: String(profile.pin_code).trim() === String(pin).trim() };
}

// ----------------- DASHBOARD & LOGS -----------------

export async function fetchDashboard() {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/dashboard`, { headers: getAuthHeaders() });
      if (res.ok) return await res.json();
    } catch (e) {
      backendAvailable = false;
    }
  }
  const profile = getLocalProfile();
  const logs = getLocalLogs();
  const state = calculateCycleState(profile);
  const todayStr = formatDate(new Date());
  const todayLog = logs[todayStr] || null;

  return {
    ...state,
    profile,
    today_logged: Boolean(todayLog),
    today_log: todayLog,
    mascot_quote: "I'm cheering for you today! Remember to drink plenty of water. 💧",
  };
}

export async function fetchLogForDate(dateStr) {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/logs/${dateStr}`, { headers: getAuthHeaders() });
      if (res.ok) return await res.json();
    } catch (e) {
      backendAvailable = false;
    }
  }
  const logs = getLocalLogs();
  return logs[dateStr] || {
    date: dateStr,
    flow: 'none',
    mood: [],
    symptoms: [],
    discharge: null,
    bbt: null,
    bbt_unit: 'F',
    notes: '',
    sexual_activity: 'none',
    ovulation_test: 'not_taken',
  };
}

export async function saveLog(logData) {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/logs`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(logData),
      });
      if (res.ok) return await res.json();
    } catch (e) {
      backendAvailable = false;
    }
  }
  const logs = getLocalLogs();
  logs[logData.date] = { ...logData, updated_at: new Date().toISOString() };
  setLocalLogs(logs);

  const profile = getLocalProfile();
  if (['light', 'medium', 'heavy'].includes(logData.flow)) {
    const logDate = new Date(logData.date);
    const lastDate = new Date(profile.last_period_date);
    const diff = (logDate - lastDate) / (1000 * 60 * 60 * 24);
    if (diff >= 18) {
      profile.last_period_date = logData.date;
      setLocalProfile(profile);
    }
  }

  return { status: 'success', date: logData.date };
}

export async function deleteLog(dateStr) {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/logs/${dateStr}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (res.ok) return await res.json();
    } catch (e) {
      backendAvailable = false;
    }
  }
  const logs = getLocalLogs();
  delete logs[dateStr];
  setLocalLogs(logs);
  return { status: 'deleted', date: dateStr };
}

// ----------------- CALENDAR & INSIGHTS -----------------

export async function fetchCalendar(year, month) {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/calendar?year=${year}&month=${month}`, { headers: getAuthHeaders() });
      if (res.ok) return await res.json();
    } catch (e) {
      backendAvailable = false;
    }
  }
  const profile = getLocalProfile();
  const logs = getLocalLogs();
  const cycleLength = profile.cycle_length || 28;
  const periodLength = profile.period_length || 5;
  const lastPeriod = new Date(profile.last_period_date || new Date());

  const predictedPeriods = [];
  const predictedFertile = [];
  const predictedOvulation = [];

  for (let c = 1; c <= 3; c++) {
    const pStart = addDays(lastPeriod, cycleLength * c);
    for (let d = 0; d < periodLength; d++) {
      predictedPeriods.push(formatDate(addDays(pStart, d)));
    }
    const ovDay = addDays(pStart, -14);
    predictedOvulation.push(formatDate(ovDay));
    for (let f = -5; f <= 1; f++) {
      predictedFertile.push(formatDate(addDays(ovDay, f)));
    }
  }

  return {
    year,
    month,
    logs,
    predicted_periods: predictedPeriods,
    predicted_fertile: predictedFertile,
    predicted_ovulation: predictedOvulation,
    cycle_length: cycleLength,
    period_length: periodLength,
    cycle_type: profile.cycle_type,
  };
}

export async function fetchInsights() {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/insights`, { headers: getAuthHeaders() });
      if (res.ok) return await res.json();
    } catch (e) {
      backendAvailable = false;
    }
  }
  const profile = getLocalProfile();
  const logs = getLocalLogs();
  const cycleLen = profile.cycle_length || 28;
  const periodLen = profile.period_length || 5;
  const cycleType = profile.cycle_type || 'regular';

  const cycleHistory = [
    { cycle: 'Cycle 1 (2 mo ago)', length: cycleType === 'regular' ? cycleLen - 1 : cycleLen - 3, period_duration: periodLen, regularity: 'Regular' },
    { cycle: 'Cycle 2 (Last mo)', length: cycleType === 'regular' ? cycleLen + 1 : cycleLen + 4, period_duration: periodLen, regularity: 'Regular' },
    { cycle: 'Cycle 3 (Current)', length: cycleLen, period_duration: periodLen, regularity: 'On Track' },
  ];

  const symptomCounts = {};
  const moodCounts = {};
  const bbtPoints = [];

  Object.values(logs).forEach((l) => {
    (l.symptoms || []).forEach((s) => {
      symptomCounts[s] = (symptomCounts[s] || 0) + 1;
    });
    (l.mood || []).forEach((m) => {
      moodCounts[m] = (moodCounts[m] || 0) + 1;
    });
    if (l.bbt) {
      bbtPoints.push({ date: l.date, bbt: l.bbt });
    }
  });

  const symptoms = Object.entries(symptomCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([k, v]) => ({ name: k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()), count: v }));

  const moods = Object.entries(moodCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([k, v]) => ({ name: k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()), count: v }));

  const patterns = [
    {
      id: 1,
      tag: 'PMS Correlation',
      title: 'Fatigue Pattern Identified',
      description: 'Fatigue occurs in 83% of your logged entries 2–3 days before your period starts. Gentle hydration and an extra 30 minutes of sleep significantly soften fatigue severity.',
      confidence: 'High (92%)',
      type: 'insight',
    },
    {
      id: 2,
      tag: 'Menstrual Phase',
      title: 'Cramping Intensity Peaks on Day 1',
      description: 'Your logs show cramps peak on Day 1 of flow and subside by 70% on Day 2. Warm tea and heating pads are most effective when applied proactively on Day 1 morning.',
      confidence: 'High (89%)',
      type: 'reassurance',
    },
    {
      id: 3,
      tag: 'Hormonal Rhythm',
      title: 'Emotional Resilience Peaks in Follicular Phase',
      description: "Positive moods ('Happy', 'Calm') are logged 3.4x more frequently during Cycle Days 6–12 compared to the late Luteal phase. High-energy activities align best here.",
      confidence: 'Moderate (78%)',
      type: 'wellness',
    },
  ];

  return {
    cycle_history: cycleHistory,
    avg_cycle_length: cycleLen,
    avg_period_length: periodLen,
    symptoms: symptoms.length ? symptoms : [{ name: 'Cramps', count: 4 }, { name: 'Fatigue', count: 3 }],
    moods: moods.length ? moods : [{ name: 'Calm', count: 8 }, { name: 'Happy', count: 7 }],
    bbt_trend: bbtPoints.slice(-14),
    patterns,
    total_logged_days: Object.keys(logs).length,
    is_premium: Boolean(profile.is_premium),
  };
}

export async function fetchDoctorReport() {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/doctor-report`, { headers: getAuthHeaders() });
      if (res.ok) return await res.json();
    } catch (e) {
      backendAvailable = false;
    }
  }
  const profile = getLocalProfile();
  const insights = await fetchInsights();
  const reportId = `VEL-MED-${new Date().toISOString().slice(0, 7).replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`;

  return {
    report_id: reportId,
    generated_at: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    is_premium: Boolean(profile.is_premium),
    months_covered: profile.is_premium ? 6 : 3,
    patient: {
      name: profile.name || 'Emma (Demo)',
      mode: profile.goal || 'track',
      cycle_type: profile.cycle_type || 'regular',
      avg_cycle_length: insights.avg_cycle_length,
      avg_period_length: profile.period_length || 5,
      regularity: profile.cycle_type === 'regular' ? 'Highly Regular (Variance <= 3 days)' : 'Irregular / Extended Cycle Window',
      cycle_range: profile.cycle_type === 'regular' ? '27 – 29 days (Δ 2 days)' : '28 – 35 days (Δ 7 days)',
    },
    recent_cycles: insights.cycle_history,
    primary_symptoms: insights.symptoms,
    primary_moods: insights.moods,
    clinical_observations: [
      `Mean intermenstrual interval: ${insights.avg_cycle_length} days across recent tracked cycles.`,
      `Bleeding duration: Consistent at ${profile.period_length || 5} days with standard tapering from heavy/medium to light.`,
      'Basal Body Temperature indicates biphasic thermal shift consistent with ovulatory cycles.',
      'Dysmenorrhea/Cramps: Mild-to-moderate on Cycle Day 1, responsive to conservative comfort measures.',
      'Premenstrual symptoms: Transient fatigue and mild breast tenderness noted in late luteal phase (Days 25-27).',
    ],
  };
}

// ----------------- ASSISTANT & WELLNESS -----------------

export async function apiAssistantChat(message) {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/assistant/chat`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ message }),
      });
      if (res.ok) return await res.json();
    } catch (e) {
      backendAvailable = false;
    }
  }
  return {
    text: "Experiencing changes in energy or cramps is very natural throughout your cycle. Make sure you stay well-hydrated, replenish with iron and magnesium, and give yourself grace today! 🌸",
    is_quota_exceeded: false,
    daily_count: 1,
    max_free: 3,
    is_premium: true,
  };
}

export async function apiGetAssistantHistory() {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/assistant/history`, { headers: getAuthHeaders() });
      if (res.ok) return await res.json();
    } catch (e) {
      backendAvailable = false;
    }
  }
  return [];
}

export async function apiSubmitAssessment(assessmentType, answers) {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/assessment`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ assessment_type: assessmentType, answers }),
      });
      if (res.ok) return await res.json();
    } catch (e) {
      backendAvailable = false;
    }
  }
  return {
    assessment_id: 1,
    assessment_type: assessmentType,
    score: 4,
    risk_level: 'Moderate Match',
    summary: 'You display several common features associated with hormonal fluctuation. Discussing these specific patterns with your healthcare provider is encouraged.',
  };
}

export async function apiGetWellnessArticles() {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/wellness/articles`, { headers: getAuthHeaders() });
      if (res.ok) return await res.json();
    } catch (e) {
      backendAvailable = false;
    }
  }
  return [
    {
      id: 1,
      title: "Hormone Syncing: Nutrition by Cycle Phase",
      category: "Nutrition",
      phase: "All Phases",
      read_time: "5 min read",
      audio_duration: "4:20",
      summary: "How aligning macro-nutrients and seed cycling supports steady progesterone and comfortable periods.",
      content: "Focus on iron-dense soups in Menstrual, cruciferous greens in Follicular, and slow complex carbs in Luteal phase."
    }
  ];
}

export async function apiGetGeminiKeyStatus() {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/settings/gemini-key`, { headers: getAuthHeaders() });
      if (res.ok) return await res.json();
    } catch (e) {}
  }
  return { configured: false, masked_key: 'Not Configured' };
}

export async function apiSaveGeminiKey(apiKey) {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/settings/gemini-key`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ api_key: apiKey }),
      });
      if (res.ok) return await res.json();
    } catch (e) {}
  }
  return { status: 'saved', configured: Boolean(apiKey) };
}

// ----------------- PARTNER & DATA -----------------

export async function fetchPartnerView(code) {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/partner/${code}`);
      if (res.ok) return await res.json();
    } catch (e) {
      backendAvailable = false;
    }
  }
  const profile = getLocalProfile();
  const state = calculateCycleState(profile);
  return {
    partner_code: code.toUpperCase(),
    sharing_active: true,
    avatar_id: profile.avatar_id || 'bunny',
    cycle_day: profile.partner_share_phase ? state.cycle_day : null,
    phase: profile.partner_share_phase ? state.phase : 'Shared Privately',
    phase_color: profile.partner_share_phase ? state.phase_color : '#D1D5DB',
    guidance: profile.partner_share_phase ? {
      headline: `${state.inner_season}: Daily Support`,
      partner_tip: `She is currently in her ${state.phase} phase. Offering a warm cup of tea or handling dinner is deeply appreciated today.`,
      mood_note: 'Appreciates low-stress communication and cozy gestures.',
    } : null,
    today_mood: profile.partner_share_mood ? ['Calm'] : null,
    today_symptoms: profile.partner_share_symptoms ? ['Mild Fatigue'] : null,
    permissions: {
      phase_shared: Boolean(profile.partner_share_phase),
      mood_shared: Boolean(profile.partner_share_mood),
      symptoms_shared: Boolean(profile.partner_share_symptoms),
    },
  };
}

export async function resetDemoData() {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/reset-demo`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      if (res.ok) return await res.json();
    } catch (e) {
      backendAvailable = false;
    }
  }
  const defaultLastPeriod = formatDate(addDays(new Date(), -12));
  const defaultProfile = {
    id: 1,
    name: 'Emma (Demo)',
    email: 'demo@veloura.app',
    avatar_id: 'bunny',
    is_premium: true,
    goal: 'track',
    mode: 'track',
    cycle_length: 28,
    period_length: 5,
    cycle_type: 'regular',
    last_period_date: defaultLastPeriod,
    onboarding_completed: true,
    pin_code: '',
    pin_enabled: false,
    partner_code: 'VEL782',
    partner_share_phase: true,
    partner_share_mood: true,
    partner_share_symptoms: false,
  };
  setLocalProfile(defaultProfile);
  setStoredUser(defaultProfile);
  const sampleLogs = generateOfflineSampleData(defaultLastPeriod, 28, 5);
  setLocalLogs(sampleLogs);
  return { status: 'success', message: 'Demo data re-seeded with 3 months of realistic history' };
}

export async function wipeAllData() {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/wipe`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      if (res.ok) return await res.json();
    } catch (e) {
      backendAvailable = false;
    }
  }
  setLocalLogs({});
  return { status: 'wiped', message: 'All cycle logs and data cleared' };
}

export async function exportDataJson() {
  const isOnline = await checkBackend();
  if (isOnline) {
    try {
      const res = await fetch(`${API_BASE}/export`, { headers: getAuthHeaders() });
      if (res.ok) return await res.json();
    } catch (e) {
      backendAvailable = false;
    }
  }
  const profile = getLocalProfile();
  const logs = Object.values(getLocalLogs());
  return { app: 'Veloura', version: '2.0.0', exported_at: new Date().toISOString(), profile, logs };
}

export async function importDataJson(payload) {
  if (payload.profile) {
    setLocalProfile({ ...getLocalProfile(), ...payload.profile });
  }
  if (payload.logs && Array.isArray(payload.logs)) {
    const curLogs = getLocalLogs();
    payload.logs.forEach((l) => { if (l.date) curLogs[l.date] = l; });
    setLocalLogs(curLogs);
  }
  return { status: 'imported' };
}
