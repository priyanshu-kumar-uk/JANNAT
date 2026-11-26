import React, { useState } from 'react';

const PlaceBet = ({
  setPlaceBet,
  selected = 'RED',
  gameName = 'WinGo 5 minute',
  periodNo,
  locked = false,
  remainingSeconds = 0,
  onConfirm,
  loading = false,
  error = null,
}) => {
  const [balance, setBalance] = useState(1);
  const [quantity, setQuantity] = useState(1);
  const [multiplier, setMultiplier] = useState(1);
  const [agreed, setAgreed] = useState(true);

  // Dynamic theme based on selected color (Red, Green, Violet), sizes (Big, Small), or numbers
  const selStr = String(selected).toUpperCase();
  const isGreen = selStr.includes('GREEN') || ['1', '3', '7', '9'].includes(selStr);
  const isViolet = selStr.includes('VIOLET') || ['0', '5'].includes(selStr);
  const isBig = selStr.includes('BIG');
  const isSmall = selStr.includes('SMALL');

  const theme = isGreen
    ? {
        btn: 'bg-emerald-600 hover:bg-emerald-700',
        badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        activeChip: 'bg-emerald-100 text-emerald-800 border-emerald-300',
        accent: 'accent-emerald-600',
      }
    : isViolet
    ? {
        btn: 'bg-purple-600 hover:bg-purple-700',
        badge: 'bg-purple-50 text-purple-700 border-purple-200',
        activeChip: 'bg-purple-100 text-purple-800 border-purple-300',
        accent: 'accent-purple-600',
      }
    : isBig
    ? {
        btn: 'bg-sky-600 hover:bg-sky-700',
        badge: 'bg-sky-50 text-sky-700 border-sky-200',
        activeChip: 'bg-sky-100 text-sky-800 border-sky-300',
        accent: 'accent-sky-600',
      }
    : isSmall
    ? {
        btn: 'bg-amber-600 hover:bg-amber-700',
        badge: 'bg-amber-50 text-amber-700 border-amber-200',
        activeChip: 'bg-amber-100 text-amber-800 border-amber-300',
        accent: 'accent-amber-600',
      }
    : {
        btn: 'bg-rose-600 hover:bg-rose-700',
        badge: 'bg-rose-50 text-rose-700 border-rose-200',
        activeChip: 'bg-rose-100 text-rose-800 border-rose-300',
        accent: 'accent-rose-600',
      };

  const totalAmount = balance * quantity * multiplier;

  const handleConfirm = async () => {
    if (!agreed || loading || locked) return;
    if (onConfirm) {
      const result = await onConfirm({ selected, balance, quantity, multiplier, totalAmount });
      if (result?.success === false) return;
    }
    setPlaceBet?.(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-[2px] transition-opacity select-none"
      onClick={() => setPlaceBet?.(false)}
    >
      {/* Bottom Sheet Drawer */}
      <div
        className="w-full max-w-[420px] bg-white rounded-t-2xl p-4 pb-6 shadow-2xl flex flex-col gap-4 animate-in slide-in-from-bottom duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-gray-900 tracking-tight">{gameName}</h2>
              {periodNo && (
                <span className="text-[11px] font-mono font-semibold text-gray-500">
                  #{periodNo}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-[11px] text-gray-500">Select:</span>
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold border uppercase ${theme.badge}`}
              >
                {selected}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPlaceBet?.(false)}
            className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-700 transition-colors"
            aria-label="Close"
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Balance Section */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-gray-700">Balance</span>
          <div className="flex items-center gap-1.5">
            {[1, 10, 100, 1000].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setBalance(val)}
                className={`min-w-[42px] py-1 px-2.5 rounded-lg text-xs font-bold font-mono transition-all cursor-pointer ${
                  balance === val
                    ? `${theme.btn} text-white shadow-xs`
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {val}
              </button>
            ))}
          </div>
        </div>

        {/* Quantity Section */}
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-gray-700">Quantity</span>
          <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
            <button
              type="button"
              onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
              className="w-8 h-7.5 flex items-center justify-center text-gray-600 hover:bg-gray-200 active:scale-95 text-sm font-bold transition-colors cursor-pointer"
            >
              -
            </button>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="w-12 h-7.5 text-center text-xs font-bold font-mono bg-white border-x border-gray-200 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setQuantity((prev) => prev + 1)}
              className="w-8 h-7.5 flex items-center justify-center text-gray-600 hover:bg-gray-200 active:scale-95 text-sm font-bold transition-colors cursor-pointer"
            >
              +
            </button>
          </div>
        </div>

        {/* Multiplier Quick Select */}
        <div className="grid grid-cols-6 gap-1.5 pt-0.5">
          {[1, 5, 10, 20, 50, 100].map((mult) => (
            <button
              key={mult}
              type="button"
              onClick={() => setMultiplier(mult)}
              className={`py-1 rounded-md text-[11px] font-mono font-semibold transition-all cursor-pointer ${
                multiplier === mult
                  ? `border ${theme.activeChip} font-bold`
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              x{mult}
            </button>
          ))}
        </div>

        {/* Agreement Checkbox */}
        <div className="flex items-center gap-2 pt-1 text-xs text-gray-600">
          <input
            type="checkbox"
            id="presale-rule"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className={`w-4 h-4 rounded cursor-pointer ${theme.accent}`}
          />
          <label htmlFor="presale-rule" className="cursor-pointer select-none text-[11px]">
            I agree <span className="text-blue-600 font-semibold hover:underline">pre sale rule</span>
          </label>
        </div>

        {/* Locked Warning */}
        {locked && (
          <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold flex items-center justify-between">
            <span>Betting is locked for the last 5 seconds</span>
            <span className="font-mono font-bold">{remainingSeconds}s</span>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {error}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 pt-1">
          <button
            type="button"
            disabled={loading}
            onClick={() => setPlaceBet?.(false)}
            className="flex-1 py-2.5 px-3 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 bg-gray-50 hover:bg-gray-100 active:scale-95 transition-all text-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!agreed || loading || locked}
            onClick={handleConfirm}
            className={`flex-[2] py-2.5 px-3 rounded-xl text-xs font-bold text-white shadow-xs flex items-center justify-center gap-1.5 transition-all ${
              agreed && !loading && !locked
                ? `${theme.btn} active:scale-95 cursor-pointer`
                : 'bg-gray-300 cursor-not-allowed opacity-60'
            }`}
          >
            <span>{loading ? 'Placing...' : locked ? 'Betting Locked' : 'Total Amount'}</span>
            {!loading && !locked && <span className="font-mono font-black">₹{totalAmount.toFixed(2)}</span>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlaceBet;