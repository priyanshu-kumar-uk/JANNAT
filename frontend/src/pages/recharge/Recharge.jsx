import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Zap,
  HelpCircle,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Copy,
  Check,
  ExternalLink,
  RefreshCw,
  ArrowLeft,
  Hash,
  Smartphone,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import useRecharge from '../../hooks/useRecharge';

const GooglePayIcon = () => (
  <div className="w-8 h-8 flex items-center justify-center">
    <svg viewBox="0 0 48 48" className="w-7 h-7">
      <path fill="#4285F4" d="M43.6 20.1H42V20H24v8h11.3C33.7 33.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8.1 3.1l5.7-5.7C34.2 6.5 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.9z" />
      <path fill="#34A853" d="m6.3 14.7 6.6 4.8C14.7 15.6 19 12 24 12c3.1 0 5.9 1.2 8.1 3.1l5.7-5.7C34.2 6.5 29.4 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#FBBC05" d="M24 44c5.2 0 10-1.9 13.6-5.2l-6.3-5.2c-2 1.4-4.5 2.4-7.3 2.4-5.3 0-9.7-3.5-11.3-8.2l-6.6 5.1C9.6 39.6 16.3 44 24 44z" />
      <path fill="#EA4335" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.4-2.2 4.4-4 5.8l6.3 5.2C41.2 35.6 44 30.2 44 24c0-1.3-.1-2.7-.4-3.9z" />
    </svg>
  </div>
);

const PaytmIcon = () => (
  <div className="w-8 h-8 flex items-center justify-center">
    <div className="w-7 h-7 rounded-lg bg-[#002E6E] flex flex-col items-center justify-center p-0.5 shadow-xs">
      <span className="text-[8px] font-black text-white leading-none tracking-tighter">pay</span>
      <span className="text-[8px] font-black text-[#00B9F5] leading-none tracking-tighter">tm</span>
    </div>
  </div>
);

const PhonePeIcon = () => (
  <div className="w-8 h-8 flex items-center justify-center">
    <div className="w-7 h-7 rounded-full bg-[#5F259F] flex items-center justify-center shadow-xs">
      <span className="text-white font-black text-xs font-serif leading-none">पे</span>
    </div>
  </div>
);

const PAYMENT_CHANNELS = [
  {
    id: 'PhonePe',
    name: 'PhonePe',
    subtitle: 'Instant UPI Transfer',
    Icon: PhonePeIcon,
  },
  {
    id: 'Google Pay',
    name: 'Google Pay',
    subtitle: 'Fast Auto Approval',
    Icon: GooglePayIcon,
  },
  {
    id: 'Paytm UPI',
    name: 'Paytm UPI',
    subtitle: 'Direct Wallet / Bank',
    Icon: PaytmIcon,
  },
];

const QUICK_AMOUNTS = [100, 250, 700, 3500, 10000, 50000];

const STATUS_CONFIG = {
  Verified: {
    label: 'Verified',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Icon: CheckCircle2,
    iconClass: 'text-emerald-500',
  },
  Pending: {
    label: 'Pending Admin Check',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    Icon: Clock,
    iconClass: 'text-amber-500',
  },
  Awaiting_UTR: {
    label: 'Awaiting UTR',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    Icon: Clock,
    iconClass: 'text-blue-500',
  },
  Rejected: {
    label: 'Rejected',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    Icon: XCircle,
    iconClass: 'text-red-500',
  },
  Expired: {
    label: 'Expired',
    badgeClass: 'bg-gray-100 text-gray-600 border-gray-200',
    Icon: AlertCircle,
    iconClass: 'text-gray-400',
  },
};

