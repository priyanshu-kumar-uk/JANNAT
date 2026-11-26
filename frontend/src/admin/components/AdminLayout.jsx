import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Bell, Calendar, CheckCircle2, AlertCircle, X } from 'lucide-react';
import AdminNav from './AdminNav';
import useAdmin from '../../hooks/useAdmin';

const pageMeta = {
  '/admin/dashboard': {
    title: 'Dashboard Overview',
    subtitle: 'Monitor platform cashflow, active users, and pending operations',
  },
  '/admin/recharge': {
    title: 'Recharge Manager',
    subtitle: 'Record manual UPI/UTR deposits and verify incoming recharge requests',
  },
  '/admin/withdraw': {
    title: 'Withdrawal Requests',
    subtitle: 'Review payout destinations, approve transfers, and manage rejections',
  },
  '/admin/users': {
    title: 'Users Directory',
    subtitle: 'Inspect player accounts, referral trees, and wallet balances',
  },
};

const AdminLayout = () => {
  const location = useLocation();
  const adminState = useAdmin();
  const currentMeta = pageMeta[location.pathname] || pageMeta['/admin/dashboard'];

  return (
    <div className="min-h-screen w-full bg-gray-50 text-black font-sans flex">
      {/* Sidebar */}
      <AdminNav />

      {/* Main Desktop Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 pl-16 lg:pl-8 lg:px-8 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-lg lg:text-xl font-bold text-black tracking-tight truncate">
              {currentMeta.title}
            </h1>
            <p className="text-xs text-gray-500 hidden sm:block truncate">
              {currentMeta.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-medium text-gray-600">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              <span>Today</span>
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-600">
              <Bell className="w-3.5 h-3.5" />
              <span>{adminState.summaryStats.pendingWithdrawCount} Pending</span>
            </div>
          </div>
        </header>

        {/* Global Action Feedback Banner */}
        {adminState.feedback && (
          <div className="px-4 lg:px-8 pt-4">
            <div
              className={`max-w-7xl mx-auto rounded-xl border px-4 py-3 flex items-center justify-between gap-3 text-xs font-semibold ${
                adminState.feedback.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-700'
              }`}
            >
              <div className="flex items-center gap-2">
                {adminState.feedback.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                )}
                <span>{adminState.feedback.message}</span>
              </div>
              <button
                type="button"
                onClick={adminState.handleClearFeedback}
                className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Routed Admin Page Content */}
        <main className="flex-1 p-4 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet context={adminState} />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
