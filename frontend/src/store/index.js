import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import parityReducer from '../features/parity/paritySlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    parity: parityReducer,
  },
});

export default store;
