import React, { useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  IndianRupee,
  Smartphone,
  Hash,
  Plus,
  Clock,
  Trash2,
  Search,
  CheckCircle2,
  XCircle,
  Phone,
  Copy,
  RefreshCw,
} from 'lucide-react';

const STATUS_BADGE_MAP = {
  Verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
  Awaiting_UTR: 'bg-blue-50 text-blue-700 border-blue-200',
  Expired: 'bg-gray-100 text-gray-600 border-gray-200',
};

const STATUS_LABEL_MAP = {
  Verified: 'Verified',
  Pending: 'Pending Review',
  Rejected: 'Rejected',
  Awaiting_UTR: 'Awaiting UTR',
  Expired: 'Expired',
};

const AdminRecharge = () => {
  const {
    recharges,
    loadingRecharges,
    rechargesError,
    updatingRechargeId,
    summaryStats,
    handleFetchRecharges,
    handleAddRecharge,
    handleUpdateRechargeStatus,
    handleDeleteRecharge,
  } = useOutletContext();

  const [formData, setFormData] = useState({
    amount: '',
    upiId: '',
    utr: '',
    userPhone: '',
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [copiedId, setCopiedId] = useState(null);
  const [submittingForm, setSubmittingForm] = useState(false);

  const filteredRecords = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return recharges.filter((rec) => {
      const matchesStatus = statusFilter === 'All' || rec.status === statusFilter;
      const matchesSearch =
        !query ||
        String(rec.orderId || rec.id || '').toLowerCase().includes(query) ||
        String(rec.upiId || rec.merchantUpiId || '').toLowerCase().includes(query) ||
        String(rec.utr || '').toLowerCase().includes(query) ||
        String(rec.userPhone || '').toLowerCase().includes(query) ||
        String(rec.userName || '').toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [recharges, searchTerm, statusFilter]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmittingForm(true);
    const res = await handleAddRecharge(formData);
    setSubmittingForm(false);
    if (res?.success) {
      setFormData({ amount: '', upiId: '', utr: '', userPhone: '' });
    }
  };

  const handleCopyUtr = (id, utr) => {
    if (!utr) return;
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(utr).catch(() => {});
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-6">
      {/* Desktop Top Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-gray-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Verified Volume
            </p>
            <p className="text-2xl font-black text-black mt-1">
              ₹{summaryStats.totalRechargeAmount.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
            <IndianRupee className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-gray-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Verified Records
            </p>
            <p className="text-2xl font-black text-black mt-1">
              {summaryStats.verifiedRecharges}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-gray-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Pending UTR Review
            </p>
            <p className="text-2xl font-black text-black mt-1">
              {summaryStats.pendingRechargesCount}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
            <Clock className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Desktop 12-Column Split: Form Left (4 cols) + Data Table Right (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Add Record Form Card */}
        <div className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="relative rounded-2xl border border-gray-200 bg-white p-6 shadow-xs">
            <div className="absolute -top-px left-1/2 -translate-x-1/2 w-28 h-[2px] bg-blue-600 rounded-full" />

            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-xs">
                <Plus className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-base font-bold text-black">
                  New Recharge Record
                </h2>
                <p className="text-xs text-gray-400">
                  Manually credit a player or log a UTR entry
                </p>
              </div>
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
              {/* Amount Field */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                  <IndianRupee className="w-3.5 h-3.5" />
                  Amount
                </label>
                <div className="relative rounded-xl border border-gray-200 focus-within:border-blue-600 transition-colors">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                    ₹
                  </span>
                  <input
                    type="number"
                    name="amount"
                    min="1"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, amount: e.target.value }))
                    }
                    placeholder="0.00"
                    className="w-full bg-transparent text-black text-sm font-medium pl-8 pr-4 py-2.5 rounded-xl outline-none placeholder:text-gray-300"
                  />
                </div>

                {/* Quick Amount Chips */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[250, 500, 1000, 3500, 10000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, amount: String(preset) }))
                      }
                      className="px-2.5 py-1 rounded-lg bg-gray-50 hover:bg-blue-50 border border-gray-200 hover:border-blue-300 text-[11px] font-semibold text-gray-600 hover:text-blue-600 cursor-pointer transition-colors"
                    >
                      +₹{preset.toLocaleString('en-IN')}
                    </button>
                  ))}
                </div>
              </div>

              {/* User Phone Field */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" />
                  Player Phone (Credits Wallet)
                </label>
                <div className="relative rounded-xl border border-gray-200 focus-within:border-blue-600 transition-colors">
                  <input
                    type="text"
                    name="userPhone"
                    maxLength={10}
                    value={formData.userPhone}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        userPhone: e.target.value.replace(/\D/g, '').slice(0, 10),
                      }))
                    }
                    placeholder="9876543210"
                    className="w-full bg-transparent text-black text-sm font-medium px-4 py-2.5 rounded-xl outline-none placeholder:text-gray-300"
                  />
                </div>
              </div>

              {/* UPI ID Field */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5" />
                  UPI ID
                </label>
                <div className="relative rounded-xl border border-gray-200 focus-within:border-blue-600 transition-colors">
                  <input
                    type="text"
                    name="upiId"
                    value={formData.upiId}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, upiId: e.target.value }))
                    }
                    placeholder="user@paytm"
                    className="w-full bg-transparent text-black text-sm font-medium px-4 py-2.5 rounded-xl outline-none placeholder:text-gray-300"
                  />
                </div>
              </div>

              {/* UTR ID Field */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Hash className="w-3.5 h-3.5" />
                  UTR Number
                </label>
                <div className="relative rounded-xl border border-gray-200 focus-within:border-blue-600 transition-colors">
                  <input
                    type="text"
                    name="utr"
                    maxLength={12}
                    value={formData.utr}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        utr: e.target.value.replace(/\D/g, '').slice(0, 12),
                      }))
                    }
                    placeholder="Enter 12-digit UTR"
                    className="w-full bg-transparent text-black text-sm font-mono font-medium px-4 py-2.5 rounded-xl outline-none placeholder:text-gray-300"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submittingForm}
                className="w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white tracking-wide shadow-sm hover:bg-blue-700 disabled:opacity-60 active:scale-[0.99] cursor-pointer transition-all flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>{submittingForm ? 'Saving...' : 'Add Recharge Record'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Desktop Records Data Table */}
        <div className="lg:col-span-8 rounded-2xl border border-gray-200 bg-white shadow-xs overflow-hidden">
          {/* Table Header + Filters */}
          <div className="p-5 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <h2 className="text-base font-bold text-black">
                Recharge Records
              </h2>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                {filteredRecords.length}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleFetchRecharges}
                disabled={loadingRecharges}
                className="p-2 rounded-xl border border-gray-200 bg-gray-50 hover:bg-white hover:border-blue-400 text-gray-600 hover:text-blue-600 transition-colors cursor-pointer disabled:opacity-50"
                title="Refresh recharge queue"
                aria-label="Refresh recharge queue"
              >
                <RefreshCw className={`w-4 h-4 ${loadingRecharges ? 'animate-spin' : ''}`} />
              </button>

              {/* Search Box */}
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search order, phone, UTR..."
                  className="pl-9 pr-3 py-2 text-xs font-medium rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-blue-600 outline-none w-52"
                />
              </div>

              {/* Status Tabs */}
              <div className="flex items-center bg-gray-100 p-1 rounded-xl">
                {['All', 'Pending', 'Verified', 'Rejected', 'Expired'].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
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

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                  <th className="py-3 px-5">Order / Time</th>
                  <th className="py-3 px-4">Player / Method</th>
                  <th className="py-3 px-4">UTR Number</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm">
                {loadingRecharges && recharges.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-xs text-gray-400">
                      Loading recharge records...
                    </td>
                  </tr>
                ) : rechargesError && recharges.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-xs text-red-600 space-y-2">
                      <p>{rechargesError}</p>
                      <button
                        type="button"
                        onClick={handleFetchRecharges}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                      >
                        Retry
                      </button>
                    </td>
                  </tr>
                ) : filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-xs text-gray-400">
                      No recharge records match your current filters.
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((record) => {
                    const isUpdating = updatingRechargeId === record.id;
                    const canReview = record.status === 'Pending' || record.status === 'Rejected';
                    const badgeClass = STATUS_BADGE_MAP[record.status] || STATUS_BADGE_MAP.Pending;
                    const statusLabel = STATUS_LABEL_MAP[record.status] || record.status;

                    return (
                      <tr
                        key={record.id}
                        className="hover:bg-gray-50/70 transition-colors"
                      >
                        <td className="py-3.5 px-5">
                          <p className="font-mono text-xs font-bold text-black">
                            {record.orderId || record.id}
                          </p>
                          <p className="text-[11px] text-gray-400">{record.date}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="text-xs font-semibold text-black">
                            {record.userName || 'Player'} • {record.method}
                          </p>
                          <p className="text-[11px] text-gray-400 font-mono">
                            {record.userPhone}
                            {record.upiId ? ` • ${record.upiId}` : ''}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          {record.utr ? (
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-xs font-semibold text-gray-800">
                                {record.utr}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopyUtr(record.id, record.utr)}
                                className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-black cursor-pointer"
                                title="Copy UTR"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                              {copiedId === record.id && (
                                <span className="text-[10px] font-bold text-emerald-600">
                                  Copied
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400 italic">Not submitted</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-black text-black font-mono">
                          ₹{Number(record.amount || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${badgeClass}`}
                          >
                            {statusLabel}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {canReview && (
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() => handleUpdateRechargeStatus(record.id, 'Verified')}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors disabled:opacity-50"
                                title="Verify UTR and credit wallet"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Verify</span>
                              </button>
                            )}
                            {record.status === 'Pending' && (
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() => handleUpdateRechargeStatus(record.id, 'Rejected')}
                                className="px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 hover:border-red-300 hover:bg-red-50 text-red-600 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors disabled:opacity-50"
                                title="Reject UTR"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Reject</span>
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() => handleDeleteRecharge(record.id)}
                              className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors cursor-pointer disabled:opacity-50"
                              aria-label="Delete record"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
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
    </div>
  );
};

export default AdminRecharge;
