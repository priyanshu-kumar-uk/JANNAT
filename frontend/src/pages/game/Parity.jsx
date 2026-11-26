import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PlaceBet from '../../components/games/PlaceBet';
import useAuth from '../../hooks/useAuth';
import useParity from '../../hooks/useParity';

const Parity = () => {

  const { user } = useAuth();
  const { currentPeriod, remainingSeconds, loading, handleFetchCurrentPeriod } = useParity();
  const [placeBet, setPlaceBet] = useState(false);
  const [selectedBet, setSelectedBet] = useState('GREEN');
  const [recordPage, setRecordPage] = useState(1);
  const [activeTab, setActiveTab] = useState('record');
  const [orders, setOrders] = useState([
    {
      period: '20261024341',
      id: '9812',
      selected: 'Green',
      amount: 10.0,
      payout: 19.6,
      status: 'Won',
    },
  ]);

  useEffect(() => {
    handleFetchCurrentPeriod();
  }, [handleFetchCurrentPeriod]);

  const periodNumber = currentPeriod?.periodId ?? currentPeriod?._id;
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  const handleOpenBet = (selection) => {
    setSelectedBet(selection);
    setPlaceBet(true);
  };

  const handleBetConfirm = (betData) => {
    const newOrder = {
      period: periodNumber ? String(periodNumber) : '---',
      id: String(Math.floor(1000 + Math.random() * 9000)),
      selected: betData.selected,
      amount: betData.totalAmount,
      status: 'Pending',
    };
    setOrders((prev) => [newOrder, ...prev]);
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
      {placeBet && (
        <PlaceBet
          setPlaceBet={setPlaceBet}
          selected={selectedBet}
          gameName="Fast-Parity"
          onConfirm={handleBetConfirm}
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
            <span className="text-xs font-black text-black">{user?.amount.toFixed(2)}</span>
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
          <span className="text-gray-500 text-xs font-normal">Count Down</span>
          <div className="flex items-center gap-1 mt-1 font-mono">
            <div className="w-[20px] h-7 bg-white border border-gray-300 rounded flex items-center justify-center shadow-xs">
              <span className="text-base font-bold text-black">{Math.floor(minutes / 10)}</span>
            </div>
            <div className="w-[20px] h-7 bg-white border border-gray-300 rounded flex items-center justify-center shadow-xs">
              <span className="text-base font-bold text-black">{minutes % 10}</span>
            </div>
            <span className="text-base font-black text-black mx-0.5">:</span>
            <div className="w-[20px] h-7 bg-white border border-gray-300 rounded flex items-center justify-center shadow-xs">
              <span className="text-base font-bold text-black">{Math.floor(seconds / 10)}</span>
            </div>
            <div className="w-[20px] h-7 bg-white border border-gray-300 rounded flex items-center justify-center shadow-xs">
              <span className="text-base font-bold text-black">{seconds % 10}</span>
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
              className={`w-full py-2.5 px-1 rounded-lg ${btn.bg} text-white flex flex-col items-center justify-center shadow-xs active:scale-95 transition-all cursor-pointer`}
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
              onClick={() => handleOpenBet(num)}
              className="h-10 rounded-lg bg-sky-300 hover:bg-sky-400 border border-gray-300 shadow-xs flex items-center justify-center relative transition-all active:scale-95 cursor-pointer"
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
              className={`w-full py-2.5 px-1 rounded-lg ${btn.bg} text-white flex flex-col items-center justify-center shadow-xs active:scale-95 transition-all cursor-pointer`}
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
                {[
                  { p: '20261024341', n: 7, color: 'green', type: 'Big' },
                  { p: '20261024340', n: 2, color: 'red', type: 'Small' },
                  { p: '20261024339', n: 3, color: 'green', type: 'Small' },
                  { p: '20261024338', n: 0, color: 'red', type: 'Small' },
                  { p: '20261024337', n: 8, color: 'red', type: 'Big' },
                  { p: '20261024336', n: 5, color: 'green', type: 'Big' },
                  { p: '20261024335', n: 1, color: 'green', type: 'Small' },
                  { p: '20261024334', n: 6, color: 'red', type: 'Big' },
                  { p: '20261024333', n: 4, color: 'red', type: 'Small' },
                  { p: '20261024332', n: 9, color: 'green', type: 'Big' },
                ].map((item, index) => {
                  const isGreen = item.color.toLowerCase().includes('green');
                  const isViolet = item.color.toLowerCase().includes('violet');

                  return (
                    <tr key={`${item.p}-${index}`} className="hover:bg-gray-50/60 transition-colors">
                      <td className="py-2 px-3 font-medium text-gray-600 text-sm">
                        {item.p}
                      </td>
                      <td className="py-2 px-2 text-center  font-semibold text-sm text-gray-900">
                        {item.n}
                      </td>
                      <td className="py-2 px-2 text-center">
                        <span
                          className={`text-xs font-semibold uppercase ${item.type.toLowerCase() === 'big' ? 'text-amber-200 rounded-full bg-amber-900 px-4' : 'text-blue-100 rounded-full bg-sky-900 px-3'
                            }`}
                        >
                          {item.type}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-right">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          <span
                            className={`w-4 h-4 rounded-full ${isGreen ? 'bg-emerald-500' : isViolet ? 'bg-purple-500' : 'bg-rose-500'
                              }`}
                          />

                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Table Pagination Footer */}
            <div className="flex items-center justify-between px-3 py-2 border-t border-gray-100 bg-gray-50/50">
              <button
                type="button"
                disabled={recordPage <= 1}
                onClick={() => setRecordPage((prev) => Math.max(1, prev - 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 active:scale-95 transition-all shadow-2xs disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
                <span>Previous</span>
              </button>

              <span className="text-xs font-mono font-medium text-gray-500">
                {recordPage} / 10
              </span>

              <button
                type="button"
                onClick={() => setRecordPage((prev) => prev + 1)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 active:scale-95 transition-all shadow-2xs cursor-pointer"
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
          {orders.length === 0 ? (
            <div className="w-full py-8 text-center text-xs text-gray-400 border border-dashed border-gray-200 rounded-xl bg-white">
              No orders placed yet
            </div>
          ) : (
            <div className="space-y-2">
              {orders.map((ord, idx) => {
                const isGreen = String(ord.selected).toUpperCase().includes('GREEN');
                const isViolet = String(ord.selected).toUpperCase().includes('VIOLET');
                const isBig = String(ord.selected).toUpperCase().includes('BIG');
                const isSmall = String(ord.selected).toUpperCase().includes('SMALL');

                const selColorClass = isGreen
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                  : isViolet
                    ? 'border-purple-600 bg-purple-50 text-purple-700'
                    : isBig
                      ? 'border-sky-600 bg-sky-50 text-sky-700'
                      : isSmall
                        ? 'border-amber-600 bg-amber-50 text-amber-700'
                        : 'border-rose-600 bg-rose-50 text-rose-700';

                return (
                  <div key={ord.id || idx} className="border border-gray-200 rounded-xl p-2.5 shadow-2xs space-y-1.5 bg-white">
                    {/* Line 1: Period info & Net Result */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-bold text-black font-mono">
                          Period {ord.period}
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono">
                          #{ord.id}
                        </span>
                      </div>
                      {ord.payout ? (
                        <span className="text-[11px] font-bold border border-emerald-200 bg-emerald-50 px-2 py-0.5 rounded-full text-emerald-700">
                          +₹{ord.payout.toFixed(2)}
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold border border-amber-200 bg-amber-50 px-2 py-0.5 rounded-full text-amber-700">
                          {ord.status}
                        </span>
                      )}
                    </div>

                    {/* Line 2: Selection, Status & Bet Amount */}
                    <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase ${selColorClass}`}>
                          {ord.selected}
                        </span>
                        <span className={`text-[11px] font-bold ${ord.status === 'Won' ? 'text-emerald-600' : ord.status === 'Lost' ? 'text-rose-600' : 'text-amber-500'}`}>
                          {ord.status}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-gray-700 font-mono">
                        ₹{Number(ord.amount).toFixed(2)}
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