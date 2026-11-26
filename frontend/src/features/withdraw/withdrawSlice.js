import { createSlice } from '@reduxjs/toolkit';

const emptyPayoutDetails = {
  upiId: '',
  accountHolderName: '',
  bankName: '',
  accountNumber: '',
  ifsc: '',
};

const initialState = {
  withdrawals: [],
  savedPayoutDetails: emptyPayoutDetails,
  remainingSpendAmount: 0,
  totalDeposits: 0,
  minWithdrawAmount: 100,
  loading: false,
  submitting: false,
  error: null,
  successMessage: null,
};

export const withdrawSlice = createSlice({
  name: 'withdraw',
  initialState,
  reducers: {
    fetchWithdrawalsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchWithdrawalsSuccess: (state, action) => {
      const {
        withdrawals = [],
        savedPayoutDetails,
        remainingSpendAmount,
        totalDeposits,
        minWithdrawAmount,
      } = action.payload || {};
      state.loading = false;
      state.withdrawals = Array.isArray(withdrawals) ? withdrawals : [];
      if (savedPayoutDetails) {
        state.savedPayoutDetails = {
          ...emptyPayoutDetails,
          ...savedPayoutDetails,
        };
      }
      if (remainingSpendAmount !== undefined) {
        state.remainingSpendAmount = Math.max(0, Number(remainingSpendAmount) || 0);
      }
      if (totalDeposits !== undefined) {
        state.totalDeposits = Math.max(0, Number(totalDeposits) || 0);
      }
      if (minWithdrawAmount !== undefined) {
        state.minWithdrawAmount = Math.max(1, Number(minWithdrawAmount) || 100);
      }
      state.error = null;
    },
    fetchWithdrawalsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    createWithdrawalStart: (state) => {
      state.submitting = true;
      state.error = null;
      state.successMessage = null;
    },
    createWithdrawalSuccess: (state, action) => {
      const { withdrawal, savedPayoutDetails, remainingSpendAmount } = action.payload || {};
      state.submitting = false;
      if (withdrawal) {
        state.withdrawals = [withdrawal, ...state.withdrawals];
      }
      if (savedPayoutDetails) {
        state.savedPayoutDetails = {
          ...emptyPayoutDetails,
          ...savedPayoutDetails,
        };
      }
      if (remainingSpendAmount !== undefined) {
        state.remainingSpendAmount = Math.max(0, Number(remainingSpendAmount) || 0);
      }
      state.error = null;
      state.successMessage = withdrawal
        ? `Withdrawal ${withdrawal.orderId} for ₹${Number(withdrawal.amount).toLocaleString('en-IN')} submitted for review.`
        : 'Withdrawal request submitted successfully.';
    },
    createWithdrawalFailure: (state, action) => {
      state.submitting = false;
      state.error = action.payload;
    },
    clearWithdrawFeedback: (state) => {
      state.error = null;
      state.successMessage = null;
    },
    resetWithdrawState: () => initialState,
  },
});

export const {
  fetchWithdrawalsStart,
  fetchWithdrawalsSuccess,
  fetchWithdrawalsFailure,
  createWithdrawalStart,
  createWithdrawalSuccess,
  createWithdrawalFailure,
  clearWithdrawFeedback,
  resetWithdrawState,
} = withdrawSlice.actions;

export default withdrawSlice.reducer;
