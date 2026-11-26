import { useState, useMemo, useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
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
} from '../features/admin/adminSlice';
import {
  getAdminUsers,
  adjustAdminUserBalance,
  updateAdminUserStatus,
  getAdminRecharges,
  createAdminRecharge,
  updateAdminRechargeStatus,
  deleteAdminRecharge,
  getAdminWithdrawals,
  updateAdminWithdrawStatus,
} from '../apis/admin.api';

const cashflowSeries = [
  { day: 'Mon', recharge: 42000, withdraw: 18500, barHeight: 'h-24', withdrawHeight: 'h-10' },
  { day: 'Tue', recharge: 58000, withdraw: 24000, barHeight: 'h-32', withdrawHeight: 'h-14' },
  { day: 'Wed', recharge: 49500, withdraw: 21000, barHeight: 'h-28', withdrawHeight: 'h-12' },
  { day: 'Thu', recharge: 71000, withdraw: 29500, barHeight: 'h-40', withdrawHeight: 'h-16' },
  { day: 'Fri', recharge: 64000, withdraw: 33000, barHeight: 'h-36', withdrawHeight: 'h-20' },
  { day: 'Sat', recharge: 84500, withdraw: 36000, barHeight: 'h-44', withdrawHeight: 'h-20' },
  { day: 'Sun', recharge: 68250, withdraw: 31800, barHeight: 'h-36', withdrawHeight: 'h-16' },
];

/**
 * Coordinates admin state and user/recharge actions across Dashboard, Recharge, Withdraw, and Users pages.
 */
