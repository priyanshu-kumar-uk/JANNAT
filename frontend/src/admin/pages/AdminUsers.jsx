import React, { useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Users,
  Search,
  Wallet,
  UserCheck,
  Ban,
  PlusCircle,
  MinusCircle,
  Share2,
  RefreshCw,
} from 'lucide-react';

const AdminUsers = () => {
  const {
    users,
    loadingUsers,
    usersError,
    updatingUserId,
    summaryStats,
    handleFetchUsers,
    handleAdjustUserBalance,
    handleToggleUserStatus,
  } = useOutletContext();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedUserId, setSelectedUserId] = useState(users[0]?.id || null);
  const [adjustAmount, setAdjustAmount] = useState('');

  const filteredUsers = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return users.filter((u) => {
      const matchesStatus = statusFilter === 'All' || u.status === statusFilter;
      const matchesSearch =
        !query ||
        (u.name || '').toLowerCase().includes(query) ||
        String(u.phone || '').includes(query) ||
        (u.referCode || '').toLowerCase().includes(query) ||
        String(u.id || '').toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [users, searchTerm, statusFilter]);

  const selectedUser = useMemo(
    () => users.find((u) => u.id === selectedUserId) || filteredUsers[0] || null,
    [users, selectedUserId, filteredUsers]
  );

  const onAdjust = async (mode) => {
    if (!selectedUser) return;
    const res = await handleAdjustUserBalance(selectedUser.id, adjustAmount, mode);
    if (res?.success) {
      setAdjustAmount('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top User KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-gray-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Total Players
            </p>
            <p className="text-2xl font-black text-black mt-1">
              {summaryStats.totalUsers}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-gray-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Active Accounts
            </p>
            <p className="text-2xl font-black text-black mt-1">
              {summaryStats.activeUsersCount}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-gray-200 p-5 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Combined Wallet Pool
            </p>
            <p className="text-2xl font-black text-black mt-1">
              ₹{summaryStats.totalUserBalances.toLocaleString('en-IN', {
                maximumFractionDigits: 2,
              })}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
            <Wallet className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Desktop 12-Column Split: Users Table (8 cols) + Selected User Inspector (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Users Table */}
        <div className="xl:col-span-8 rounded-2xl border border-gray-200 bg-white shadow-xs overflow-hidden">
          <div className="p-5 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              <h2 className="text-base font-bold text-black">All Users</h2>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                {filteredUsers.length}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleFetchUsers}
                disabled={loadingUsers}
                className="p-2 rounded-xl border border-gray-200 bg-gray-50 hover:bg-white hover:border-blue-400 text-gray-600 hover:text-blue-600 transition-colors cursor-pointer disabled:opacity-50"
                title="Refresh users"
                aria-label="Refresh users"
              >
                <RefreshCw className={`w-4 h-4 ${loadingUsers ? 'animate-spin' : ''}`} />
              </button>

              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search name, phone, code..."
                  className="pl-9 pr-3 py-2 text-xs font-medium rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-blue-600 outline-none w-56"
                />
              </div>

              <div className="flex items-center bg-gray-100 p-1 rounded-xl">
                {['All', 'Active', 'Blocked'].map((tab) => (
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
                  <th className="py-3 px-5">User</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Refer Code</th>
                  <th className="py-3 px-4">Wallet Balance</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm">
                {loadingUsers && users.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-xs text-gray-400">
                      Loading registered users...
                    </td>
                  </tr>
                ) : usersError && users.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-xs text-red-600 space-y-2">
                      <p>{usersError}</p>
                      <button
                        type="button"
                        onClick={handleFetchUsers}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
                      >
                        Retry
                      </button>
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-xs text-gray-400">
                      {users.length === 0
                        ? 'No registered users found yet.'
                        : 'No users match your search criteria.'}
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const isSelected = selectedUser?.id === u.id;
                    const isUpdating = updatingUserId === u.id;
                    return (
                      <tr
                        key={u.id}
                        onClick={() => setSelectedUserId(u.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-blue-50/50' : 'hover:bg-gray-50/70'
                        }`}
                      >
                        <td className="py-3.5 px-5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                              {(u.name || 'U').charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-xs font-bold text-black">
                                {u.name}
                              </p>
                              <p className="text-[11px] font-mono text-gray-400">
                                {u.id}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-gray-700">
                          +91 {u.phone}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="text-[11px] font-mono font-bold bg-gray-100 text-gray-700 px-2 py-0.5 rounded">
                            {u.referCode}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-black text-black font-mono">
                          ₹{Number(u.amount || 0).toLocaleString('en-IN', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                              u.status === 'Active'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-red-50 text-red-700 border-red-200'
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleUserStatus(u.id);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors disabled:opacity-50 ${
                              u.status === 'Active'
                                ? 'bg-white border-gray-200 text-red-600 hover:bg-red-50 hover:border-red-200'
                                : 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                            }`}
                          >
                            {u.status === 'Active' ? 'Block' : 'Unblock'}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 4 Columns: Sticky User Inspector & Wallet Adjuster */}
        <div className="xl:col-span-4 xl:sticky xl:top-24">
          {selectedUser ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-lg font-black shadow-xs">
                    {(selectedUser.name || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-black">
                      {selectedUser.name}
                    </h3>
                    <p className="text-xs font-mono text-gray-500">
                      +91 {selectedUser.phone}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                    selectedUser.status === 'Active'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-red-50 text-red-700 border-red-200'
                  }`}
                >
                  {selectedUser.status}
                </span>
              </div>

              {/* Balance Card */}
              <div className="rounded-xl bg-blue-50 border border-blue-200 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                  Current Wallet Balance
                </p>
                <p className="text-2xl font-black text-black font-mono mt-1">
                  ₹{selectedUser.amount.toLocaleString('en-IN', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                  <span className="text-gray-400 block text-[11px]">Total Bets</span>
                  <span className="font-bold text-black font-mono">
                    ₹{selectedUser.totalBets.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                  <span className="text-gray-400 block text-[11px]">Total Deposits</span>
                  <span className="font-bold text-black font-mono">
                    ₹{Number(selectedUser.totalDeposits ?? selectedUser.totalRecharged ?? 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                  <span className="text-gray-400 flex items-center gap-1 text-[11px]">
                    <Share2 className="w-3 h-3" />
                    Referred By
                  </span>
                  <span className="font-bold text-black font-mono">
                    {selectedUser.referredBy}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
                  <span className="text-gray-400 block text-[11px]">Joined</span>
                  <span className="font-bold text-black">
                    {selectedUser.joinedAt}
                  </span>
                </div>
              </div>

              {/* Deposit History */}
              <div className="pt-2 border-t border-gray-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Deposit History
                  </span>
                  <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                    {(selectedUser.depositHistory || []).length}
                  </span>
                </div>
                {(!selectedUser.depositHistory || selectedUser.depositHistory.length === 0) ? (
                  <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 text-center text-[11px] text-gray-400">
                    No deposit history yet.
                  </div>
                ) : (
                  <div className="max-h-44 overflow-y-auto space-y-2 pr-1">
                    {selectedUser.depositHistory.map((dep, idx) => (
                      <div
                        key={dep.id || `${dep.createdAt}-${idx}`}
                        className="p-2.5 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-black truncate">
                            {dep.method || 'Manual'}
                            {dep.utr ? ` • ${dep.utr}` : ''}
                          </p>
                          <p className="text-[10px] text-gray-400 truncate">
                            {dep.date || '-'}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-black text-black font-mono">
                            +₹{Number(dep.amount || 0).toLocaleString('en-IN')}
                          </p>
                          <span
                            className={`text-[10px] font-bold ${
                              dep.status === 'Verified'
                                ? 'text-emerald-600'
                                : dep.status === 'Rejected'
                                  ? 'text-red-600'
                                  : 'text-amber-600'
                            }`}
                          >
                            {dep.status || 'Verified'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Balance Adjustment Controls */}
              <div className="pt-2 border-t border-gray-200 space-y-3">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
                  Manual Balance Adjustment
                </label>
                <div className="relative rounded-xl border border-gray-200 focus-within:border-blue-600">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="1"
                    value={adjustAmount}
                    onChange={(e) => setAdjustAmount(e.target.value)}
                    placeholder="Enter amount"
                    className="w-full bg-transparent text-black text-sm font-medium pl-8 pr-4 py-2.5 rounded-xl outline-none placeholder:text-gray-300"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={updatingUserId === selectedUser.id}
                    onClick={() => onAdjust('credit')}
                    className="py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Credit (+)</span>
                  </button>
                  <button
                    type="button"
                    disabled={updatingUserId === selectedUser.id}
                    onClick={() => onAdjust('debit')}
                    className="py-2.5 px-3 rounded-xl bg-white border border-gray-200 hover:bg-red-50 hover:border-red-300 text-red-600 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
                  >
                    <MinusCircle className="w-4 h-4" />
                    <span>Debit (-)</span>
                  </button>
                </div>
              </div>

              {/* Account Status Toggle */}
              <button
                type="button"
                disabled={updatingUserId === selectedUser.id}
                onClick={() => handleToggleUserStatus(selectedUser.id)}
                className={`w-full py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-50 ${
                  selectedUser.status === 'Active'
                    ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                {selectedUser.status === 'Active' ? (
                  <>
                    <Ban className="w-3.5 h-3.5" />
                    <span>Suspend User Account</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Restore User Account</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-xs text-gray-400">
              Select a user row to inspect details and manage wallet balance.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminUsers;
