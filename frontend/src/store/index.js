import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import parityReducer from '../features/parity/paritySlice';
import betReducer from '../features/bet/betSlice';
import adminReducer from '../features/admin/adminSlice';
import rechargeReducer from '../features/recharge/rechargeSlice';
import withdrawReducer from '../features/withdraw/withdrawSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    parity: parityReducer,
    bet: betReducer,
    admin: adminReducer,
    recharge: rechargeReducer,
    withdraw: withdrawReducer,
  },
});

export default store;
