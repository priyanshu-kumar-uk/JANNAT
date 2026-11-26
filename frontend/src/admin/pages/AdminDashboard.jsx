import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Users,
  IndianRupee,
  ArrowDownToLine,
  TrendingUp,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  XCircle,
  Wallet,
  ChevronRight,
} from 'lucide-react';

const AdminDashboard = () => {
  const {
    recharges,
    withdrawals,
    users,
    cashflowSeries,
    summaryStats,
    handleUpdateWithdrawStatus,
  } = useOutletContext();

  const pendingWithdraws = withdrawals.filter((w) => w.status === 'Pending');

  const kpiCards = [
    {
      label: 'Total Recharge Volume',
      value: `₹${summaryStats.totalRechargeAmount.toLocaleString('en-IN')}`,
      subtext: `${summaryStats.verifiedRecharges} of ${summaryStats.rechargeCount} verified`,
      icon: IndianRupee,
      badge: '+12.4%',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      label: 'Pending Withdrawals',
      value: `₹${summaryStats.pendingWithdrawAmount.toLocaleString('en-IN')}`,
      subtext: `${summaryStats.pendingWithdrawCount} requests awaiting review`,
      icon: ArrowDownToLine,
      badge: 'Action Needed',
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    {
      label: 'Registered Users',
      value: summaryStats.totalUsers.toLocaleString('en-IN'),
      subtext: `${summaryStats.activeUsersCount} active accounts`,
      icon: Users,
      badge: 'Live',
      badgeClass: 'bg-blue-50 text-blue-600 border-blue-200',
    },
    {
      label: 'Total User Balances',
      value: `₹${summaryStats.totalUserBalances.toLocaleString('en-IN', {
        maximumFractionDigits: 2,
      })}`,
      subtext: `Net flow: ₹${summaryStats.netFlow.toLocaleString('en-IN')}`,
      icon: Wallet,
      badge: 'Liability',
      badgeClass: 'bg-gray-100 text-gray-700 border-gray-200',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top 4-Column Desktop KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl bg-white border border-gray-200 p-5 shadow-xs hover:border-blue-300 transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                  <Icon className="w-5 h-5" />
                </div>
                <span
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${card.badgeClass}`}
                >
                  {card.badge}
                </span>
              </div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {card.label}
              </p>
              <p className="text-2xl font-black text-black tracking-tight mt-1">
                {card.value}
              </p>
              <p className="text-xs text-gray-400 mt-1">{card.subtext}</p>
            </div>
          );
        })}
      </div>

      {/* Main 12-Column Desktop Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left 8 Columns: Weekly Cashflow & Recent Recharges */}
        <div className="xl:col-span-8 space-y-6">
          {/* Weekly Cashflow Card */}
          <div className="rounded-2xl bg-white border border-gray-200 p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-base font-bold text-black flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                  <span>Weekly Cashflow Overview</span>
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Daily comparison of recharge inflows vs withdrawal payouts
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-black">
                  <span className="w-2.5 h-2.5 rounded-sm bg-blue-600 inline-block" />
                  Recharges
                </span>
                <span className="flex items-center gap-1.5 text-gray-500">
                  <span className="w-2.5 h-2.5 rounded-sm bg-gray-300 inline-block" />
                  Withdrawals
                </span>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-3 items-end h-52 pt-4 border-b border-gray-200 pb-3">
              {cashflowSeries.map((item) => (
                <div
                  key={item.day}
                  className="flex flex-col items-center justify-end h-full gap-2 group"
                >
                  <div className="flex items-end gap-1.5 w-full justify-center">
                    <div
                      title={`Recharge: ₹${item.recharge.toLocaleString('en-IN')}`}
                      className={`w-4 sm:w-5 ${item.barHeight} bg-blue-600 rounded-t-md transition-all group-hover:bg-blue-700`}
                    />
                    <div
                      title={`Withdraw: ₹${item.withdraw.toLocaleString('en-IN')}`}
                      className={`w-4 sm:w-5 ${item.withdrawHeight} bg-gray-300 rounded-t-md transition-all group-hover:bg-gray-400`}
                    />
                  </div>
                  <span className="text-xs font-semibold text-gray-500">
                    {item.day}
                  </span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
              <Link
                to="/admin/recharge"
                className="flex items-center justify-between p-3.5 rounded-xl border border-gray-200 hover:border-blue-400 bg-gray-50 transition-all group"
              >
                <div>
                  <p className="text-xs font-bold text-black">Add Recharge</p>
                  <p className="text-[11px] text-gray-500">Log UTR payment</p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
              </Link>

              <Link
                to="/admin/withdraw"
                className="flex items-center justify-between p-3.5 rounded-xl border border-gray-200 hover:border-blue-400 bg-gray-50 transition-all group"
              >
                <div>
                  <p className="text-xs font-bold text-black">Process Payouts</p>
                  <p className="text-[11px] text-gray-500">
                    {summaryStats.pendingWithdrawCount} pending now
                  </p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
              </Link>

              <Link
                to="/admin/users"
                className="flex items-center justify-between p-3.5 rounded-xl border border-gray-200 hover:border-blue-400 bg-gray-50 transition-all group"
              >
                <div>
                  <p className="text-xs font-bold text-black">Manage Users</p>
                  <p className="text-[11px] text-gray-500">
                    {users.length} total accounts
                  </p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
              </Link>
            </div>
          </div>

          {/* Recent Recharge Records Table */}
          <div className="rounded-2xl bg-white border border-gray-200 shadow-xs overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-black">
                  Recent Recharge Activity
                </h2>
                <p className="text-xs text-gray-500">
                  Latest UPI and UTR entries across the platform
                </p>
              </div>
              <Link
                to="/admin/recharge"
                className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
              >
                <span>View all</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    <th className="py-3 px-6">Record ID</th>
                    <th className="py-3 px-4">UPI ID</th>
                    <th className="py-3 px-4">UTR Number</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-6 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 text-sm">
                  {recharges.slice(0, 5).map((rec) => (
                    <tr key={rec.id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="py-3.5 px-6 font-mono text-xs font-semibold text-gray-700">
                        {rec.orderId || rec.id}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-black">
                        {rec.upiId || rec.merchantUpiId || rec.method}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-gray-600">
                        {rec.utr || '—'}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-black">
                        ₹{Number(rec.amount || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                            rec.status === 'Verified'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : rec.status === 'Rejected'
                                ? 'bg-red-50 text-red-700 border-red-200'
                                : rec.status === 'Expired'
                                  ? 'bg-gray-100 text-gray-600 border-gray-200'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {rec.status === 'Awaiting_UTR' ? 'Awaiting UTR' : rec.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right text-xs text-gray-400">
                        {rec.date}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right 4 Columns: Pending Withdrawals Queue & Top Users */}
        <div className="xl:col-span-4 space-y-6">
          {/* Pending Withdrawals Quick Action Queue */}
          <div className="rounded-2xl bg-white border border-gray-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-bold text-black uppercase tracking-wider">
                  Pending Withdrawals
                </h2>
              </div>
              <Link
                to="/admin/withdraw"
                className="text-xs font-bold text-blue-600 hover:underline"
              >
                Open Queue
              </Link>
            </div>

            {pendingWithdraws.length === 0 ? (
              <div className="py-8 text-center rounded-xl bg-gray-50 border border-gray-200">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-xs font-bold text-black">All caught up!</p>
                <p className="text-[11px] text-gray-400">
                  No pending withdrawal requests right now.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingWithdraws.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl border border-gray-200 bg-gray-50/50 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-black">
                          {item.userName}
                        </p>
                        <p className="text-[11px] text-gray-500 font-mono">
                          {item.destination}
                        </p>
                      </div>
                      <span className="text-sm font-black text-black">
                        ₹{Number(item.amount || 0).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-[10px] font-mono text-gray-400">
                        {item.orderId || item.id} • {item.requestedAt}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleUpdateWithdrawStatus(item.id, 'Approved')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateWithdrawStatus(item.id, 'Rejected')}
                          className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 hover:border-red-300 hover:bg-red-50 text-red-600 text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <XCircle className="w-3 h-3" />
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top Wallet Holders */}
          <div className="rounded-2xl bg-white border border-gray-200 p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-black uppercase tracking-wider">
                Top Wallet Balances
              </h2>
              <Link
                to="/admin/users"
                className="text-xs font-bold text-blue-600 hover:underline"
              >
                All Users
              </Link>
            </div>

            <div className="space-y-3">
              {users.length === 0 ? (
                <p className="py-6 text-center text-xs text-gray-400">
                  No registered users yet.
                </p>
              ) : (
                [...users]
                  .sort((a, b) => Number(b.amount || 0) - Number(a.amount || 0))
                  .slice(0, 4)
                  .map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-xs font-bold text-blue-600 shrink-0">
                          {(u.name || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-black truncate">
                            {u.name}
                          </p>
                          <p className="text-[11px] text-gray-400 font-mono">
                            +91 {u.phone}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-black text-black font-mono shrink-0">
                        ₹{Number(u.amount || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
