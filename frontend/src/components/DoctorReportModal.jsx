import React, { useState, useEffect } from 'react';
import { X, Printer, Copy, Check, FileText, Download, ShieldCheck } from 'lucide-react';
import { fetchDoctorReport } from '../api';

export default function DoctorReportModal({ isOpen, onClose }) {
  const [report, setReport] = useState(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      loadReport();
    }
  }, [isOpen]);

  async function loadReport() {
    setLoading(true);
    try {
      const data = await fetchDoctorReport();
      setReport(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) return null;

  function handlePrint() {
    window.print();
  }

  function handleCopy() {
    if (!report) return;
    const text = `
=== VELOURA CLINICAL SUMMARY REPORT ===
Report ID: ${report.report_id}
Generated: ${report.generated_at}
Patient Classification: ${report.patient.regularity}
Cycle Type: ${report.patient.cycle_type.toUpperCase()}
Average Cycle Length: ${report.patient.avg_cycle_length} Days
Average Period Bleeding: ${report.patient.avg_period_length} Days
Cycle Range: ${report.patient.cycle_range}

RECENT CYCLES TRACKED:
${report.recent_cycles.map(c => `- ${c.cycle}: ${c.length} days (bleeding ~${c.period_duration} days, ${c.regularity})`).join('\n')}

PRIMARY SYMPTOMS RECORDED:
${report.primary_symptoms.map(s => `- ${s.name}: ${s.count} logs`).join('\n')}

CLINICAL OBSERVATIONS:
${report.clinical_observations.map(o => `* ${o}`).join('\n')}

Note: Generated securely via Veloura Privacy-First Health Journal. No third-party data transmission.
    `.trim();

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="bg-white w-full max-w-2xl max-h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Toolbar (hidden on print) */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/80 no-print">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gray-900 text-white flex items-center justify-center shadow-xs">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900">
                Doctor Summary Report
              </h2>
              <p className="text-[11px] text-gray-500">
                Print-ready clinical document for medical consultations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-xl border border-gray-200 hover:bg-gray-100 text-gray-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Text'}</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-gray-200 text-gray-400 hover:text-gray-600 transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Medical Document Body */}
        <div id="printable-doctor-report" className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6 text-gray-900">
          {loading || !report ? (
            <div className="py-16 text-center text-gray-400">
              <p className="text-xs">Preparing clinical synthesis...</p>
            </div>
          ) : (
            <>
              {/* Document Header */}
              <div className="border-b-2 border-gray-900 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-serif font-black tracking-tight text-gray-900">
                      Veloura Health
                    </span>
                    <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded bg-gray-100 text-gray-700 border border-gray-200">
                      Clinical Synthesis
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Confidential Gynecological & Menstrual Pattern Summary
                  </p>
                </div>

                <div className="text-xs sm:text-right text-gray-500 font-mono space-y-0.5">
                  <p>Document: <strong>{report.report_id}</strong></p>
                  <p>Date: {report.generated_at}</p>
                </div>
              </div>

              {/* Patient Metrics Summary Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-gray-50 p-4 rounded-2xl border border-gray-200 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">
                    Cycle Length (Mean)
                  </span>
                  <span className="text-lg font-bold text-gray-900">
                    {report.patient.avg_cycle_length} Days
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">
                    Bleeding Duration
                  </span>
                  <span className="text-lg font-bold text-gray-900">
                    {report.patient.avg_period_length} Days
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">
                    Regularity
                  </span>
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md inline-block mt-1">
                    {report.patient.cycle_type === 'irregular' ? 'PCOS / Irregular' : 'Regular'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block">
                    Cycle Variance
                  </span>
                  <span className="text-xs font-semibold text-gray-700 mt-1 block">
                    {report.patient.cycle_range}
                  </span>
                </div>
              </div>

              {/* Recent Cycles Table */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                  Intermenstrual Intervals (Last 3 Cycles)
                </h4>
                <div className="border border-gray-200 rounded-2xl overflow-hidden text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-gray-100 text-gray-600 font-semibold border-b border-gray-200">
                      <tr>
                        <th className="py-2.5 px-3">Cycle</th>
                        <th className="py-2.5 px-3">Interval Length</th>
                        <th className="py-2.5 px-3">Bleeding Days</th>
                        <th className="py-2.5 px-3">Evaluation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {report.recent_cycles.map((c, i) => (
                        <tr key={i} className="hover:bg-gray-50/50">
                          <td className="py-2.5 px-3 font-medium text-gray-900">{c.cycle}</td>
                          <td className="py-2.5 px-3 font-bold text-gray-800">{c.length} days</td>
                          <td className="py-2.5 px-3 text-gray-600">~{c.period_duration} days</td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-100 text-gray-700">
                              {c.regularity}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Primary Reported Symptoms & Moods */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="border border-gray-200 p-4 rounded-2xl">
                  <h5 className="font-bold text-gray-800 uppercase tracking-wider text-[11px] mb-2">
                    Primary Somatic Symptoms
                  </h5>
                  <div className="flex flex-wrap gap-1.5">
                    {report.primary_symptoms.map((s, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-800 border border-rose-200 font-medium">
                        {s.name} ({s.count}x)
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border border-gray-200 p-4 rounded-2xl">
                  <h5 className="font-bold text-gray-800 uppercase tracking-wider text-[11px] mb-2">
                    Affective & Mood Log Trends
                  </h5>
                  <div className="flex flex-wrap gap-1.5">
                    {report.primary_moods.map((m, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-800 border border-purple-200 font-medium">
                        {m.name} ({m.count}x)
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Clinical Observations */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                  Clinical Synthesis & Patterns
                </h4>
                <ul className="space-y-1.5 text-xs text-gray-700 list-disc pl-4 leading-relaxed">
                  {report.clinical_observations.map((obs, idx) => (
                    <li key={idx}>{obs}</li>
                  ))}
                </ul>
              </div>

              {/* Privacy Verification Footer */}
              <div className="pt-4 border-t border-gray-200 flex items-center justify-between text-[11px] text-gray-500">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Verified Veloura Privacy-First Self-Hosted Record</span>
                </div>
                <span>Zero telemetry / zero third-party brokers</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
