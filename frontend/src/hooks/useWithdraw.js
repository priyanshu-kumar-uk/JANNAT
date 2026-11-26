import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchWithdrawalsStart,
  fetchWithdrawalsSuccess,
  fetchWithdrawalsFailure,
  createWithdrawalStart,
  createWithdrawalSuccess,
  createWithdrawalFailure,
  clearWithdrawFeedback,
  resetWithdrawState,
} from '../features/withdraw/withdrawSlice';
import { updateUserBalance } from '../features/auth/authSlice';
import { getMyWithdrawals, createWithdrawal } from '../apis/withdraw.api';

const UPI_REGEX = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9.-]{2,}$/;
const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;

/**
 * Coordinates user withdrawal requests, saved Bank/UPI details, and wallet balance sync.
 */
export const useWithdraw = () => {
  const dispatch = useDispatch();
  const {
    withdrawals,
    savedPayoutDetails,
    remainingSpendAmount,
    totalDeposits,
    minWithdrawAmount,
    loading,
    submitting,
    error,
    successMessage,
  } = useSelector((state) => state.withdraw);
  const availableBalance = useSelector((state) => Number(state.auth.user?.amount || 0));

  const handleFetchWithdrawals = useCallback(async () => {
    dispatch(fetchWithdrawalsStart());
    try {
      const response = await getMyWithdrawals();
      const data = response.data ?? {};
      dispatch(fetchWithdrawalsSuccess(data));
      if (data.balance !== undefined) {
        dispatch(updateUserBalance(Number(data.balance)));
      }
      return { success: true, data };
    } catch (err) {
      if (err.statusCode === 401) {
        dispatch(resetWithdrawState());
        return { success: false, error: err.message };
      }
      const message = err.message || 'Failed to load withdrawal history';
      dispatch(fetchWithdrawalsFailure(message));
      return { success: false, error: message };
    }
  }, [dispatch]);

  const handleCreateWithdrawal = useCallback(
    async ({
      amount,
      method,
      upiId = '',
      accountHolderName = '',
      bankName = '',
      accountNumber = '',
      ifsc = '',
      saveDetails = true,
    }) => {
      const parsedAmount = Number(amount);
      if (availableBalance < minWithdrawAmount) {
        const msg = `You need at least ₹${minWithdrawAmount} in your wallet to withdraw.`;
        dispatch(createWithdrawalFailure(msg));
        return { success: false, error: msg };
      }

      if (remainingSpendAmount > 0) {
        const msg = `Please play games worth ₹${remainingSpendAmount.toLocaleString('en-IN')} more before withdrawing. All deposited money must be spent in games first.`;
        dispatch(createWithdrawalFailure(msg));
        return { success: false, error: msg };
      }

      if (!Number.isFinite(parsedAmount) || parsedAmount < minWithdrawAmount) {
        const msg = `Minimum withdrawal amount is ₹${minWithdrawAmount}.`;
        dispatch(createWithdrawalFailure(msg));
        return { success: false, error: msg };
      }

      if (parsedAmount > availableBalance) {
        const msg = `Insufficient balance. Available wallet balance is ₹${availableBalance.toLocaleString('en-IN')}.`;
        dispatch(createWithdrawalFailure(msg));
        return { success: false, error: msg };
      }

      if (method === 'UPI') {
        const trimmedUpi = String(upiId || '').trim();
        if (!UPI_REGEX.test(trimmedUpi)) {
          const msg = 'Please enter a valid UPI ID (e.g. yourname@okaxis).';
          dispatch(createWithdrawalFailure(msg));
          return { success: false, error: msg };
        }
      } else if (method === 'Bank Transfer') {
        const trimmedHolder = String(accountHolderName || '').trim();
        const cleanedAccount = String(accountNumber || '').replace(/\s+/g, '').trim();
        const cleanedIfsc = String(ifsc || '').trim().toUpperCase();

        if (trimmedHolder.length < 2) {
          const msg = 'Please enter the bank account holder name.';
          dispatch(createWithdrawalFailure(msg));
          return { success: false, error: msg };
        }
        if (!/^\d{9,18}$/.test(cleanedAccount)) {
          const msg = 'Bank account number must be 9 to 18 digits.';
          dispatch(createWithdrawalFailure(msg));
          return { success: false, error: msg };
        }
        if (!IFSC_REGEX.test(cleanedIfsc)) {
          const msg = 'Please enter a valid 11-character IFSC code (e.g. HDFC0001245).';
          dispatch(createWithdrawalFailure(msg));
          return { success: false, error: msg };
        }
      } else {
        const msg = 'Please choose either UPI or Bank Transfer.';
        dispatch(createWithdrawalFailure(msg));
        return { success: false, error: msg };
      }

      dispatch(createWithdrawalStart());
      try {
        const response = await createWithdrawal({
          amount: parsedAmount,
          method,
          upiId: String(upiId || '').trim(),
          accountHolderName: String(accountHolderName || '').trim(),
          bankName: String(bankName || '').trim(),
          accountNumber: String(accountNumber || '').replace(/\s+/g, '').trim(),
          ifsc: String(ifsc || '').trim().toUpperCase(),
          saveDetails: Boolean(saveDetails),
        });
        const data = response.data ?? {};
        dispatch(createWithdrawalSuccess(data));
        if (data.balance !== undefined) {
          dispatch(updateUserBalance(Number(data.balance)));
        }
        return { success: true, data };
      } catch (err) {
        const message = err.message || 'Failed to submit withdrawal request';
        dispatch(createWithdrawalFailure(message));
        return { success: false, error: message };
      }
    },
    [dispatch, availableBalance, minWithdrawAmount, remainingSpendAmount]
  );

  const handleClearWithdrawFeedback = useCallback(() => {
    dispatch(clearWithdrawFeedback());
  }, [dispatch]);

  return {
    withdrawals,
    savedPayoutDetails,
    remainingSpendAmount,
    totalDeposits,
    minWithdrawAmount,
    loading,
    submitting,
    error,
    successMessage,
    handleFetchWithdrawals,
    handleCreateWithdrawal,
    handleClearWithdrawFeedback,
  };
};

export default useWithdraw;