const Recharge = () => {
  const { user, isAuthenticated, handleFetchProfile } = useAuth();
  const {
    recharges,
    activeSession,
    remainingSeconds,
    formattedTimer,
    progressWidthClass,
    loading,
    submitting,
    error,
    successMessage,
    handleFetchRecharges,
    handleInitiateRecharge,
    handleSubmitUtr,
    handleCancelRecharge,
    handleResetExpiredSession,
    handleClearRechargeFeedback,
  } = useRecharge();

  const [rechargeAmount, setRechargeAmount] = useState(100);
  const [selectedMethod, setSelectedMethod] = useState('PhonePe');
  const [utrInput, setUtrInput] = useState('');
  const [payerUpiInput, setPayerUpiInput] = useState('');
  const [copiedField, setCopiedField] = useState(null);

  useEffect(() => {
    if (isAuthenticated) {
      handleFetchRecharges();
    }
  }, [isAuthenticated, handleFetchRecharges]);

  const handleCopyText = (field, text) => {
    if (!text) return;
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(String(text)).catch(() => {});
    }
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const onStartUpiPayment = async () => {
    handleClearRechargeFeedback();
    setUtrInput('');
    setPayerUpiInput('');
    await handleInitiateRecharge({
      amount: rechargeAmount,
      method: selectedMethod,
    });
  };

  const onSubmitUtr = async (e) => {
    e.preventDefault();
    if (!activeSession) return;
    const res = await handleSubmitUtr({
      rechargeId: activeSession.id,
      utr: utrInput,
      upiId: payerUpiInput,
    });
    if (res?.success) {
      setUtrInput('');
      setPayerUpiInput('');
    }
  };

  const onRefreshHistory = async () => {
    await Promise.all([handleFetchRecharges(), handleFetchProfile()]);
  };

  const isSessionExpired =
    activeSession &&
    (activeSession.status === 'Expired' || remainingSeconds <= 0);

  const isUrgent = remainingSeconds > 0 && remainingSeconds <= 60;

  return (
    <div className="w-full min-h-full bg-white flex flex-col font-sans select-none pb-20 text-black relative">
      {/* Header Bar */}
      <header className="w-full px-3.5 py-3 flex items-center justify-between border-b border-gray-200 bg-white sticky top-0 z-20">
        <Link to="/" className="p-1 -ml-1 text-black hover:text-blue-600 transition-colors">
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </Link>

        <h1 className="text-base font-bold text-black tracking-tight uppercase">Recharge</h1>

        <button
          type="button"
          onClick={onRefreshHistory}
          className="text-gray-500 hover:text-black cursor-pointer"
          title="Refresh balance and recharge status"
          aria-label="Refresh recharge status"
        >
          {isAuthenticated ? (
            <RefreshCw size={17} className={loading ? 'animate-spin text-blue-600' : ''} />
          ) : (
            <HelpCircle size={18} />
          )}
        </button>
      </header>

      <main className="flex-1 overflow-y-auto">
        {/* Wallet Balance Display */}
        <div className="w-full px-3.5 pt-3">
          <div className="w-full rounded-2xl bg-white p-4 text-black shadow-sm border border-gray-200 flex items-center justify-between">
            <div>
              <span className="text-gray-500 text-[11px] font-semibold tracking-wider uppercase">
                Available Wallet Balance
              </span>
              <div className="flex items-baseline mt-1">
                <span className="text-2xl font-black text-black tracking-tight">
                  ₹{Number(user?.amount || 0).toFixed(2)}
                </span>
                <span className="text-[11px] font-bold text-gray-500 ml-1.5">INR</span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
              <Zap size={20} />
            </div>
          </div>
        </div>

        {/* Auth Guard Notice */}
        {!isAuthenticated && (
          <div className="w-full px-3.5 pt-3">
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-center justify-between gap-2">
              <div className="text-xs text-amber-800 font-medium">
                Please login to recharge your wallet via UPI.
              </div>
              <Link
                to="/login"
                className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold shrink-0 hover:bg-blue-700"
              >
                Login
              </Link>
            </div>
          </div>
        )}

        {/* Feedback Alerts */}
        {error && (
          <div className="w-full px-3.5 pt-3">
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 flex items-start justify-between gap-2 text-red-700">
              <div className="flex items-start gap-2">
                <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-600" />
                <span className="text-xs font-semibold leading-snug">{error}</span>
              </div>
              <button
                type="button"
                onClick={handleClearRechargeFeedback}
                className="text-red-500 hover:text-red-700 text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {successMessage && (
          <div className="w-full px-3.5 pt-3">
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start justify-between gap-2 text-emerald-700">
              <div className="flex items-start gap-2">
                <CheckCircle2 size={15} className="shrink-0 mt-0.5 text-emerald-600" />
                <span className="text-xs font-semibold leading-snug">{successMessage}</span>
              </div>
              <button
                type="button"
                onClick={handleClearRechargeFeedback}
                className="text-emerald-600 hover:text-emerald-800 text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {activeSession ? (
          /* Step 2: Active 5-Minute UPI Payment & UTR Submission */
          <div className="w-full px-3.5 pt-4 space-y-3">
            {/* Timer & Order Banner */}
            <div
              className={`rounded-2xl border p-4 shadow-xs ${
                isSessionExpired
                  ? 'bg-red-50 border-red-200'
                  : isUrgent
                    ? 'bg-amber-50 border-amber-200'
                    : 'bg-blue-50/70 border-blue-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
                    {isSessionExpired ? 'Session Timed Out' : 'Submit UTR Within 5 Minutes'}
                  </span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-xl font-black text-black">
                      ₹{Number(activeSession.amount).toLocaleString('en-IN')}
                    </span>
                    <span className="text-[11px] font-semibold text-gray-500 font-mono">
                      • {activeSession.orderId}
                    </span>
                  </div>
                </div>

                <div
                  className={`px-3 py-1.5 rounded-xl border font-mono text-sm font-black flex items-center gap-1.5 ${
                    isSessionExpired
                      ? 'bg-red-100 border-red-300 text-red-700'
                      : isUrgent
                        ? 'bg-amber-100 border-amber-300 text-amber-800'
                        : 'bg-white border-blue-200 text-blue-700'
                  }`}
                >
                  <Clock size={14} />
                  <span>{isSessionExpired ? '00:00' : formattedTimer}</span>
                </div>
              </div>

              {/* Countdown Progress Bar (Tailwind width utilities only) */}
              <div className="w-full h-1.5 bg-white/80 rounded-full overflow-hidden mt-3 border border-black/5">
                <div
                  className={`h-full transition-all duration-500 rounded-full ${progressWidthClass} ${
                    isSessionExpired
                      ? 'bg-red-500'
                      : isUrgent
                        ? 'bg-amber-500'
                        : 'bg-blue-600'
                  }`}
                />
              </div>
            </div>

            {isSessionExpired ? (
              <div className="rounded-2xl border border-red-200 bg-white p-4 text-center space-y-3">
                <AlertCircle size={28} className="text-red-500 mx-auto" />
                <div>
                  <h3 className="text-sm font-bold text-black">
                    5-Minute Payment Window Expired
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    UTR submission closed for order {activeSession.orderId}. If you already paid, contact support or start a fresh payment session.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetExpiredSession}
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  Start New Recharge
                </button>
              </div>
            ) : (
              <>
                {/* Step 1: Pay via UPI */}
                <div className="rounded-2xl border border-gray-200 bg-white p-4 space-y-3 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-black uppercase tracking-wider">
                      1. Pay via {activeSession.method}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-200">
                      {activeSession.merchantName}
                    </span>
                  </div>

                  {/* Merchant UPI ID Box */}
                  <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-semibold text-gray-500 uppercase block">
                        Merchant UPI ID
                      </span>
                      <span className="text-xs font-bold text-black font-mono break-all">
                        {activeSession.merchantUpiId}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyText('upi', activeSession.merchantUpiId)}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 hover:border-blue-400 text-[11px] font-bold text-black flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      {copiedField === 'upi' ? (
                        <>
                          <Check size={12} className="text-emerald-600" />
                          <span className="text-emerald-600">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={12} />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Amount Copy Row + Deep Link */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyText('amount', activeSession.amount)}
                      className="py-2.5 px-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-black flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {copiedField === 'amount' ? (
                        <>
                          <Check size={13} className="text-emerald-600" />
                          <span className="text-emerald-600">Amount Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={13} />
                          <span>Copy ₹{activeSession.amount}</span>
                        </>
                      )}
                    </button>

                    <a
                      href={activeSession.upiLink}
                      className="py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors"
                    >
                      <span>Open {activeSession.method}</span>
                      <ExternalLink size={13} />
                    </a>
                  </div>
                </div>

                {/* Step 2: Submit 12-Digit UTR */}
                <form
                  onSubmit={onSubmitUtr}
                  className="rounded-2xl border border-gray-200 bg-white p-4 space-y-3 shadow-xs"
                >
                  <div>
                    <span className="text-xs font-bold text-black uppercase tracking-wider block">
                      2. Submit 12-Digit UTR Number
                    </span>
                    <p className="text-[11px] text-gray-500 mt-0.5">
                      After completing the UPI payment, enter your 12-digit UTR / Ref no. before the timer ends.
                    </p>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                      UTR / Reference Number *
                    </label>
                    <div className="relative">
                      <Hash size={14} className="text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={12}
                        value={utrInput}
                        onChange={(e) => setUtrInput(e.target.value.replace(/\D/g, '').slice(0, 12))}
                        placeholder="Enter 12-digit UTR (e.g. 428190349182)"
                        className="w-full pl-8 pr-14 py-2.5 bg-gray-50 text-black font-mono font-bold text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-blue-600"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-gray-400">
                        {utrInput.length}/12
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                      Your UPI ID (Optional)
                    </label>
                    <div className="relative">
                      <Smartphone size={14} className="text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={payerUpiInput}
                        onChange={(e) => setPayerUpiInput(e.target.value)}
                        placeholder="yourname@okaxis"
                        className="w-full pl-8 pr-4 py-2.5 bg-gray-50 text-black font-medium text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || utrInput.length !== 12}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-sm transition-all cursor-pointer"
                  >
                    {submitting ? 'Submitting UTR...' : 'Submit UTR for Admin Verification'}
                  </button>

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleCancelRecharge(activeSession.id)}
                    className="w-full py-2 text-xs font-semibold text-gray-500 hover:text-black flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft size={13} />
                    <span>Cancel & Change Amount</span>
                  </button>
                </form>
              </>
            )}
          </div>
        ) : (
          /* Step 1: Select Amount & UPI App */
          <>
            {/* Quick Amount Selector */}
            <div className="w-full px-3.5 pt-4">
              <label className="text-xs font-bold text-black uppercase tracking-wider block mb-2">
                Select Amount
              </label>
              <div className="grid grid-cols-3 gap-2">
                {QUICK_AMOUNTS.map((amt) => (
                  <button
                    onClick={() => setRechargeAmount(amt)}
                    key={amt}
                    type="button"
                    className={`py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                      Number(rechargeAmount) === amt
                        ? 'border-blue-600 bg-blue-50 text-blue-600'
                        : 'border-gray-300 bg-white text-black hover:border-gray-400'
                    }`}
                  >
                    ₹{amt.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Input */}
            <div className="w-full px-3.5 pt-3">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-black font-bold text-sm">
                  ₹
                </span>
                <input
                  type="number"
                  min="1"
                  value={rechargeAmount}
                  onChange={(e) => setRechargeAmount(e.target.value)}
                  placeholder="Enter recharge amount"
                  className="w-full pl-8 pr-4 py-2.5 bg-gray-50 text-black font-bold text-sm rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Payment Channels */}
            <div className="w-full px-3.5 pt-4">
              <label className="text-xs font-bold text-black uppercase tracking-wider block mb-2">
                Payment Method (UPI)
              </label>
              <div className="space-y-2">
                {PAYMENT_CHANNELS.map(({ id, name, subtitle, Icon }) => {
                  const isSelected = selectedMethod === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelectedMethod(id)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/40'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon />
                        <div>
                          <h4 className="text-xs font-bold text-black">{name}</h4>
                          <p className="text-[10px] text-gray-500">{subtitle}</p>
                        </div>
                      </div>
                      {isSelected ? (
                        <span className="w-4 h-4 rounded-full border-2 border-blue-600 bg-blue-600 flex items-center justify-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                        </span>
                      ) : (
                        <span className="w-4 h-4 rounded-full border-2 border-gray-300"></span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action Button */}
            <div className="w-full px-3.5 pt-4">
              <button
                onClick={onStartUpiPayment}
                disabled={!isAuthenticated || submitting || Number(rechargeAmount) < 1}
                type="button"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-sm active:scale-[0.98] transition-all cursor-pointer"
              >
                {submitting
                  ? 'Starting UPI Payment...'
                  : `Pay ₹${Number(rechargeAmount || 0).toLocaleString('en-IN')} via ${selectedMethod}`}
              </button>
            </div>
          </>
        )}

        {/* Security & Instructions */}
        <div className="w-full px-3.5 pt-4">
          <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs text-gray-600 space-y-1.5">
            <div className="flex items-center gap-2 text-black font-semibold">
              <ShieldCheck size={15} className="text-emerald-600" />
              <span>100% Safe & Secure UPI Payments</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              • Complete UPI transfer and submit your 12-digit UTR number within 5 minutes.
            </p>
            <p className="text-[11px] leading-relaxed">
              • Admin verifies your UTR and credits your wallet balance promptly.
            </p>
          </div>
        </div>

        {/* Recent Recharge Records */}
        <div className="w-full px-3.5 pt-4 mb-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold text-black uppercase tracking-wider">
              Recent Recharges
            </h3>
            {isAuthenticated && (
              <button
                type="button"
                onClick={onRefreshHistory}
                className="text-[10px] text-blue-600 font-semibold hover:underline cursor-pointer flex items-center gap-1"
              >
                <RefreshCw size={10} className={loading ? 'animate-spin' : ''} />
                <span>Refresh</span>
              </button>
            )}
          </div>

          {!isAuthenticated ? (
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl text-center text-xs text-gray-400">
              Sign in to view your recharge history.
            </div>
          ) : loading && recharges.length === 0 ? (
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl text-center text-xs text-gray-400">
              Loading recharge history...
            </div>
          ) : recharges.length === 0 ? (
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl text-center text-xs text-gray-400">
              No recharge records yet.
            </div>
          ) : (
            <div className="space-y-2">
              {recharges.map((rec) => {
                const statusMeta = STATUS_CONFIG[rec.status] || STATUS_CONFIG.Pending;
                const StatusIcon = statusMeta.Icon;
                return (
                  <div
                    key={rec.id}
                    className="p-3 bg-white border border-gray-200 rounded-xl flex items-center justify-between gap-2 shadow-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <StatusIcon size={16} className={`${statusMeta.iconClass} shrink-0`} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-black truncate">
                            {rec.method}
                          </span>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.label}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-400 truncate">
                          {rec.date} • {rec.orderId}
                          {rec.utr ? ` • UTR: ${rec.utr}` : ''}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-black text-black font-mono shrink-0">
                      +₹{Number(rec.amount).toLocaleString('en-IN')}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Recharge;
