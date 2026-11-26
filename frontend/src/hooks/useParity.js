import { useCallback, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchPeriodStart,
  fetchPeriodSuccess,
  fetchPeriodFailure,
  fetchPeriodRecordsStart,
  fetchPeriodRecordsSuccess,
  fetchPeriodRecordsFailure,
  setRemainingSeconds,
  clearParityError,
} from '../features/parity/paritySlice';
import { getCurrentPeriod, getPeriodRecords } from '../apis/parity.api';

const DEFAULT_LOCK_SECONDS = 5;

export const useParity = () => {
  const dispatch = useDispatch();
  const {
    currentPeriod,
    remainingSeconds,
    lockSeconds,
    records,
    loadingRecords,
    loading,
    error,
  } = useSelector((state) => state.parity);
  const periodEndAtRef = useRef(null);
  const lastSecondsRef = useRef(null);
  const isFetchingRef = useRef(false);

  const handleFetchCurrentPeriod = useCallback(async () => {
    if (isFetchingRef.current) return null;
    isFetchingRef.current = true;
    dispatch(fetchPeriodStart());

    try {
      const response = await getCurrentPeriod();
      const periodData = response.data;
      const secs = Math.max(0, Number(periodData?.remainingSeconds ?? 0));
      const ms = Number(periodData?.remainingMs);
      const effectiveMs = Number.isFinite(ms) && ms >= 0 ? ms : secs * 1000;
      const nextLockSeconds = Math.max(0, Number(periodData?.lockSeconds ?? DEFAULT_LOCK_SECONDS));
      periodEndAtRef.current = Date.now() + effectiveMs;
      lastSecondsRef.current = secs;
      dispatch(
        fetchPeriodSuccess({
          period: periodData,
          remainingSeconds: secs,
          lockSeconds: nextLockSeconds,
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

  const handleFetchPeriodRecords = useCallback(async () => {
    dispatch(fetchPeriodRecordsStart());
    try {
      const response = await getPeriodRecords();
      const recordList = Array.isArray(response) ? response : response?.data ?? [];
      dispatch(fetchPeriodRecordsSuccess(recordList));
      return { success: true, data: recordList };
    } catch (err) {
      dispatch(fetchPeriodRecordsFailure());
      return { success: false, error: err.message || 'Failed to fetch period records' };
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
      if (secondsLeft !== lastSecondsRef.current) {
        lastSecondsRef.current = secondsLeft;
        dispatch(setRemainingSeconds(secondsLeft));
      }

      if (secondsLeft === 0 && !isFetchingRef.current) {
        handleFetchCurrentPeriod();
      }
    }, 250);

    return () => clearInterval(timer);
  }, [currentPeriod?._id, dispatch, handleFetchCurrentPeriod]);

  const effectiveLockSeconds = Number(lockSeconds ?? DEFAULT_LOCK_SECONDS);
  const isBettingLocked = !currentPeriod?._id || remainingSeconds <= effectiveLockSeconds;

  return {
    currentPeriod,
    remainingSeconds,
    lockSeconds: effectiveLockSeconds,
    isBettingLocked,
    records,
    loadingRecords,
    loading,
    error,
    handleFetchCurrentPeriod,
    handleFetchPeriodRecords,
    handleClearParityError,
  };
};

export default useParity;
