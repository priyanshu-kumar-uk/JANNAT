import React, { useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  ArrowDownToLine,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  Building2,
  Smartphone,
  RefreshCw,
} from 'lucide-react';

const AdminWithdraw = () => {
  const {
    withdrawals,
    loadingWithdrawals,
    withdrawalsError,
    updatingWithdrawId,
    handleFetchWithdrawals,
    handleUpdateWithdrawStatus,
  } = useOutletContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const stats = useMemo(() => {
    const pending = withdrawals.filter((w) => w.status === 'Pending');
    const approved = withdrawals.filter((w) => w.status === 'Approved');
    const rejected = withdrawals.filter((w) => w.status === 'Rejected');

    return {
      pendingCount: pending.length,
      pendingAmount: pending.reduce((sum, w) => sum + Number(w.amount || 0), 0),
      approvedCount: approved.length,
      approvedAmount: approved.reduce((sum, w) => sum + Number(w.amount || 0), 0),
      rejectedCount: rejected.length,
    };
  }, [withdrawals]);

  const filteredWithdrawals = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return withdrawals.filter((item) => {
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      const matchesSearch =
        !query ||
        String(item.orderId || item.id || '').toLowerCase().includes(query) ||
        String(item.userName || '').toLowerCase().includes(query) ||
        String(item.userPhone || '').toLowerCase().includes(query) ||
        String(item.destination || '').toLowerCase().includes(query) ||
        String(item.accountNumber || '').toLowerCase().includes(query) ||
        String(item.ifsc || '').toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [withdrawals, searchTerm, statusFilter]);

  const statusBadgeClass = (status) => {
    if (status === 'Approved') {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    if (status === 'Rejected') {
      return 'bg-red-50 text-red-700 border-red-200';
    }
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

  return (
    <div className="space-y-6">
      {/* Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-gray-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Pending Payouts
            </p>
            <p className="text-2xl font-black text-black mt-1">
              ₹{stats.pendingAmount.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              {stats.pendingCount} requests waiting
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-gray-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Approved Disbursed
            </p>
            <p className="text-2xl font-black text-black mt-1">
              ₹{stats.approvedAmount.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              {stats.approvedCount} completed payouts
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-gray-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Rejected Requests
            </p>
            <p className="text-2xl font-black text-black mt-1">
              {stats.rejectedCount}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              Returned to player wallet
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-red-600">
            <XCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Full-Width Desktop Withdrawal Queue Table */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-xs overflow-hidden">
        <div className="p-5 border-b border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
              <ArrowDownToLine className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-black">
                Withdrawal Requests Queue
              </h2>
              <p className="text-xs text-gray-400">
                Verify bank/UPI details before approving settlement
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleFetchWithdrawals}
              disabled={loadingWithdrawals}
              className="p-2 rounded-xl border border-gray-200 bg-gray-50 hover:bg-white hover:border-blue-400 text-gray-600 hover:text-blue-600 transition-colors cursor-pointer disabled:opacity-50"
              title="Refresh withdrawal queue"
              aria-label="Refresh withdrawal queue"
            >
              <RefreshCw className={`w-4 h-4 ${loadingWithdrawals ? 'animate-spin' : ''}`} />
            </button>

            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search user, phone, UPI..."
                className="pl-9 pr-3 py-2 text-xs font-medium rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-blue-600 outline-none w-60"
              />
            </div>

            <div className="flex items-center bg-gray-100 p-1 rounded-xl">
              {['All', 'Pending', 'Approved', 'Rejected'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    statusFilter === tab
                      ? 'bg-white text-black shadow-xs'
                      : 'text-gray-500 hover:text-black'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                <th className="py-3 px-6">Request ID</th>
                <th className="py-3 px-4">Player</th>
                <th className="py-3 px-4">Payout Channel</th>
                <th className="py-3 px-4">IFSC</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm">
              {loadingWithdrawals && withdrawals.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-xs text-gray-400">
                    Loading withdrawal requests...
                  </td>
                </tr>
              ) : withdrawalsError && withdrawals.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-xs text-red-600 space-y-2">
                    <p>{withdrawalsError}</p>
                    <button
                      type="button"
                      onClick={handleFetchWithdrawals}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                    >
                      Retry
                    </button>
                  </td>
                </tr>
              ) : filteredWithdrawals.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-xs text-gray-400">
                    No withdrawal requests found for this filter.
                  </td>
                </tr>
              ) : (
                filteredWithdrawals.map((item) => {
                  const isUpdating = updatingWithdrawId === item.id;
                  return (
                  <tr key={item.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-4 px-6">
                      <p className="font-mono text-xs font-bold text-black">
                        {item.orderId || item.id}
                      </p>
                      <p className="text-[11px] text-gray-400">{item.requestedAt}</p>
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-xs font-bold text-blue-600 shrink-0">
                          {(item.userName || 'P').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-black">
                            {item.userName || 'Player'}
                          </p>
                          <p className="text-[11px] text-gray-400 font-mono">
                            {item.userPhone ? `+91 ${item.userPhone}` : '-'}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        {item.method === 'UPI' ? (
                          <Smartphone className="w-4 h-4 text-blue-600 shrink-0" />
                        ) : (
                          <Building2 className="w-4 h-4 text-gray-600 shrink-0" />
                        )}
                        <div>
                          <p className="text-xs font-semibold text-black font-mono">
                            {item.method === 'Bank Transfer' && item.accountNumber
                              ? item.accountNumber
                              : item.destination}
                          </p>
                          <p className="text-[10px] text-gray-400 uppercase font-semibold">
                            {item.method}
                            {item.accountHolderName ? ` • ${item.accountHolderName}` : ''}
                            {item.bankName ? ` • ${item.bankName}` : ''}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 font-mono text-xs text-gray-600">
                      {item.ifsc || '-'}
                    </td>

                    <td className="py-4 px-4 font-black text-black">
                      ₹{Number(item.amount || 0).toLocaleString('en-IN')}
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusBadgeClass(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="py-4 px-6 text-right">
                      {item.status === 'Pending' ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() =>
                              handleUpdateWithdrawStatus(item.id, 'Approved')
                            }
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors disabled:opacity-50"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() =>
                              handleUpdateWithdrawStatus(item.id, 'Rejected')
                            }
                            className="px-3 py-1.5 rounded-lg bg-white border border-gray-200 hover:border-red-300 hover:bg-red-50 text-red-600 text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() =>
                            handleUpdateWithdrawStatus(item.id, 'Pending')
                          }
                          className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-semibold cursor-pointer transition-colors disabled:opacity-50"
                        >
                          Reset to Pending
                        </button>
                      )}
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminWithdraw;
