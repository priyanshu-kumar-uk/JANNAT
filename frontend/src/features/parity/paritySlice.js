import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentPeriod: null,
  remainingSeconds: 0,
  lockSeconds: 5,
  records: [],
  loadingRecords: false,
  loading: false,
  error: null,
};

export const paritySlice = createSlice({
  name: 'parity',
  initialState,
  reducers: {
    fetchPeriodStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchPeriodSuccess: (state, action) => {
      state.loading = false;
      state.currentPeriod = action.payload.period;
      state.remainingSeconds = action.payload.remainingSeconds;
      state.lockSeconds = action.payload.lockSeconds ?? 5;
      state.error = null;
    },
    fetchPeriodFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    fetchPeriodRecordsStart: (state) => {
      state.loadingRecords = true;
    },
    fetchPeriodRecordsSuccess: (state, action) => {
      state.loadingRecords = false;
      state.records = Array.isArray(action.payload) ? action.payload : [];
    },
    fetchPeriodRecordsFailure: (state) => {
      state.loadingRecords = false;
    },
    setRemainingSeconds: (state, action) => {
      state.remainingSeconds = action.payload;
    },
    clearParityError: (state) => {
      state.error = null;
    },
  },
});

export const {
  fetchPeriodStart,
  fetchPeriodSuccess,
  fetchPeriodFailure,
  fetchPeriodRecordsStart,
  fetchPeriodRecordsSuccess,
  fetchPeriodRecordsFailure,
  setRemainingSeconds,
  clearParityError,
} = paritySlice.actions;

export default paritySlice.reducer;
