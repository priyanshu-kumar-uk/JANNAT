import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchBetHistoryStart,
  fetchBetHistorySuccess,
  fetchBetHistoryFailure,
  placeBetStart,
  placeBetSuccess,
  placeBetFailure,
  clearBetError,
} from '../features/bet/betSlice';
import { updateUserBalance } from '../features/auth/authSlice';
import { getBetHistory, placeBet } from '../apis/bet.api';

export const useBet = () => {
  const dispatch = useDispatch();
  const { history, loadingHistory, placingBet, error } = useSelector(
    (state) => state.bet
  );

  const handleFetchBetHistory = useCallback(async () => {
    dispatch(fetchBetHistoryStart());
    try {
      const response = await getBetHistory();
      const historyData = response.data ?? [];
      dispatch(fetchBetHistorySuccess(historyData));
      return { success: true, data: historyData };
    } catch (err) {
      if (err.statusCode === 401) {
        dispatch(fetchBetHistorySuccess([]));
        return { success: false, error: err.message };
      }
      const message = err.message || 'Failed to fetch bet history';
      dispatch(fetchBetHistoryFailure(message));
      return { success: false, error: message };
    }
  }, [dispatch]);

  const handlePlaceBet = useCallback(
    async ({ betamount, betOn, periodNo }) => {
      dispatch(placeBetStart());
      try {
        const response = await placeBet({ betamount, betOn, periodNo });
        const { bet, balance } = response.data ?? {};
        dispatch(placeBetSuccess(bet));
        if (typeof balance === 'number') {
          dispatch(updateUserBalance(balance));
        }
        return { success: true, data: response.data };
      } catch (err) {
        const message = err.message || 'Failed to place bet';
        dispatch(placeBetFailure(message));
        return { success: false, error: message };
      }
    },
    [dispatch]
  );

  const handleClearBetError = useCallback(() => {
    dispatch(clearBetError());
  }, [dispatch]);

  return {
    bets: history,
    loadingHistory,
    placingBet,
    error,
    handleFetchBetHistory,
    handlePlaceBet,
    handleClearBetError,
  };
};

export default useBet;
