import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, Sparkles, MessageCircle, AlertCircle, Bot, User, Lock, Heart, Zap, RefreshCw, Key, Check, ExternalLink 
} from 'lucide-react';
import AnimalAvatar from './AnimalAvatar';
import { apiAssistantChat, apiGetAssistantHistory, apiGetGeminiKeyStatus, apiSaveGeminiKey } from '../api';

export default function HealthAssistantTab({ user, dashboardData, onOpenUpgrade }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [dailyCount, setDailyCount] = useState(0);
  const [geminiStatus, setGeminiStatus] = useState({ configured: false, masked_key: '' });
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [savingKey, setSavingKey] = useState(false);
  const messagesEndRef = useRef(null);

  const starterChips = [
    { label: "Why am I feeling fatigued today?", icon: "⚡" },
    { label: "What should I eat in my current phase?", icon: "🥗" },
    { label: "Explain my fertile window", icon: "✨" },
    { label: "Tips for soothing period cramps", icon: "🍵" },
    { label: "How does PCOS affect cycle length?", icon: "🌸" },
  ];

  useEffect(() => {
    loadHistory();
    checkGeminiStatus();
  }, [user?.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  function scrollToBottom() {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }

  async function checkGeminiStatus() {
    try {
      const status = await apiGetGeminiKeyStatus();
      setGeminiStatus(status);
    } catch (e) {
      console.error(e);
    }
  }

  async function handleSaveKey() {
    if (!apiKeyInput.trim()) return;
    setSavingKey(true);
    try {
      await apiSaveGeminiKey(apiKeyInput.trim());
      setGeminiStatus({ configured: true, masked_key: 'Configured' });
      setShowKeyModal(false);
      setApiKeyInput('');
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          sender: 'assistant',
          text: '✨ Gemini API Key connected successfully! I am now powered live by Google Gemini 2.5 Flash with real-time biological context understanding.',
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (e) {
      console.error(e);
    } finally {
      setSavingKey(false);
    }
  }

  async function loadHistory() {
    try {
      const history = await apiGetAssistantHistory();
      if (history && history.length > 0) {
        setMessages(history);
      } else {
        setMessages([
          {
            id: 'welcome',
            sender: 'assistant',
            text: `Hi ${user?.name?.split(' ')[0] || 'there'}! I'm your Veloura Health Assistant. 🌸\n\nI'm connected to your biological log: you are on **Cycle Day ${dashboardData?.cycle_day || 1}** in your **${dashboardData?.phase || 'Follicular'} Phase**.\n\nAsk me anything about phase nutrition, cramps, energy drops, or ovulation timing!`,
            timestamp: new Date().toISOString(),
          },
        ]);
      }
    } catch (err) {
      console.error(err);
    }
  }

  async function handleSend(textToSend) {
    const text = (textToSend || input).trim();
    if (!text || loading) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await apiAssistantChat(text);
      if (res.is_quota_exceeded) {
        setQuotaExceeded(true);
      }
      setDailyCount(res.daily_count || 0);

      const assistantMsg = {
        id: Date.now() + 1,
        sender: 'assistant',
        text: res.text,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'assistant',
          text: "I'm having a little trouble connecting right now. Please make sure the local server is running and try again!",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const isPremium = user?.is_premium;

  return (
    <div className="max-w-xl mx-auto px-4 py-3 flex flex-col h-[calc(100vh-140px)]">
      {/* Assistant Header & Quota Banner */}
      <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-soft mt-4 mb-3 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <AnimalAvatar avatarId={user?.avatar_id || 'bunny'} size="md" animate={true} />
            <span className="w-3 h-3 rounded-full bg-emerald-500 border-2 border-white absolute -bottom-0.5 -right-0.5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <h2 className="text-sm font-bold text-gray-900">
                Veloura Health Assistant
              </h2>
              {geminiStatus.configured ? (
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold flex items-center gap-1 shadow-2xs">
                  <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                  ✨ Gemini 2.5 Flash Live
                </span>
              ) : (
                <button
                  onClick={() => setShowKeyModal(true)}
                  className="px-2 py-0.5 rounded-full bg-purple-100 hover:bg-purple-200 text-purple-800 text-[10px] font-bold flex items-center gap-1 transition-colors shadow-2xs"
                >
                  <Key className="w-2.5 h-2.5" />
                  Connect Gemini Key
                </button>
              )}
            </div>
            <p className="text-[11px] text-gray-500">
              Synced with Day {dashboardData?.cycle_day || 1} • {dashboardData?.phase || 'Follicular'} Phase
            </p>
          </div>
        </div>

        {/* Plan status pill */}
        {isPremium ? (
          <span className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-900 border border-amber-300/80 text-[10px] font-extrabold shadow-2xs flex items-center gap-1 shrink-0">
            <Sparkles className="w-3 h-3 text-amber-600 fill-amber-500" />
            <span>Plus Unlimited</span>
          </span>
        ) : (
          <button
            onClick={onOpenUpgrade}
            className="px-2.5 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[10px] font-bold flex items-center gap-1 transition-colors shrink-0"
          >
            <span>{Math.max(0, 3 - dailyCount)} Free Left</span>
            <span className="text-rose-900 font-extrabold underline">Upgrade</span>
          </button>
        )}
      </div>

      {/* Gemini Key Config Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white max-w-sm w-full p-5 rounded-3xl shadow-xl border border-gray-100 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                  <Key className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-gray-900">Gemini API Key</h3>
              </div>
              <button onClick={() => setShowKeyModal(false)} className="text-gray-400 hover:text-gray-600 text-xs font-bold">✕</button>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              Paste your Gemini API key from Google AI Studio. It will be saved into <code className="bg-gray-100 px-1 py-0.5 rounded text-[11px]">backend/.env</code>.
            </p>
            <input
              type="password"
              placeholder="AIzaSy..."
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              className="w-full text-xs py-2 px-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-400 font-mono"
            />
            <div className="flex items-center justify-between gap-2 pt-1">
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-purple-600 hover:underline flex items-center gap-1 font-semibold"
              >
                <span>Get key on AI Studio</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <button
                onClick={handleSaveKey}
                disabled={!apiKeyInput.trim() || savingKey}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
              >
                {savingKey ? 'Saving...' : 'Save & Connect'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Chat Messages Scroll Container */}
      <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 no-scrollbar">
        {messages.map((m) => {
          const isUser = m.sender === 'user';
          return (
            <div
              key={m.id}
              className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="shrink-0 mb-1">
                  <AnimalAvatar avatarId={user?.avatar_id || 'bunny'} size="sm" animate={false} />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-3xl p-4 text-xs leading-relaxed ${
                  isUser
                    ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-br-xs shadow-xs font-medium'
                    : 'bg-white text-gray-800 border border-gray-100 rounded-bl-xs shadow-soft whitespace-pre-line'
                }`}
              >
                {m.text}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-2 text-gray-400 text-xs">
            <AnimalAvatar avatarId={user?.avatar_id || 'bunny'} size="sm" animate={false} />
            <div className="bg-white p-3 rounded-2xl border border-gray-100 shadow-soft flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-400 animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quota Exceeded Alert */}
      {quotaExceeded && !isPremium && (
        <div className="my-2 p-3 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-amber-900">
            <Lock className="w-4 h-4 text-amber-600" />
            <span>Daily free limit reached. Upgrade for unlimited consults!</span>
          </div>
          <button
            onClick={onOpenUpgrade}
            className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold rounded-xl shadow-xs"
          >
            Activate Plus
          </button>
        </div>
      )}

      {/* Starter Chips Carousel */}
      <div className="py-2 overflow-x-auto flex gap-2 no-scrollbar shrink-0">
        {starterChips.map((chip, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSend(chip.label)}
            className="text-[11px] whitespace-nowrap px-3 py-1.5 rounded-full bg-white hover:bg-rose-50 text-gray-700 hover:text-rose-700 border border-gray-200/80 shadow-2xs transition-all active:scale-95 flex items-center gap-1.5"
          >
            <span>{chip.icon}</span>
            <span>{chip.label}</span>
          </button>
        ))}
      </div>

      {/* Input Box */}
      <div className="pt-1 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2 bg-white p-1.5 rounded-3xl border border-gray-200/80 shadow-soft"
        >
          <input
            type="text"
            placeholder="Ask about symptoms, phase food, cramps, ovulation..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 text-xs py-2 px-3.5 bg-transparent focus:outline-none text-gray-800 placeholder-gray-400"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="w-9 h-9 rounded-2xl bg-rose-500 hover:bg-rose-600 disabled:opacity-40 text-white flex items-center justify-center shadow-xs transition-transform active:scale-95 shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        <p className="text-[10px] text-gray-400 text-center mt-1.5">
          Veloura Assistant offers educational physiology guidance, not clinical diagnosis.
        </p>
      </div>
    </div>
  );
}
