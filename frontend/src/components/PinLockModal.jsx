import React, { useState } from 'react';
import { Lock, Delete, ShieldCheck, Heart } from 'lucide-react';
import { verifyPin } from '../api';

export default function PinLockModal({ isLocked, onUnlocked }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [verifying, setVerifying] = useState(false);

  if (!isLocked) return null;

  async function handlePress(digit) {
    if (pin.length >= 4) return;
    const nextPin = pin + digit;
    setPin(nextPin);
    setError(false);

    if (nextPin.length === 4) {
      setVerifying(true);
      try {
        const res = await verifyPin(nextPin);
        if (res.valid) {
          onUnlocked();
          setPin('');
        } else {
          setError(true);
          setTimeout(() => {
            setPin('');
            setError(false);
          }, 600);
        }
      } catch (e) {
        setError(true);
      } finally {
        setVerifying(false);
      }
    }
  }

  function handleDelete() {
    setPin((p) => p.slice(0, -1));
    setError(false);
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#FAFAFA] flex flex-col items-center justify-between p-6 select-none animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex flex-col items-center mt-10">
        <div className="w-14 h-14 rounded-3xl bg-gradient-to-tr from-[#F8E8EE] via-[#EDE9FE] to-[#E4EFE7] flex items-center justify-center shadow-md border border-rose-100 mb-3">
          <Lock className="w-6 h-6 text-purple-700" />
        </div>
        <h2 className="text-xl font-serif font-bold text-gray-900">
          Veloura Safe
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          Enter your 4-digit PIN to access your health journal
        </p>

        {/* PIN Dots */}
        <div className={`flex items-center gap-3.5 mt-6 ${error ? 'animate-bounce' : ''}`}>
          {[0, 1, 2, 3].map((i) => {
            const filled = pin.length > i;
            return (
              <div
                key={i}
                className={`w-3.5 h-3.5 rounded-full transition-all duration-150 ${
                  error
                    ? 'bg-red-500 scale-110'
                    : filled
                    ? 'bg-purple-600 scale-110 shadow-sm'
                    : 'bg-gray-200'
                }`}
              />
            );
          })}
        </div>
        {error && (
          <p className="text-xs text-red-500 font-semibold mt-2 animate-in fade-in">
            Incorrect PIN code. Please try again.
          </p>
        )}
      </div>

      {/* Numeric Keypad */}
      <div className="w-full max-w-xs mb-8 space-y-3">
        <div className="grid grid-cols-3 gap-3 text-center">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              onClick={() => handlePress(String(num))}
              className="h-16 rounded-2xl bg-white hover:bg-gray-100 active:scale-95 text-xl font-bold text-gray-800 shadow-2xs border border-gray-100 flex items-center justify-center transition-all"
            >
              {num}
            </button>
          ))}
          <div className="h-16" />
          <button
            onClick={() => handlePress('0')}
            className="h-16 rounded-2xl bg-white hover:bg-gray-100 active:scale-95 text-xl font-bold text-gray-800 shadow-2xs border border-gray-100 flex items-center justify-center transition-all"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            className="h-16 rounded-2xl bg-white hover:bg-gray-100 active:scale-95 text-gray-600 shadow-2xs border border-gray-100 flex items-center justify-center transition-all"
          >
            <Delete className="w-6 h-6" />
          </button>
        </div>

        <div className="text-center pt-2">
          <p className="text-[11px] text-gray-400 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            100% Encrypted & Stored Locally
          </p>
        </div>
      </div>
    </div>
  );
}
