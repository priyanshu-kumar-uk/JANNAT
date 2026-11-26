import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import PlaceBet from '../../components/games/PlaceBet';
import ResultPopup from '../../components/games/ResultPopup';
import useAuth from '../../hooks/useAuth';
import useParity from '../../hooks/useParity';
import useBet from '../../hooks/useBet';

const RECORDS_PER_PAGE = 10;

const Parity = () => {

  const { user, isAuthenticated, handleFetchProfile } = useAuth();
  const {
    currentPeriod,
    remainingSeconds,
    isBettingLocked,
    records,
    loadingRecords,
    loading,
    handleFetchCurrentPeriod,
    handleFetchPeriodRecords,
  } = useParity();
  const {
    bets,
    loadingHistory,
    placingBet,
    error: betError,
    handleFetchBetHistory,
    handlePlaceBet,
    handleClearBetError,
  } = useBet();
  const [placeBet, setPlaceBet] = useState(false);
  const [selectedBet, setSelectedBet] = useState('GREEN');
  const [recordPage, setRecordPage] = useState(1);
  const [activeTab, setActiveTab] = useState('record');
  const [resultPopupData, setResultPopupData] = useState(null);
  const prevPeriodRef = useRef(null);

  useEffect(() => {
    handleFetchCurrentPeriod();
    handleFetchPeriodRecords();
    handleFetchBetHistory();
  }, [handleFetchCurrentPeriod, handleFetchPeriodRecords, handleFetchBetHistory]);

  const periodNumber = currentPeriod?.periodId ?? currentPeriod?._id;
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  useEffect(() => {
    if (!periodNumber) return;

    if (prevPeriodRef.current === null) {
      prevPeriodRef.current = periodNumber;
      return;
    }

    if (prevPeriodRef.current === periodNumber) return;

    const endedPeriod = prevPeriodRef.current;
    prevPeriodRef.current = periodNumber;

    const syncPeriodSettlement = async () => {
      const [recordsRes, historyRes] = await Promise.all([
        handleFetchPeriodRecords(),
        isAuthenticated ? handleFetchBetHistory() : Promise.resolve(null),
        isAuthenticated ? handleFetchProfile() : Promise.resolve(null),
      ]);

      const settledBets = (historyRes?.data ?? []).filter(
        (bet) => Number(bet.periodNo) === Number(endedPeriod) && bet.result !== 'pending'
      );

      if (settledBets.length > 0) {
        const recordList = recordsRes?.data ?? [];
        const matchedPeriod = recordList.find(
          (item) => Number(item._id) === Number(endedPeriod)
        );
        const totalPoint = settledBets.reduce((sum, bet) => sum + Number(bet.betamount || 0), 0);
        const totalPayout = settledBets.reduce((sum, bet) => sum + Number(bet.payout || 0), 0);
        const isWin = totalPayout > 0;

        setResultPopupData({
          isWin,
          resultNumber: matchedPeriod?.result?.number ?? '-',
          period: String(endedPeriod),
          select: settledBets.map((bet) => bet.betOn).join(', '),
          point: totalPoint,
          amount: isWin ? totalPayout : -totalPoint,
        });
      }
    };

    syncPeriodSettlement();
  }, [
    periodNumber,
    isAuthenticated,
    handleFetchPeriodRecords,
    handleFetchBetHistory,
    handleFetchProfile,
  ]);

  useEffect(() => {
    if (activeTab === 'orders' && periodNumber) {
      handleFetchBetHistory();
    }
  }, [activeTab, periodNumber, handleFetchBetHistory]);

  const totalRecordPages = Math.max(1, Math.ceil(records.length / RECORDS_PER_PAGE));
  const safeRecordPage = Math.min(recordPage, totalRecordPages);
  const paginatedRecords = records.slice(
    (safeRecordPage - 1) * RECORDS_PER_PAGE,
    safeRecordPage * RECORDS_PER_PAGE
  );

  const handleOpenBet = (selection) => {
    if (isBettingLocked) return;
    handleClearBetError();
    setSelectedBet(selection);
    setPlaceBet(true);
  };

  const handleBetConfirm = async (betData) => {
    if (!periodNumber) {
      return { success: false, error: 'Current period is not available yet' };
    }
    if (isBettingLocked) {
      return { success: false, error: 'Betting is locked for the last 5 seconds of this period' };
    }
    return await handlePlaceBet({
      betamount: betData.totalAmount,
      betOn: String(betData.selected),
      periodNo: periodNumber,
    });
  };

  const actionButtons = [
    { label: 'Join Green', value: 'GREEN', bg: 'bg-emerald-600 hover:bg-emerald-700', ratio: '1:2' },
    { label: 'Join Violet', value: 'VIOLET', bg: 'bg-purple-600 hover:bg-purple-700', ratio: '1:4.5' },
    { label: 'Join Red', value: 'RED', bg: 'bg-rose-600 hover:bg-rose-700', ratio: '1:2' },
  ];

  const sizeButtons = [
    { label: 'Big', value: 'BIG', bg: 'bg-sky-600 hover:bg-sky-700' },
    { label: 'Small', value: 'SMALL', bg: 'bg-amber-600 hover:bg-amber-700' },
  ];

  return (

    <div className="w-full min-h-full flex flex-col font-sans select-none text-black relative">
      {resultPopupData && (
        <ResultPopup
          isOpen={Boolean(resultPopupData)}
          onClose={() => setResultPopupData(null)}
          isWin={resultPopupData.isWin}
          resultNumber={resultPopupData.resultNumber}
          period={resultPopupData.period}
          select={resultPopupData.select}
          point={resultPopupData.point}
          amount={resultPopupData.amount}
        />
      )}

      {placeBet && (
        <PlaceBet
          setPlaceBet={setPlaceBet}
          selected={selectedBet}
          gameName="Fast-Parity"
          periodNo={periodNumber}
          locked={isBettingLocked}
          remainingSeconds={remainingSeconds}
          onConfirm={handleBetConfirm}
          loading={placingBet}
          error={betError}
        />
      )}

      {/* 1. Header Bar */}
      <div className="w-full px-3.5 py-3 flex items-center justify-between border-b border-gray-200 bg-white sticky top-0 z-20">
        <Link
          to="/"
          className="p-1 -ml-1 text-black hover:text-blue-600 active:scale-90 transition-transform"
          aria-label="Go Back"
        >
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </Link>

        <div className="flex items-center gap-1.5">
          <h1 className="text-base font-bold text-black tracking-tight uppercase">Fast-Parity</h1>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-white border border-gray-300 px-2 py-0.5 rounded-full shadow-xs">
            <span className="text-[10px] font-medium text-gray-500">₹</span>
            <span className="text-xs font-black text-black">{(user?.amount ?? 0).toFixed(2)}</span>
            <Link
              to="/recharge"
              className="ml-0.5 w-4 h-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center text-[10px] font-black active:scale-90"
              title="Recharge Balance"
            >
              +
            </Link>
          </div>

          <a
            href="#rule-section"
            className="flex items-center gap-1 text-black hover:text-blue-600 active:scale-95 transition-transform"
          >
            <span className="w-4 h-4 rounded-full border border-black flex items-center justify-center text-[10px] font-bold">?</span>
            <span className="text-[13px] font-medium">Rule</span>
          </a>
        </div>
      </div>


      {/* 2. Period & Count Down Section */}
      <div className="w-full px-4 bg-sky-50 py-2 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-gray-500 text-xs font-normal">Period</span>
          <span className="text-[20px] font-bold text-black tracking-tight mt-0.5 leading-tight font-mono">
            {periodNumber ?? (loading ? 'Loading...' : '---')}
          </span>
        </div>

        <div className="flex flex-col items-end">
          <div className="flex items-center gap-1.5">
            {Boolean(periodNumber) && isBettingLocked && (
              <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-bold uppercase tracking-wide">
                Locked
              </span>
            )}
            <span className="text-gray-500 text-xs font-normal">Count Down</span>
          </div>
          <div className="flex items-center gap-1 mt-1 font-mono">
            <div className={`w-[20px] h-7 bg-white border rounded flex items-center justify-center shadow-xs ${Boolean(periodNumber) && isBettingLocked ? 'border-rose-300' : 'border-gray-300'}`}>
              <span className={`text-base font-bold ${Boolean(periodNumber) && isBettingLocked ? 'text-rose-600' : 'text-black'}`}>{Math.floor(minutes / 10)}</span>
            </div>
            <div className={`w-[20px] h-7 bg-white border rounded flex items-center justify-center shadow-xs ${Boolean(periodNumber) && isBettingLocked ? 'border-rose-300' : 'border-gray-300'}`}>
              <span className={`text-base font-bold ${Boolean(periodNumber) && isBettingLocked ? 'text-rose-600' : 'text-black'}`}>{minutes % 10}</span>
            </div>
            <span className={`text-base font-black mx-0.5 ${Boolean(periodNumber) && isBettingLocked ? 'text-rose-600' : 'text-black'}`}>:</span>
            <div className={`w-[20px] h-7 bg-white border rounded flex items-center justify-center shadow-xs ${Boolean(periodNumber) && isBettingLocked ? 'border-rose-300' : 'border-gray-300'}`}>
              <span className={`text-base font-bold ${Boolean(periodNumber) && isBettingLocked ? 'text-rose-600' : 'text-black'}`}>{Math.floor(seconds / 10)}</span>
            </div>
            <div className={`w-[20px] h-7 bg-white border rounded flex items-center justify-center shadow-xs ${Boolean(periodNumber) && isBettingLocked ? 'border-rose-300' : 'border-gray-300'}`}>
              <span className={`text-base font-bold ${Boolean(periodNumber) && isBettingLocked ? 'text-rose-600' : 'text-black'}`}>{seconds % 10}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Action Buttons (Join Green, Join Violet, Join Red) */}
      <div className="w-full px-4 mt-2 grid grid-cols-3 gap-2.5">
        {actionButtons.map((btn) => (
          <div key={btn.value} className="flex flex-col items-center">
            <button
              onClick={() => handleOpenBet(btn.value)}
              type="button"
              disabled={isBettingLocked}
              className={`w-full py-2.5 px-1 rounded-lg ${btn.bg} text-white flex flex-col items-center justify-center shadow-xs active:scale-95 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100`}
            >
              <span className="font-bold text-[13px] tracking-tight leading-tight">{btn.label}</span>
            </button>
            <span className="text-gray-500 text-xs mt-1 font-medium">{btn.ratio}</span>
          </div>
        ))}
      </div>

      {/* 4. Number Grid (0 to 9) */}
      <div className="w-full px-4 mt-4">
        <div className="grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((num) => (
            <button
              key={num}
              type="button"
              disabled={isBettingLocked}
              onClick={() => handleOpenBet(num)}
              className="h-10 rounded-lg bg-sky-300 hover:bg-sky-400 border border-gray-300 shadow-xs flex items-center justify-center relative transition-all active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
            >
              <span className="text-lg font-semibold text-white ">{num}</span>
            </button>
          ))}
        </div>
        <div className="w-full text-center text-gray-500 text-xs font-medium mt-1.5">
          1:9
        </div>
      </div>

      {/* 5. Big / Small */}
      <div className="w-full px-4 mt-2 grid grid-cols-2 gap-2.5">
        {sizeButtons.map((btn) => (
          <div key={btn.value} className="flex flex-col items-center">
            <button
              onClick={() => handleOpenBet(btn.value)}
              type="button"
              disabled={isBettingLocked}
              className={`w-full py-2.5 px-1 rounded-lg ${btn.bg} text-white flex flex-col items-center justify-center shadow-xs active:scale-95 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100`}
            >
              <span className="font-bold text-[13px] tracking-tight leading-tight">{btn.label}</span>
            </button>
          </div>
        ))}
      </div>


      {/* 6. Tabs Header (Record / My Orders) */}
      <div className="w-full px-4 mt-5">
        <div className="w-full bg-gray-100 p-1 rounded-xl flex items-center shadow-inner">
          <button
            type="button"
            onClick={() => setActiveTab('record')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer text-center ${activeTab === 'record'
              ? 'bg-white text-black shadow-xs font-black'
              : 'text-gray-500 hover:text-black'
              }`}
          >
            Record
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer text-center ${activeTab === 'orders'
              ? 'bg-white text-black shadow-xs font-black'
              : 'text-gray-500 hover:text-black'
              }`}
          >
            My Orders
          </button>
        </div>
      </div>

      {/* Tab Content: Record */}
      {activeTab === 'record' && (
        <div className="w-full px-4 pt-3 flex flex-col">
          <div className="w-full overflow-hidden border border-gray-200 rounded-xl bg-white shadow-xs">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/80 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                  <th className="py-2 px-3 text-left">Period</th>
                  <th className="py-2 px-2 text-center">Number</th>
                  <th className="py-2 px-2 text-center">Type</th>
                  <th className="py-2 px-3 text-right">Color</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loadingRecords && records.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-xs text-gray-400">
                      Loading records...
                    </td>
                  </tr>
                ) : paginatedRecords.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-xs text-gray-400">
                      No declared records yet
                    </td>
                  </tr>
                ) : (
                  paginatedRecords.map((item, index) => {
                    const colorStr = String(item.result?.color ?? '').toLowerCase();
                    const isGreen = colorStr.includes('green');
                    const isRed = colorStr.includes('red');
                    const isViolet = colorStr.includes('violet');
                    const resultType = String(item.result?.type ?? '');

                    return (
                      <tr key={`${item._id}-${index}`} className="hover:bg-gray-50/60 transition-colors">
                        <td className="py-2 px-3 font-medium text-gray-600 text-sm font-mono">
                          {item._id}
                        </td>
                        <td className="py-2 px-2 text-center font-semibold text-sm text-gray-900">
                          {item.result?.number ?? '-'}
                        </td>
                        <td className="py-2 px-2 text-center">
                          <span
                            className={`text-xs font-semibold uppercase ${resultType.toLowerCase() === 'big' ? 'text-amber-200 rounded-full bg-amber-900 px-4' : 'text-blue-100 rounded-full bg-sky-900 px-3'
                              }`}
                          >
                            {resultType || '-'}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-right">
                          <div className="inline-flex items-center gap-1.5 justify-end">
                            {isGreen && <span className="w-4 h-4 rounded-full bg-emerald-500" />}
                            {isRed && <span className="w-4 h-4 rounded-full bg-rose-500" />}
                            {isViolet && <span className="w-4 h-4 rounded-full bg-purple-500" />}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>

            {/* Table Pagination Footer */}
            <div className="flex items-center justify-between px-3 py-2 border-t border-gray-100 bg-gray-50/50">
              <button
                type="button"
                disabled={safeRecordPage <= 1}
                onClick={() => setRecordPage((prev) => Math.max(1, prev - 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 active:scale-95 transition-all shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
                <span>Previous</span>
              </button>

              <span className="text-xs font-mono font-medium text-gray-500">
                {safeRecordPage} / {totalRecordPages}
              </span>

              <button
                type="button"
                disabled={safeRecordPage >= totalRecordPages}
                onClick={() => setRecordPage((prev) => Math.min(totalRecordPages, prev + 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 active:scale-95 transition-all shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Next</span>
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: My Orders */}
      {activeTab === 'orders' && (
        <div className="w-full px-4 pt-3 flex flex-col">
          {loadingHistory && bets.length === 0 ? (
            <div className="w-full py-8 text-center text-xs text-gray-400 border border-dashed border-gray-200 rounded-xl bg-white">
              Loading orders...
            </div>
          ) : bets.length === 0 ? (
            <div className="w-full py-8 text-center text-xs text-gray-400 border border-dashed border-gray-200 rounded-xl bg-white">
              No orders placed yet
            </div>
          ) : (
            <div className="space-y-2">
              {bets.map((bet, idx) => {
                const selectedValue = String(bet.betOn ?? '');
                const selUpper = selectedValue.toUpperCase();
                const isGreen = selUpper.includes('GREEN') || ['1', '3', '7', '9'].includes(selUpper);
                const isViolet = selUpper.includes('VIOLET') || ['0', '5'].includes(selUpper);
                const isBig = selUpper.includes('BIG');
                const isSmall = selUpper.includes('SMALL');

                const statusLabel =
                  bet.result === 'win'
                    ? 'Won'
                    : bet.result === 'loss'
                      ? 'Lost'
                      : 'Pending';

                const selColorClass = isGreen
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                  : isViolet
                    ? 'border-purple-600 bg-purple-50 text-purple-700'
                    : isBig
                      ? 'border-sky-600 bg-sky-50 text-sky-700'
                      : isSmall
                        ? 'border-amber-600 bg-amber-50 text-amber-700'
                        : 'border-rose-600 bg-rose-50 text-rose-700';

                const statusBadgeClass =
                  statusLabel === 'Won'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : statusLabel === 'Lost'
                      ? 'border-rose-200 bg-rose-50 text-rose-700'
                      : 'border-amber-200 bg-amber-50 text-amber-700';

                const shortId = bet._id ? String(bet._id).slice(-6).toUpperCase() : '---';

                return (
                  <div key={bet._id || idx} className="border border-gray-200 rounded-xl p-2.5 shadow-2xs space-y-1.5 bg-white">
                    {/* Line 1: Period info & Net Result */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-bold text-black font-mono">
                          Period {bet.periodNo}
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono">
                          #{shortId}
                        </span>
                      </div>
                      {bet.payout ? (
                        <span className="text-[11px] font-bold border border-emerald-200 bg-emerald-50 px-2 py-0.5 rounded-full text-emerald-700">
                          +₹{Number(bet.payout).toFixed(2)}
                        </span>
                      ) : (
                        <span className={`text-[10px] font-bold border px-2 py-0.5 rounded-full ${statusBadgeClass}`}>
                          {statusLabel}
                        </span>
                      )}
                    </div>

                    {/* Line 2: Selection, Status & Bet Amount */}
                    <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase ${selColorClass}`}>
                          {selectedValue}
                        </span>
                        <span className={`text-[11px] font-bold ${statusLabel === 'Won' ? 'text-emerald-600' : statusLabel === 'Lost' ? 'text-rose-600' : 'text-amber-500'}`}>
                          {statusLabel}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-gray-700 font-mono">
                        ₹{Number(bet.betamount).toFixed(2)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}


      {/* 8. Rules Section */}
      <div id="rule-section" className="mx-4 my-6 p-4 rounded-2xl bg-gray-50 border border-gray-200 text-xs text-black space-y-2">
        <h4 className="font-bold text-sm text-black flex items-center gap-1.5">
          Fast-Parity Rules
        </h4>
        <p>• <strong>30 seconds 1 issue:</strong> 25 seconds to order, 5 seconds to show lottery result.</p>
        <p>• <strong>Join Green:</strong> 1, 3, 7, 9 pays 2x. 5 pays 1.5x.</p>
        <p>• <strong>Join Red:</strong> 2, 4, 6, 8 pays 2x. 0 pays 1.5x.</p>
        <p>• <strong>Join Violet:</strong> 0 or 5 pays 4.5x.</p>
        <p>• <strong>Select Number:</strong> Matching number pays 9x.</p>
      </div>


    </div>
  );
};

export default Parity;