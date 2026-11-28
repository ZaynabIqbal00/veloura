import React, { useState } from 'react';
import { X, Heart, AlertCircle, CheckCircle2, ChevronRight, FileText, ArrowLeft, Sparkles, ShieldCheck } from 'lucide-react';
import { apiSubmitAssessment } from '../api';

export default function ConditionCheckerModal({ isOpen, onClose }) {
  const [assessmentType, setAssessmentType] = useState('pcos'); // 'pcos' or 'endo'
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const pcosQuestions = [
    {
      id: 'cycle_irregularity',
      question: 'How regular are your menstrual cycles?',
      desc: 'Infrequent or absent ovulation is a primary hallmark of PCOS.',
      options: [
        { label: 'Consistent (Arrives every 24–32 days)', val: 'never' },
        { label: 'Moderately irregular (Varies by 5–10 days)', val: 'often' },
        { label: 'Infrequent or prolonged (35–60+ days apart or absent)', val: 'always' },
      ],
    },
    {
      id: 'hirsutism',
      question: 'Do you notice excess coarse, dark hair on your chin, chest, or abdomen?',
      desc: 'Related to elevated androgen levels (hyperandrogenism).',
      options: [
        { label: 'None or minimal fine hair', val: 'none' },
        { label: 'Occasional coarse strands', val: 'mild' },
        { label: 'Noticeable coarse hair requiring frequent removal', val: 'severe' },
      ],
    },
    {
      id: 'cystic_acne',
      question: 'Do you struggle with stubborn acne along your jawline or chin?',
      desc: 'Hormonal acne often flares during luteal or ovulatory shifts.',
      options: [
        { label: 'Rarely / Occasional minor blemishes', val: false },
        { label: 'Yes, persistent deep cystic breakouts', val: true },
      ],
    },
    {
      id: 'hair_thinning',
      question: 'Have you experienced diffuse scalp hair thinning or widening part?',
      desc: 'Androgenetic alopecia can accompany androgen sensitivity.',
      options: [
        { label: 'No, hair density is steady', val: false },
        { label: 'Yes, noticeable hair shedding or thinning', val: true },
      ],
    },
    {
      id: 'weight_resistance',
      question: 'Do you experience intense sugar cravings or sudden afternoon energy crashes?',
      desc: 'Signs of underlying cellular insulin resistance, common in up to 70% of PCOS cases.',
      options: [
        { label: 'No, energy and cravings are manageable', val: false },
        { label: 'Yes, frequent severe cravings and energy crashes', val: true },
      ],
    },
  ];

  const endoQuestions = [
    {
      id: 'severe_cramps',
      question: 'How intense are your period cramps on Days 1–3?',
      desc: 'Endometriosis pain often goes beyond typical primary dysmenorrhea.',
      options: [
        { label: 'Mild to moderate, relieved by warmth or OTC pain relief', val: 'never' },
        { label: 'Often severe, interferes with work, school, or daily routine', val: 'often' },
        { label: 'Debilitating, causes bed-rest, nausea, or dizziness', val: 'always' },
      ],
    },
    {
      id: 'pelvic_pain_non_period',
      question: 'Do you experience pelvic pain, aching, or pressure when NOT on your period?',
      desc: 'Such as during ovulation, mid-cycle, or randomly throughout the month.',
      options: [
        { label: 'No, pain is strictly confined to menstruation', val: false },
        { label: 'Yes, chronic or intermittent pelvic aching during non-period days', val: true },
      ],
    },
    {
      id: 'pain_with_intercourse',
      question: 'Do you experience deep pelvic pain during or after sexual intimacy?',
      desc: 'Deep dyspareunia is frequently associated with uterosacral endometriosis implants.',
      options: [
        { label: 'No discomfort', val: false },
        { label: 'Yes, deep internal sharp or aching pain', val: true },
      ],
    },
    {
      id: 'gi_pain_during_period',
      question: 'Do you experience painful bowel movements or bladder discomfort during your period?',
      desc: 'Endometrial lesions can trigger inflammatory pain around adjacent pelvic organs.',
      options: [
        { label: 'Normal digestion throughout cycle', val: false },
        { label: 'Yes, noticeable rectal or bowel pain specifically during menses', val: true },
      ],
    },
    {
      id: 'fatigue_severe',
      question: 'Do you experience chronic, heavy fatigue that sleep does not seem to resolve?',
      desc: 'Systemic inflammation from ectopic tissue can induce persistent fatigue.',
      options: [
        { label: 'Normal tiredness around period', val: false },
        { label: 'Yes, overwhelming full-body exhaustion', val: true },
      ],
    },
  ];

  const activeQuestions = assessmentType === 'pcos' ? pcosQuestions : endoQuestions;

  function handleSelectOption(qId, val) {
    const updated = { ...answers, [qId]: val };
    setAnswers(updated);

    if (currentQuestion < activeQuestions.length - 1) {
      setCurrentQuestion((c) => c + 1);
    } else {
      // Submit assessment
      submitCheck(updated);
    }
  }

  async function submitCheck(allAns) {
    setLoading(true);
    try {
      const res = await apiSubmitAssessment(assessmentType, allAns);
      setResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  function handleRestart() {
    setAnswers({});
    setCurrentQuestion(0);
    setResult(null);
  }

  function handleSwitchType(type) {
    setAssessmentType(type);
    handleRestart();
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-in fade-in duration-200">
      <div 
        className="bg-white w-full max-w-lg rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-rose-50/60 via-white to-purple-50/40">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
              <Heart className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900">
                Condition Symptom Checker
              </h2>
              <p className="text-[11px] text-gray-500">
                Evidence-informed clinical screening quiz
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

        {/* Tab Switcher: PCOS vs Endo */}
        {!result && (
          <div className="px-5 pt-4">
            <div className="flex p-1 bg-gray-100/90 rounded-2xl border border-gray-200/60">
              <button
                type="button"
                onClick={() => handleSwitchType('pcos')}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                  assessmentType === 'pcos' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                PCOS Self-Assessment
              </button>
              <button
                type="button"
                onClick={() => handleSwitchType('endo')}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                  assessmentType === 'endo' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                Endometriosis Screener
              </button>
            </div>
          </div>
        )}

        {/* Quiz Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {!result ? (
            <div>
              {/* Progress counter */}
              <div className="flex items-center justify-between text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                <span>Question {currentQuestion + 1} of {activeQuestions.length}</span>
                <span>{Math.round(((currentQuestion + 1) / activeQuestions.length) * 100)}%</span>
              </div>
              <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden mb-5">
                <div
                  className="h-full bg-purple-500 rounded-full transition-all duration-300"
                  style={{ width: `${((currentQuestion + 1) / activeQuestions.length) * 100}%` }}
                />
              </div>

              {/* Current Question */}
              <div className="space-y-2 mb-5">
                <h3 className="text-base font-bold text-gray-900 leading-snug">
                  {activeQuestions[currentQuestion].question}
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  {activeQuestions[currentQuestion].desc}
                </p>
              </div>

              {/* Options */}
              <div className="space-y-2.5">
                {activeQuestions[currentQuestion].options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => handleSelectOption(activeQuestions[currentQuestion].id, opt.val)}
                    disabled={loading}
                    className="w-full p-3.5 rounded-2xl border border-gray-200/80 bg-white hover:bg-purple-50/60 hover:border-purple-300 text-left text-xs font-semibold text-gray-800 transition-all flex items-center justify-between group active:scale-98 shadow-2xs"
                  >
                    <span>{opt.label}</span>
                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 transition-colors" />
                  </button>
                ))}
              </div>

              {currentQuestion > 0 && (
                <button
                  onClick={() => setCurrentQuestion((c) => c - 1)}
                  className="mt-4 text-xs font-semibold text-gray-500 hover:text-gray-800 flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous question</span>
                </button>
              )}
            </div>
          ) : (
            /* Results Screen */
            <div className="space-y-4 animate-in fade-in">
              <div className="p-4 rounded-3xl bg-gradient-to-r from-purple-50 via-rose-50 to-amber-50 border border-purple-100 flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white shadow-xs flex items-center justify-center text-purple-700 shrink-0">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-purple-600">
                    {result.assessment_type.toUpperCase()} Assessment Result
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <h3 className="text-lg font-black text-gray-900">
                      {result.risk_level}
                    </h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      result.risk_level.includes('High') ? 'bg-red-100 text-red-800' :
                      result.risk_level.includes('Moderate') ? 'bg-amber-100 text-amber-800' :
                      'bg-emerald-100 text-emerald-800'
                    }`}>
                      Score: {result.score} pts
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-xs text-gray-700 leading-relaxed space-y-2">
                <h4 className="font-bold text-gray-900">Clinical Evaluation:</h4>
                <p>{result.summary}</p>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200/80 text-xs text-purple-900 space-y-2">
                <h4 className="font-bold text-purple-950 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-purple-600" />
                  Discussion Points for Your Doctor:
                </h4>
                <ul className="list-disc pl-4 space-y-1 text-purple-900/90 text-[11px]">
                  <li>Share your Veloura 3–6 month cycle interval history & logged symptom patterns.</li>
                  {result.assessment_type === 'pcos' ? (
                    <>
                      <li>Request a fasting glucose / insulin check (HOMA-IR) and free androgen panel.</li>
                      <li>Inquire if a pelvic ultrasound to evaluate ovarian follicle morphology is recommended.</li>
                    </>
                  ) : (
                    <>
                      <li>Discuss cyclic vs. non-cyclic pelvic pain localization and impact on quality of life.</li>
                      <li>Ask about specialized imaging (high-resolution transvaginal pelvic ultrasound / MRI) with an endometriosis specialist.</li>
                    </>
                  )}
                </ul>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={handleRestart}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  Take Another Assessment
                </button>
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold transition-all shadow-xs"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