export const useAdmin = () => {
  const dispatch = useDispatch();
  const {
    users,
    loadingUsers,
    usersError,
    updatingUserId,
    recharges,
    loadingRecharges,
    rechargesError,
    updatingRechargeId,
    withdrawals,
    loadingWithdrawals,
    withdrawalsError,
    updatingWithdrawId,
  } = useSelector((state) => state.admin);

  const [feedback, setFeedback] = useState(null);

  const handleClearFeedback = useCallback(() => {
    setFeedback(null);
  }, []);

  const handleFetchUsers = useCallback(async () => {
    dispatch(fetchUsersStart());
    try {
      const response = await getAdminUsers();
      const fetchedUsers = response.data ?? [];
      dispatch(fetchUsersSuccess(fetchedUsers));
      return { success: true, data: fetchedUsers };
    } catch (err) {
      const message = err.message || 'Failed to load users';
      dispatch(fetchUsersFailure(message));
      return { success: false, error: message };
    }
  }, [dispatch]);

  const handleFetchRecharges = useCallback(async () => {
    dispatch(fetchRechargesStart());
    try {
      const response = await getAdminRecharges();
      const fetchedRecharges = response.data ?? [];
      dispatch(fetchRechargesSuccess(fetchedRecharges));
      return { success: true, data: fetchedRecharges };
    } catch (err) {
      const message = err.message || 'Failed to load recharges';
      dispatch(fetchRechargesFailure(message));
      return { success: false, error: message };
    }
  }, [dispatch]);

  const handleFetchWithdrawals = useCallback(async () => {
    dispatch(fetchWithdrawalsStart());
    try {
      const response = await getAdminWithdrawals();
      const fetchedWithdrawals = response.data ?? [];
      dispatch(fetchWithdrawalsSuccess(fetchedWithdrawals));
      return { success: true, data: fetchedWithdrawals };
    } catch (err) {
      const message = err.message || 'Failed to load withdrawals';
      dispatch(fetchWithdrawalsFailure(message));
      return { success: false, error: message };
    }
  }, [dispatch]);

  useEffect(() => {
    handleFetchUsers();
    handleFetchRecharges();
    handleFetchWithdrawals();
  }, [handleFetchUsers, handleFetchRecharges, handleFetchWithdrawals]);

  const handleAddRecharge = useCallback(
    async ({ amount, upiId, utr, userPhone }) => {
      const parsedAmount = Number(amount);
      if (!parsedAmount || parsedAmount <= 0 || !upiId.trim() || !utr.trim()) {
        setFeedback({ type: 'error', message: 'Please enter valid Amount, UPI ID, and 12-digit UTR number.' });
        return { success: false };
      }

      try {
        const response = await createAdminRecharge({
          amount: parsedAmount,
          upiId: upiId.trim(),
          utr: utr.trim(),
          userPhone: userPhone?.trim() || '',
        });
        const newRecord = response.data;
        dispatch(createRechargeSuccess(newRecord));
        if (userPhone?.trim()) {
          handleFetchUsers();
        }
        setFeedback({
          type: 'success',
          message: `Added recharge record ${newRecord.orderId || newRecord.id} (₹${parsedAmount.toLocaleString('en-IN')}).`,
        });
        return { success: true, record: newRecord };
      } catch (err) {
        const message = err.message || 'Failed to create recharge record';
        setFeedback({ type: 'error', message });
        return { success: false, error: message };
      }
    },
    [dispatch, handleFetchUsers]
  );

  const handleUpdateRechargeStatus = useCallback(
    async (rechargeId, status, note = '') => {
      dispatch(updateRechargeStart(rechargeId));
      try {
        const response = await updateAdminRechargeStatus({ rechargeId, status, note });
        const updated = response.data;
        dispatch(updateRechargeSuccess(updated));
        if (status === 'Verified') {
          handleFetchUsers();
        }
        setFeedback({
          type: 'success',
          message: `Recharge ${updated?.orderId || rechargeId} marked as ${updated?.status || status}.`,
        });
        return { success: true, data: updated };
      } catch (err) {
        dispatch(updateRechargeFailure());
        const message = err.message || 'Failed to update recharge status';
        setFeedback({ type: 'error', message });
        return { success: false, error: message };
      }
    },
    [dispatch, handleFetchUsers]
  );

  const handleDeleteRecharge = useCallback(
    async (rechargeId) => {
      dispatch(updateRechargeStart(rechargeId));
      try {
        await deleteAdminRecharge(rechargeId);
        dispatch(deleteRechargeSuccess(rechargeId));
        setFeedback({ type: 'success', message: 'Removed recharge record.' });
        return { success: true };
      } catch (err) {
        dispatch(updateRechargeFailure());
        const message = err.message || 'Failed to delete recharge record';
        setFeedback({ type: 'error', message });
        return { success: false, error: message };
      }
    },
    [dispatch]
  );

  const handleUpdateWithdrawStatus = useCallback(
    async (withdrawId, status, note = '') => {
      dispatch(updateWithdrawStart(withdrawId));
      try {
        const response = await updateAdminWithdrawStatus({
          withdrawId,
          status,
          note,
        });
        const updated = response.data;
        dispatch(updateWithdrawSuccess(updated));
        handleFetchUsers();
        setFeedback({
          type: 'success',
          message: `Withdrawal ${updated?.orderId || withdrawId} marked as ${updated?.status || status}.`,
        });
        return { success: true, data: updated };
      } catch (err) {
        dispatch(updateWithdrawFailure());
        const message = err.message || 'Failed to update withdrawal status';
        setFeedback({ type: 'error', message });
        return { success: false, error: message };
      }
    },
    [dispatch, handleFetchUsers]
  );

  const handleAdjustUserBalance = useCallback(
    async (userId, deltaAmount, mode = 'credit') => {
      const numericDelta = Number(deltaAmount);
      if (!numericDelta || numericDelta <= 0) {
        setFeedback({ type: 'error', message: 'Enter a valid positive adjustment amount.' });
        return { success: false };
      }

      dispatch(updateUserStart(userId));
      try {
        const response = await adjustAdminUserBalance({
          userId,
          amount: numericDelta,
          mode,
        });
        const updatedUser = response.data;
        dispatch(updateUserSuccess(updatedUser));
        setFeedback({
          type: 'success',
          message: `${mode === 'credit' ? 'Credited' : 'Debited'} ₹${numericDelta.toLocaleString('en-IN')} for ${updatedUser?.name || userId}.`,
        });
        return { success: true, data: updatedUser };
      } catch (err) {
        dispatch(updateUserFailure());
        const message = err.message || 'Failed to adjust user balance';
        setFeedback({ type: 'error', message });
        return { success: false, error: message };
      }
    },
    [dispatch]
  );

  const handleToggleUserStatus = useCallback(
    async (userId) => {
      const targetUser = users.find((u) => u.id === userId);
      const nextStatus = targetUser?.status === 'Active' ? 'Blocked' : 'Active';

      dispatch(updateUserStart(userId));
      try {
        const response = await updateAdminUserStatus({
          userId,
          status: nextStatus,
        });
        const updatedUser = response.data;
        dispatch(updateUserSuccess(updatedUser));
        setFeedback({
          type: 'success',
          message: `${updatedUser?.name || 'User'} marked as ${updatedUser?.status || nextStatus}.`,
        });
        return { success: true, data: updatedUser };
      } catch (err) {
        dispatch(updateUserFailure());
        const message = err.message || 'Failed to update user status';
        setFeedback({ type: 'error', message });
        return { success: false, error: message };
      }
    },
    [dispatch, users]
  );

  const summaryStats = useMemo(() => {
    const verifiedRecords = recharges.filter((r) => r.status === 'Verified');
    const pendingRecharges = recharges.filter((r) => r.status === 'Pending');
    const totalRechargeAmount = verifiedRecords.reduce((sum, r) => sum + Number(r.amount || 0), 0);
    const verifiedRecharges = verifiedRecords.length;
    const pendingWithdrawals = withdrawals.filter((w) => w.status === 'Pending');
    const pendingWithdrawAmount = pendingWithdrawals.reduce((sum, w) => sum + Number(w.amount || 0), 0);
    const approvedWithdrawAmount = withdrawals
      .filter((w) => w.status === 'Approved')
      .reduce((sum, w) => sum + Number(w.amount || 0), 0);
    const totalUserBalances = users.reduce((sum, u) => sum + Number(u.amount || 0), 0);
    const activeUsersCount = users.filter((u) => u.status === 'Active').length;

    return {
      totalUsers: users.length,
      activeUsersCount,
      totalUserBalances,
      totalRechargeAmount,
      rechargeCount: recharges.length,
      verifiedRecharges,
      pendingRechargesCount: pendingRecharges.length,
      pendingWithdrawCount: pendingWithdrawals.length,
      pendingWithdrawAmount,
      approvedWithdrawAmount,
      netFlow: totalRechargeAmount - approvedWithdrawAmount,
    };
  }, [recharges, withdrawals, users]);

  return {
    recharges,
    loadingRecharges,
    rechargesError,
    updatingRechargeId,
    withdrawals,
    loadingWithdrawals,
    withdrawalsError,
    updatingWithdrawId,
    users,
    loadingUsers,
    usersError,
    updatingUserId,
    cashflowSeries,
    summaryStats,
    feedback,
    handleFetchUsers,
    handleFetchRecharges,
    handleFetchWithdrawals,
    handleClearFeedback,
    handleAddRecharge,
    handleUpdateRechargeStatus,
    handleDeleteRecharge,
    handleUpdateWithdrawStatus,
    handleAdjustUserBalance,
    handleToggleUserStatus,
  };
};

export default useAdmin;
