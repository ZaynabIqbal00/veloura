import React, { useState, useEffect } from 'react';
import { X, BookOpen, Volume2, Play, Pause, Clock, Sparkles, ChevronRight, ArrowLeft } from 'lucide-react';
import { apiGetWellnessArticles } from '../api';

export default function WellnessLibraryModal({ isOpen, onClose }) {
  const [articles, setArticles] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState(15);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      loadArticles();
    }
  }, [isOpen]);

  async function loadArticles() {
    setLoading(true);
    try {
      const data = await apiGetWellnessArticles();
      setArticles(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200">
      <div 
        className="bg-white w-full max-w-xl rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-emerald-50/60 via-white to-purple-50/40">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-bold text-gray-900">
                  Expert Wellness & Audio Library
                </h2>
                <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">
                  Veloura Plus
                </span>
              </div>
              <p className="text-[11px] text-gray-500">
                Phase-synced clinical and lifestyle guides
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

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {!selectedArticle ? (
            /* Articles List */
            <div className="space-y-3">
              <p className="text-xs text-gray-600 leading-relaxed bg-emerald-50/70 p-3 rounded-2xl border border-emerald-100/80">
                🌿 Evidence-based guides authored by women's health clinicians. Listen to audio narrations or read along below.
              </p>

              {loading ? (
                <div className="py-12 text-center text-xs text-gray-400">Loading library...</div>
              ) : (
                articles.map((art) => (
                  <div
                    key={art.id}
                    onClick={() => setSelectedArticle(art)}
                    className="p-4 rounded-3xl border border-gray-200/80 hover:border-emerald-300 bg-white hover:bg-emerald-50/20 transition-all cursor-pointer shadow-soft flex items-start justify-between gap-3 group active:scale-98"
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200/60">
                          {art.category}
                        </span>
                        <span className="text-[11px] text-gray-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {art.read_time}
                        </span>
                        <span className="text-[11px] text-purple-600 font-semibold flex items-center gap-1">
                          <Volume2 className="w-3 h-3" />
                          {art.audio_duration}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-gray-900 group-hover:text-emerald-800 transition-colors">
                        {art.title}
                      </h4>
                      <p className="text-xs text-gray-500 line-clamp-2">
                        {art.summary}
                      </p>
                    </div>

                    <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-emerald-600 transition-colors shrink-0 mt-3" />
                  </div>
                ))
              )}
            </div>
          ) : (
            /* Article Reader View */
            <div className="space-y-4 animate-in fade-in">
              <button
                onClick={() => { setSelectedArticle(null); setIsPlayingAudio(false); }}
                className="text-xs font-semibold text-gray-500 hover:text-gray-900 flex items-center gap-1 mb-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Library</span>
              </button>

              {/* Audio Player Bar */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-100 to-pink-100 border border-purple-200/80 flex items-center justify-between gap-3 shadow-2xs">
                <button
                  onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                  className="w-10 h-10 rounded-xl bg-purple-600 hover:bg-purple-700 text-white flex items-center justify-center shrink-0 shadow-sm transition-transform active:scale-95"
                >
                  {isPlayingAudio ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between text-[11px] font-bold text-purple-900 mb-1">
                    <span>{isPlayingAudio ? 'Playing Audio Guide...' : 'Listen to Audio Narration'}</span>
                    <span>{selectedArticle.audio_duration}</span>
                  </div>
                  <div className="h-1.5 w-full bg-purple-200/80 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-purple-600 rounded-full transition-all duration-300"
                      style={{ width: isPlayingAudio ? '45%' : '15%' }}
                    />
                  </div>
                </div>
              </div>

              {/* Title & Metadata */}
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                  {selectedArticle.category} • {selectedArticle.phase}
                </span>
                <h3 className="text-lg font-serif font-black text-gray-900 mt-2">
                  {selectedArticle.title}
                </h3>
              </div>

              {/* Content Body */}
              <div className="prose prose-sm text-xs text-gray-700 leading-relaxed space-y-3 pt-2 whitespace-pre-line border-t border-gray-100">
                {selectedArticle.content}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
