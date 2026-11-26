import { useCallback, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchPeriodStart,
  fetchPeriodSuccess,
  fetchPeriodFailure,
  setRemainingSeconds,
  clearParityError,
} from '../features/parity/paritySlice';
import { getCurrentPeriod } from '../apis/parity.api';

export const useParity = () => {
  const dispatch = useDispatch();
  const { currentPeriod, remainingSeconds, loading, error } = useSelector(
    (state) => state.parity
  );
  const periodEndAtRef = useRef(null);
  const isFetchingRef = useRef(false);

  const handleFetchCurrentPeriod = useCallback(async () => {
    if (isFetchingRef.current) return null;
    isFetchingRef.current = true;
    dispatch(fetchPeriodStart());

    try {
      const response = await getCurrentPeriod();
      const periodData = response.data;
      const secs = Math.max(0, Number(periodData?.remainingSeconds ?? 0));
      periodEndAtRef.current = Date.now() + secs * 1000;
      dispatch(
        fetchPeriodSuccess({
          period: periodData,
          remainingSeconds: secs,
        })
      );
      return { success: true, data: periodData };
    } catch (err) {
      const message = err.message || 'Failed to fetch current period';
      dispatch(fetchPeriodFailure(message));
      return { success: false, error: message };
    } finally {
      isFetchingRef.current = false;
    }
  }, [dispatch]);

  const handleClearParityError = useCallback(() => {
    dispatch(clearParityError());
  }, [dispatch]);

  useEffect(() => {
    if (!currentPeriod?._id) return undefined;

    const timer = setInterval(() => {
      if (!periodEndAtRef.current) return;
      const secondsLeft = Math.max(
        0,
        Math.ceil((periodEndAtRef.current - Date.now()) / 1000)
      );
      dispatch(setRemainingSeconds(secondsLeft));

      if (secondsLeft === 0 && !isFetchingRef.current) {
        handleFetchCurrentPeriod();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [currentPeriod?._id, dispatch, handleFetchCurrentPeriod]);

  return {
    currentPeriod,
    remainingSeconds,
    loading,
    error,
    handleFetchCurrentPeriod,
    handleClearParityError,
  };
};

export default useParity;
