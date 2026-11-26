import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  history: [],
  loadingHistory: false,
  placingBet: false,
  error: null,
};

export const betSlice = createSlice({
  name: 'bet',
  initialState,
  reducers: {
    fetchBetHistoryStart: (state) => {
      state.loadingHistory = true;
      state.error = null;
    },
    fetchBetHistorySuccess: (state, action) => {
      state.loadingHistory = false;
      state.history = Array.isArray(action.payload) ? action.payload : [];
      state.error = null;
    },
    fetchBetHistoryFailure: (state, action) => {
      state.loadingHistory = false;
      state.error = action.payload;
    },
    placeBetStart: (state) => {
      state.placingBet = true;
      state.error = null;
    },
    placeBetSuccess: (state, action) => {
      state.placingBet = false;
      if (action.payload) {
        state.history = [action.payload, ...state.history];
      }
      state.error = null;
    },
    placeBetFailure: (state, action) => {
      state.placingBet = false;
      state.error = action.payload;
    },
    clearBetError: (state) => {
      state.error = null;
    },
  },
});

export const {
  fetchBetHistoryStart,
  fetchBetHistorySuccess,
  fetchBetHistoryFailure,
  placeBetStart,
  placeBetSuccess,
  placeBetFailure,
  clearBetError,
} = betSlice.actions;

export default betSlice.reducer;
