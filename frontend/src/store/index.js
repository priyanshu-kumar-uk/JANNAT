import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import parityReducer from '../features/parity/paritySlice';
import betReducer from '../features/bet/betSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    parity: parityReducer,
    bet: betReducer,
  },
});

export default store;
