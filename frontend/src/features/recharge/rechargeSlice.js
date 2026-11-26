import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  recharges: [],
  activeSession: null,
  sessionDeadlineMs: null,
  merchantConfig: {
    upiId: 'jannatpay@okaxis',
    name: 'Jannat Pay',
    windowSeconds: 300,
  },
  loading: false,
  submitting: false,
  error: null,
  successMessage: null,
};

const computeDeadlineMs = (session) => {
  if (!session || session.status !== 'Awaiting_UTR') return null;
  const remaining = Math.max(0, Number(session.remainingSeconds || 0));
  return Date.now() + remaining * 1000;
};

const upsertRechargeItem = (list, item) => {
  if (!item) return list;
  const exists = list.some((entry) => entry.id === item.id);
  if (exists) {
    return list.map((entry) => (entry.id === item.id ? item : entry));
  }
  return [item, ...list];
};

export const rechargeSlice = createSlice({
  name: 'recharge',
  initialState,
  reducers: {
    fetchRechargesStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchRechargesSuccess: (state, action) => {
      const { recharges = [], activeSession = null, merchantConfig } = action.payload || {};
      state.loading = false;
      state.recharges = Array.isArray(recharges) ? recharges : [];
      state.activeSession = activeSession;
      state.sessionDeadlineMs = computeDeadlineMs(activeSession);
      if (merchantConfig) {
        state.merchantConfig = merchantConfig;
      }
      state.error = null;
    },
    fetchRechargesFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    rechargeActionStart: (state) => {
      state.submitting = true;
      state.error = null;
      state.successMessage = null;
    },
    initiateRechargeSuccess: (state, action) => {
      state.submitting = false;
      state.activeSession = action.payload;
      state.sessionDeadlineMs = computeDeadlineMs(action.payload);
      state.recharges = upsertRechargeItem(state.recharges, action.payload);
      state.error = null;
      state.successMessage = null;
    },
    submitUtrSuccess: (state, action) => {
      const updated = action.payload;
      state.submitting = false;
      state.activeSession = null;
      state.sessionDeadlineMs = null;
      state.recharges = upsertRechargeItem(state.recharges, updated);
      state.error = null;
      state.successMessage = 'UTR submitted! Your recharge is pending admin verification.';
    },
    cancelRechargeSuccess: (state, action) => {
      const cancelled = action.payload;
      state.submitting = false;
      state.activeSession = null;
      state.sessionDeadlineMs = null;
      if (cancelled) {
        state.recharges = upsertRechargeItem(state.recharges, cancelled);
      }
      state.error = null;
    },
    expireActiveSession: (state) => {
      if (!state.activeSession) return;
      const expiredSession = {
        ...state.activeSession,
        status: 'Expired',
        remainingSeconds: 0,
      };
      state.activeSession = expiredSession;
      state.sessionDeadlineMs = null;
      state.recharges = upsertRechargeItem(state.recharges, expiredSession);
    },
    clearActiveSession: (state) => {
      state.activeSession = null;
      state.sessionDeadlineMs = null;
      state.error = null;
      state.successMessage = null;
    },
    rechargeActionFailure: (state, action) => {
      state.submitting = false;
      state.error = action.payload;
    },
    clearRechargeFeedback: (state) => {
      state.error = null;
      state.successMessage = null;
    },
    resetRechargeState: () => initialState,
  },
});

export const {
  fetchRechargesStart,
  fetchRechargesSuccess,
  fetchRechargesFailure,
  rechargeActionStart,
  initiateRechargeSuccess,
  submitUtrSuccess,
  cancelRechargeSuccess,
  expireActiveSession,
  clearActiveSession,
  rechargeActionFailure,
  clearRechargeFeedback,
  resetRechargeState,
} = rechargeSlice.actions;

export default rechargeSlice.reducer;
