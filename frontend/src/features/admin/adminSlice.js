import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  users: [],
  loadingUsers: false,
  usersError: null,
  updatingUserId: null,
  recharges: [],
  loadingRecharges: false,
  rechargesError: null,
  updatingRechargeId: null,
  withdrawals: [],
  loadingWithdrawals: false,
  withdrawalsError: null,
  updatingWithdrawId: null,
};

export const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    fetchUsersStart: (state) => {
      state.loadingUsers = true;
      state.usersError = null;
    },
    fetchUsersSuccess: (state, action) => {
      state.loadingUsers = false;
      state.users = Array.isArray(action.payload) ? action.payload : [];
      state.usersError = null;
    },
    fetchUsersFailure: (state, action) => {
      state.loadingUsers = false;
      state.usersError = action.payload;
    },
    updateUserStart: (state, action) => {
      state.updatingUserId = action.payload;
    },
    updateUserSuccess: (state, action) => {
      state.updatingUserId = null;
      const updatedUser = action.payload;
      if (!updatedUser) return;
      state.users = state.users.map((user) =>
        user.id === updatedUser.id ? updatedUser : user
      );
    },
    updateUserFailure: (state) => {
      state.updatingUserId = null;
    },
    fetchRechargesStart: (state) => {
      state.loadingRecharges = true;
      state.rechargesError = null;
    },
    fetchRechargesSuccess: (state, action) => {
      state.loadingRecharges = false;
      state.recharges = Array.isArray(action.payload) ? action.payload : [];
      state.rechargesError = null;
    },
    fetchRechargesFailure: (state, action) => {
      state.loadingRecharges = false;
      state.rechargesError = action.payload;
    },
    createRechargeSuccess: (state, action) => {
      if (action.payload) {
        state.recharges = [action.payload, ...state.recharges];
      }
    },
    updateRechargeStart: (state, action) => {
      state.updatingRechargeId = action.payload;
    },
    updateRechargeSuccess: (state, action) => {
      state.updatingRechargeId = null;
      const updated = action.payload;
      if (!updated) return;
      state.recharges = state.recharges.map((rec) =>
        rec.id === updated.id ? updated : rec
      );
    },
    updateRechargeFailure: (state) => {
      state.updatingRechargeId = null;
    },
    deleteRechargeSuccess: (state, action) => {
      state.updatingRechargeId = null;
      state.recharges = state.recharges.filter((rec) => rec.id !== action.payload);
    },
    fetchWithdrawalsStart: (state) => {
      state.loadingWithdrawals = true;
      state.withdrawalsError = null;
    },
    fetchWithdrawalsSuccess: (state, action) => {
      state.loadingWithdrawals = false;
      state.withdrawals = Array.isArray(action.payload) ? action.payload : [];
      state.withdrawalsError = null;
    },
    fetchWithdrawalsFailure: (state, action) => {
      state.loadingWithdrawals = false;
      state.withdrawalsError = action.payload;
    },
    updateWithdrawStart: (state, action) => {
      state.updatingWithdrawId = action.payload;
    },
    updateWithdrawSuccess: (state, action) => {
      state.updatingWithdrawId = null;
      const updated = action.payload;
      if (!updated) return;
      state.withdrawals = state.withdrawals.map((item) =>
        item.id === updated.id ? updated : item
      );
    },
    updateWithdrawFailure: (state) => {
      state.updatingWithdrawId = null;
    },
  },
});

export const {
  fetchUsersStart,
  fetchUsersSuccess,
  fetchUsersFailure,
  updateUserStart,
  updateUserSuccess,
  updateUserFailure,
  fetchRechargesStart,
  fetchRechargesSuccess,
  fetchRechargesFailure,
  createRechargeSuccess,
  updateRechargeStart,
  updateRechargeSuccess,
  updateRechargeFailure,
  deleteRechargeSuccess,
  fetchWithdrawalsStart,
  fetchWithdrawalsSuccess,
  fetchWithdrawalsFailure,
  updateWithdrawStart,
  updateWithdrawSuccess,
  updateWithdrawFailure,
} = adminSlice.actions;

export default adminSlice.reducer;
