import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function Toast({ message, visible }) {
  if (!visible || !message) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-top-4 duration-200 pointer-events-none">
      <div className="bg-gray-900/95 backdrop-blur-md text-white text-xs font-semibold py-2 px-4 rounded-full shadow-lg flex items-center gap-2 border border-white/10">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
        <span>{message}</span>
      </div>
    </div>
  );
}
