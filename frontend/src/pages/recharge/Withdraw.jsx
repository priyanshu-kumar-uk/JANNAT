import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownToLine,
  Building2,
  Smartphone,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RefreshCw,
  HelpCircle,
  User,
  Landmark,
  Hash,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import useWithdraw from '../../hooks/useWithdraw';

const QUICK_AMOUNTS = [100, 300, 500, 1000, 2500, 5000];

const STATUS_CONFIG = {
  Approved: {
    label: 'Approved',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Icon: CheckCircle2,
    iconClass: 'text-emerald-500',
  },
  Pending: {
    label: 'Pending Review',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    Icon: Clock,
    iconClass: 'text-amber-500',
  },
  Rejected: {
    label: 'Rejected (Refunded)',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    Icon: XCircle,
    iconClass: 'text-red-500',
  },
};

const Withdraw = () => {
  const { user, isAuthenticated, handleFetchProfile } = useAuth();
  const {
    withdrawals,
    savedPayoutDetails,
    remainingSpendAmount,
    minWithdrawAmount,
    loading,
    submitting,
    error,
    successMessage,
    handleFetchWithdrawals,
    handleCreateWithdrawal,
    handleClearWithdrawFeedback,
  } = useWithdraw();

  const [withdrawAmount, setWithdrawAmount] = useState('100');
  const [selectedMethod, setSelectedMethod] = useState('UPI');
  const [upiIdInput, setUpiIdInput] = useState(null);
  const [accountHolderNameInput, setAccountHolderNameInput] = useState(null);
  const [bankNameInput, setBankNameInput] = useState(null);
  const [accountNumberInput, setAccountNumberInput] = useState(null);
  const [ifscInput, setIfscInput] = useState(null);
  const [saveDetails, setSaveDetails] = useState(true);

  const availableBalance = Number(user?.amount || 0);

  const upiId =
    upiIdInput !== null ? upiIdInput : savedPayoutDetails?.upiId || '';
  const accountHolderName =
    accountHolderNameInput !== null
      ? accountHolderNameInput
      : savedPayoutDetails?.accountHolderName || user?.name || '';
  const bankName =
    bankNameInput !== null
      ? bankNameInput
      : savedPayoutDetails?.bankName || '';
  const accountNumber =
    accountNumberInput !== null
      ? accountNumberInput
      : savedPayoutDetails?.accountNumber || '';
  const ifsc =
    ifscInput !== null ? ifscInput : savedPayoutDetails?.ifsc || '';

  useEffect(() => {
    if (isAuthenticated) {
      handleFetchWithdrawals();
    }
  }, [isAuthenticated, handleFetchWithdrawals]);

  const onRefreshHistory = async () => {
    await Promise.all([handleFetchWithdrawals(), handleFetchProfile()]);
  };

  const onSelectMax = () => {
    handleClearWithdrawFeedback();
    if (availableBalance <= 0) {
      setWithdrawAmount('0');
      return;
    }
    const maxWhole = Math.floor(availableBalance * 100) / 100;
    setWithdrawAmount(String(maxWhole));
  };

  const onSubmitWithdraw = async (e) => {
    e.preventDefault();
    const res = await handleCreateWithdrawal({
      amount: withdrawAmount,
      method: selectedMethod,
      upiId,
      accountHolderName,
      bankName,
      accountNumber,
      ifsc,
      saveDetails,
    });
    if (res?.success) {
      handleFetchProfile();
    }
  };

  const numericAmount = Number(withdrawAmount || 0);
  const isInsufficient = isAuthenticated && numericAmount > availableBalance;
  const hasMinBalance = availableBalance >= minWithdrawAmount;
  const hasRemainingSpend = remainingSpendAmount > 0;
  const isAmountBelowMin = numericAmount > 0 && numericAmount < minWithdrawAmount;
  const canSubmitWithdraw =
    isAuthenticated &&
    !submitting &&
    hasMinBalance &&
    !hasRemainingSpend &&
    numericAmount >= minWithdrawAmount &&
    numericAmount <= availableBalance;

  return (
    <div className="w-full min-h-full bg-white flex flex-col font-sans select-none pb-20 text-black relative">
      {/* Header Bar */}
      <header className="w-full px-3.5 py-3 flex items-center justify-between border-b border-gray-200 bg-white sticky top-0 z-20">
        <Link
          to="/"
          className="p-1 -ml-1 text-black hover:text-blue-600 transition-colors"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </Link>

        <h1 className="text-base font-bold text-black tracking-tight uppercase">
          Withdraw
        </h1>

        <button
          type="button"
          onClick={onRefreshHistory}
          className="text-gray-500 hover:text-black cursor-pointer"
          title="Refresh balance and withdrawal status"
          aria-label="Refresh withdrawal status"
        >
          {isAuthenticated ? (
            <RefreshCw
              size={17}
              className={loading ? 'animate-spin text-blue-600' : ''}
            />
          ) : (
            <HelpCircle size={18} />
          )}
        </button>
      </header>

      <main className="flex-1 overflow-y-auto">
        {/* Available Balance Card */}
        <div className="w-full px-3.5 pt-3">
          <div className="w-full rounded-2xl bg-white p-4 text-black shadow-sm border border-gray-200 flex items-center justify-between">
            <div>
              <span className="text-gray-500 text-[11px] font-semibold tracking-wider uppercase">
                Withdrawable Balance
              </span>
              <div className="flex items-baseline mt-1">
                <span className="text-2xl font-black text-black tracking-tight">
                  ₹{availableBalance.toFixed(2)}
                </span>
                <span className="text-[11px] font-bold text-gray-500 ml-1.5">
                  INR
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
              <ArrowDownToLine size={20} />
            </div>
          </div>
        </div>

        {/* Auth Guard Notice */}
        {!isAuthenticated && (
          <div className="w-full px-3.5 pt-3">
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-center justify-between gap-2">
              <div className="text-xs text-amber-800 font-medium">
                Please login to withdraw funds to your Bank or UPI.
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

        {/* Withdrawal Eligibility & Spend Tracker */}
        {isAuthenticated && (
          <div className="w-full px-3.5 pt-3">
            <div
              className={`rounded-2xl border p-3.5 space-y-2 ${
                hasRemainingSpend || !hasMinBalance
                  ? 'bg-amber-50/70 border-amber-200'
                  : 'bg-emerald-50/70 border-emerald-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-black">
                  Withdrawal Eligibility
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    !hasRemainingSpend && hasMinBalance
                      ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                      : 'bg-amber-100 text-amber-800 border-amber-300'
                  }`}
                >
                  {!hasRemainingSpend && hasMinBalance
                    ? 'Ready to Withdraw'
                    : 'Requirements Pending'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-white border border-black/5 p-2.5">
                  <span className="text-[10px] text-gray-500 font-semibold block">
                    Minimum Balance
                  </span>
                  <span
                    className={`text-xs font-black font-mono ${
                      hasMinBalance ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    ₹{minWithdrawAmount} {hasMinBalance ? '✓ Met' : '(Need ₹' + (minWithdrawAmount - availableBalance).toFixed(0) + ')'}
                  </span>
                </div>

                <div className="rounded-xl bg-white border border-black/5 p-2.5">
                  <span className="text-[10px] text-gray-500 font-semibold block">
                    Remaining Game Spend
                  </span>
                  <span
                    className={`text-xs font-black font-mono ${
                      hasRemainingSpend ? 'text-amber-700' : 'text-emerald-600'
                    }`}
                  >
                    {hasRemainingSpend
                      ? `₹${remainingSpendAmount.toLocaleString('en-IN')} left`
                      : '₹0 ✓ Completed'}
                  </span>
                </div>
              </div>

              {hasRemainingSpend && (
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <p className="text-[11px] text-amber-800 leading-snug">
                    Bet ₹{remainingSpendAmount.toLocaleString('en-IN')} more in games to unlock withdrawal.
                  </p>
                  <Link
                    to="/parity"
                    className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold shrink-0"
                  >
                    Play Now
                  </Link>
                </div>
              )}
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
                onClick={handleClearWithdrawFeedback}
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
                <CheckCircle2
                  size={15}
                  className="shrink-0 mt-0.5 text-emerald-600"
                />
                <span className="text-xs font-semibold leading-snug">
                  {successMessage}
                </span>
              </div>
              <button
                type="button"
                onClick={handleClearWithdrawFeedback}
                className="text-emerald-600 hover:text-emerald-800 text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        <form onSubmit={onSubmitWithdraw}>
          {/* Quick Amount Selector */}
          <div className="w-full px-3.5 pt-4">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-black uppercase tracking-wider">
                Withdrawal Amount
              </label>
              <button
                type="button"
                onClick={onSelectMax}
                disabled={!isAuthenticated || availableBalance <= 0}
                className="text-[11px] font-bold text-blue-600 hover:underline disabled:text-gray-400 cursor-pointer"
              >
                Withdraw All (₹{availableBalance.toLocaleString('en-IN')})
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {QUICK_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    handleClearWithdrawFeedback();
                    setWithdrawAmount(String(amt));
                  }}
                  className={`py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    Number(withdrawAmount) === amt
                      ? 'border-blue-600 bg-blue-50 text-blue-600'
                      : 'border-gray-300 bg-white text-black hover:border-gray-400'
                  }`}
                >
                  ₹{amt.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Amount Input */}
          <div className="w-full px-3.5 pt-3">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-black font-bold text-sm">
                ₹
              </span>
              <input
                type="number"
                min={minWithdrawAmount}
                step="0.01"
                value={withdrawAmount}
                onChange={(e) => {
                  handleClearWithdrawFeedback();
                  setWithdrawAmount(e.target.value);
                }}
                placeholder={`Min ₹${minWithdrawAmount}`}
                className={`w-full pl-8 pr-16 py-2.5 bg-gray-50 text-black font-bold text-sm rounded-xl border focus:outline-none ${
                  isInsufficient || isAmountBelowMin
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-gray-200 focus:border-blue-500'
                }`}
              />
              <button
                type="button"
                onClick={onSelectMax}
                disabled={!isAuthenticated || availableBalance <= 0}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200 text-blue-600 text-[10px] font-bold hover:bg-blue-100 disabled:opacity-40 cursor-pointer"
              >
                MAX
              </button>
            </div>
            {isAmountBelowMin && (
              <p className="text-[11px] text-red-600 font-semibold mt-1">
                Minimum withdrawal amount is ₹{minWithdrawAmount}.
              </p>
            )}
            {isInsufficient && (
              <p className="text-[11px] text-red-600 font-semibold mt-1">
                Amount exceeds your available balance of ₹
                {availableBalance.toLocaleString('en-IN')}.
              </p>
            )}
          </div>

          {/* Payout Method Selector */}
          <div className="w-full px-3.5 pt-4">
            <label className="text-xs font-bold text-black uppercase tracking-wider block mb-2">
              Withdraw To
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  handleClearWithdrawFeedback();
                  setSelectedMethod('UPI');
                }}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                  selectedMethod === 'UPI'
                    ? 'border-blue-600 bg-blue-50/50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    selectedMethod === 'UPI'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  <Smartphone size={16} />
                </div>
                <div>
                  <span className="text-xs font-bold text-black block">
                    UPI ID
                  </span>
                  <span className="text-[10px] text-gray-500">
                    Fast Transfer
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  handleClearWithdrawFeedback();
                  setSelectedMethod('Bank Transfer');
                }}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                  selectedMethod === 'Bank Transfer'
                    ? 'border-blue-600 bg-blue-50/50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    selectedMethod === 'Bank Transfer'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  <Building2 size={16} />
                </div>
                <div>
                  <span className="text-xs font-bold text-black block">
                    Bank Account
                  </span>
                  <span className="text-[10px] text-gray-500">
                    IMPS / NEFT
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Method Details Form */}
          <div className="w-full px-3.5 pt-3">
            <div className="rounded-2xl border border-gray-200 bg-white p-4 space-y-3 shadow-xs">
              {selectedMethod === 'UPI' ? (
                <>
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                      UPI ID *
                    </label>
                    <div className="relative">
                      <Smartphone
                        size={14}
                        className="text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
                      />
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiIdInput(e.target.value)}
                        placeholder="yourname@okaxis or phone@ybl"
                        className="w-full pl-8 pr-4 py-2.5 bg-gray-50 text-black font-medium text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                      Beneficiary Name (Optional)
                    </label>
                    <div className="relative">
                      <User
                        size={14}
                        className="text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
                      />
                      <input
                        type="text"
                        value={accountHolderName}
                        onChange={(e) => setAccountHolderNameInput(e.target.value)}
                        placeholder="Account holder name"
                        className="w-full pl-8 pr-4 py-2.5 bg-gray-50 text-black font-medium text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                      Account Holder Name *
                    </label>
                    <div className="relative">
                      <User
                        size={14}
                        className="text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
                      />
                      <input
                        type="text"
                        value={accountHolderName}
                        onChange={(e) => setAccountHolderNameInput(e.target.value)}
                        placeholder="Full name as per bank passbook"
                        className="w-full pl-8 pr-4 py-2.5 bg-gray-50 text-black font-medium text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                      Bank Name (Optional)
                    </label>
                    <div className="relative">
                      <Landmark
                        size={14}
                        className="text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
                      />
                      <input
                        type="text"
                        value={bankName}
                        onChange={(e) => setBankNameInput(e.target.value)}
                        placeholder="e.g. HDFC Bank, SBI, ICICI"
                        className="w-full pl-8 pr-4 py-2.5 bg-gray-50 text-black font-medium text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                      Bank Account Number *
                    </label>
                    <div className="relative">
                      <Hash
                        size={14}
                        className="text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={18}
                        value={accountNumber}
                        onChange={(e) =>
                          setAccountNumberInput(
                            e.target.value.replace(/\D/g, '').slice(0, 18)
                          )
                        }
                        placeholder="Enter 9 to 18 digit account number"
                        className="w-full pl-8 pr-4 py-2.5 bg-gray-50 text-black font-mono font-bold text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                      IFSC Code *
                    </label>
                    <div className="relative">
                      <Building2
                        size={14}
                        className="text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
                      />
                      <input
                        type="text"
                        maxLength={11}
                        value={ifsc}
                        onChange={(e) =>
                          setIfscInput(
                            e.target.value
                              .toUpperCase()
                              .replace(/[^A-Z0-9]/g, '')
                              .slice(0, 11)
                          )
                        }
                        placeholder="e.g. HDFC0001245"
                        className="w-full pl-8 pr-14 py-2.5 bg-gray-50 text-black font-mono font-bold text-xs uppercase rounded-xl border border-gray-200 focus:outline-none focus:border-blue-600"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-gray-400">
                        {ifsc.length}/11
                      </span>
                    </div>
                  </div>
                </>
              )}

              <label className="flex items-center gap-2 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveDetails}
                  onChange={(e) => setSaveDetails(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-[11px] font-medium text-gray-600">
                  Save {selectedMethod === 'UPI' ? 'UPI ID' : 'bank details'} for
                  future withdrawals
                </span>
              </label>
            </div>
          </div>

          {/* Submit Button */}
          <div className="w-full px-3.5 pt-4">
            <button
              type="submit"
              disabled={!canSubmitWithdraw}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-sm active:scale-[0.98] transition-all cursor-pointer"
            >
              {submitting
                ? 'Submitting Request...'
                : hasRemainingSpend
                  ? `Spend ₹${remainingSpendAmount.toLocaleString('en-IN')} in Games to Unlock`
                  : !hasMinBalance && isAuthenticated
                    ? `Minimum ₹${minWithdrawAmount} Balance Required`
                    : `Withdraw ₹${(numericAmount > 0 ? numericAmount : 0).toLocaleString('en-IN')} via ${selectedMethod}`}
            </button>
          </div>
        </form>

        {/* Withdrawal Terms & Conditions */}
        <div className="w-full px-3.5 pt-4">
          <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 text-xs text-gray-600 space-y-2">
            <div className="flex items-center gap-2 text-black font-bold">
              <ShieldCheck size={15} className="text-emerald-600 shrink-0" />
              <span>Withdrawal Terms & Conditions</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              1. <span className="font-semibold text-black">Minimum ₹{minWithdrawAmount} Requirement:</span> You must have at least ₹{minWithdrawAmount} in your wallet, and the minimum withdrawal amount is ₹{minWithdrawAmount} per request.
            </p>
            <p className="text-[11px] leading-relaxed">
              2. <span className="font-semibold text-black">100% Deposit Spend Rule:</span> All deposited money must be spent in games before withdrawing. For example, if you deposit ₹200 and bet ₹10 per round, you need to play 20 rounds (₹200 total wagered) so your remaining spend becomes ₹0 — after that you can withdraw all your money.
            </p>
            <p className="text-[11px] leading-relaxed">
              3. <span className="font-semibold text-black">Verification & Refunds:</span> Double-check your UPI ID or Bank Account & IFSC code before submitting. Held funds are automatically refunded if a request is rejected.
            </p>
          </div>
        </div>

        {/* Recent Withdrawal Records */}
        <div className="w-full px-3.5 pt-4 mb-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold text-black uppercase tracking-wider">
              Withdrawal History
            </h3>
            {isAuthenticated && (
              <button
                type="button"
                onClick={onRefreshHistory}
                className="text-[10px] text-blue-600 font-semibold hover:underline cursor-pointer flex items-center gap-1"
              >
                <RefreshCw
                  size={10}
                  className={loading ? 'animate-spin' : ''}
                />
                <span>Refresh</span>
              </button>
            )}
          </div>

          {!isAuthenticated ? (
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl text-center text-xs text-gray-400">
              Sign in to view your withdrawal history.
            </div>
          ) : loading && withdrawals.length === 0 ? (
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl text-center text-xs text-gray-400">
              Loading withdrawal history...
            </div>
          ) : withdrawals.length === 0 ? (
            <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl text-center text-xs text-gray-400">
              No withdrawal requests yet.
            </div>
          ) : (
            <div className="space-y-2">
              {withdrawals.map((item) => {
                const statusMeta =
                  STATUS_CONFIG[item.status] || STATUS_CONFIG.Pending;
                const StatusIcon = statusMeta.Icon;

                return (
                  <div
                    key={item.id}
                    className="p-3 bg-white border border-gray-200 rounded-xl flex items-center justify-between gap-2 shadow-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <StatusIcon
                        size={16}
                        className={`${statusMeta.iconClass} shrink-0`}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-black truncate">
                            {item.method}
                          </span>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${statusMeta.badgeClass}`}
                          >
                            {statusMeta.label}
                          </span>
                        </div>
                        <p className="text-[11px] font-medium text-gray-600 truncate font-mono">
                          {item.destination}
                          {item.ifsc && item.ifsc !== '-'
                            ? ` • ${item.ifsc}`
                            : ''}
                        </p>
                        <p className="text-[10px] text-gray-400 truncate">
                          {item.date} • {item.orderId}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-black text-black font-mono shrink-0">
                      -₹{Number(item.amount).toLocaleString('en-IN')}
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

export default Withdraw;
