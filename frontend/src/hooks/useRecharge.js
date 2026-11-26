import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchRechargesStart,
  fetchRechargesSuccess,
  fetchRechargesFailure,
  rechargeActionStart,
  initiateRechargeSuccess,
  submitUtrSuccess,
  cancelRechargeSuccess,
  expireActiveSession,
  clearActiveSession,
  rechargeActionFailure,
  clearRechargeFeedback,
  resetRechargeState,
} from '../features/recharge/rechargeSlice';
import {
  getMyRecharges,
  initiateUpiRecharge,
  submitRechargeUtr,
  cancelRechargeSession,
} from '../apis/recharge.api';

const PROGRESS_WIDTH_CLASSES = [
  'w-0',
  'w-1/12',
  'w-2/12',
  'w-3/12',
  'w-4/12',
  'w-5/12',
  'w-6/12',
  'w-7/12',
  'w-8/12',
  'w-9/12',
  'w-10/12',
  'w-11/12',
  'w-full',
];

const formatTimer = (totalSeconds) => {
  const safe = Math.max(0, Number(totalSeconds) || 0);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export const useRecharge = () => {
  const dispatch = useDispatch();
  const {
    recharges,
    activeSession,
    sessionDeadlineMs,
    merchantConfig,
    loading,
    submitting,
    error,
    successMessage,
  } = useSelector((state) => state.recharge);

  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!sessionDeadlineMs || !activeSession || activeSession.status !== 'Awaiting_UTR') {
      return undefined;
    }

    const intervalId = setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (current >= sessionDeadlineMs) {
        dispatch(expireActiveSession());
      }
    }, 1000);

    return () => clearInterval(intervalId);
  }, [sessionDeadlineMs, activeSession, dispatch]);

  const remainingSeconds = useMemo(() => {
    if (!sessionDeadlineMs || !activeSession || activeSession.status !== 'Awaiting_UTR') {
      return 0;
    }
    return Math.max(0, Math.ceil((sessionDeadlineMs - nowMs) / 1000));
  }, [sessionDeadlineMs, activeSession, nowMs]);

  const handleFetchRecharges = useCallback(async () => {
    dispatch(fetchRechargesStart());
    try {
      const response = await getMyRecharges();
      const data = response.data ?? {};
      setNowMs(Date.now());
      dispatch(fetchRechargesSuccess(data));
      return { success: true, data };
    } catch (err) {
      if (err.statusCode === 401) {
        dispatch(resetRechargeState());
        return { success: false, error: err.message };
      }
      const message = err.message || 'Failed to load recharge history';
      dispatch(fetchRechargesFailure(message));
      return { success: false, error: message };
    }
  }, [dispatch]);

  const handleInitiateRecharge = useCallback(
    async ({ amount, method }) => {
      const parsedAmount = Number(amount);
      if (!Number.isFinite(parsedAmount) || parsedAmount < 1) {
        const msg = 'Please enter a valid recharge amount (minimum ₹1).';
        dispatch(rechargeActionFailure(msg));
        return { success: false, error: msg };
      }

      dispatch(rechargeActionStart());
      try {
        const response = await initiateUpiRecharge({ amount: parsedAmount, method });
        setNowMs(Date.now());
        dispatch(initiateRechargeSuccess(response.data));
        return { success: true, data: response.data };
      } catch (err) {
        const message = err.message || 'Failed to start UPI payment';
        dispatch(rechargeActionFailure(message));
        return { success: false, error: message };
      }
    },
    [dispatch]
  );

  const handleSubmitUtr = useCallback(
    async ({ rechargeId, utr, upiId }) => {
      const cleanedUtr = String(utr || '').trim();
      if (!/^\d{12}$/.test(cleanedUtr)) {
        const msg = 'Please enter a valid 12-digit UTR / Reference number.';
        dispatch(rechargeActionFailure(msg));
        return { success: false, error: msg };
      }

      dispatch(rechargeActionStart());
      try {
        const response = await submitRechargeUtr({
          rechargeId,
          utr: cleanedUtr,
          upiId: String(upiId || '').trim(),
        });
        dispatch(submitUtrSuccess(response.data));
        return { success: true, data: response.data };
      } catch (err) {
        const message = err.message || 'Failed to submit UTR number';
        dispatch(rechargeActionFailure(message));
        if (err.statusCode === 410) {
          dispatch(expireActiveSession());
        }
        return { success: false, error: message };
      }
    },
    [dispatch]
  );

  const handleCancelRecharge = useCallback(
    async (rechargeId) => {
      if (!rechargeId) {
        dispatch(clearActiveSession());
        return { success: true };
      }
      dispatch(rechargeActionStart());
      try {
        const response = await cancelRechargeSession(rechargeId);
        dispatch(cancelRechargeSuccess(response.data));
        return { success: true, data: response.data };
      } catch (err) {
        const message = err.message || 'Failed to cancel recharge session';
        dispatch(rechargeActionFailure(message));
        return { success: false, error: message };
      }
    },
    [dispatch]
  );

  const handleResetExpiredSession = useCallback(() => {
    dispatch(clearActiveSession());
  }, [dispatch]);

  const handleClearRechargeFeedback = useCallback(() => {
    dispatch(clearRechargeFeedback());
  }, [dispatch]);

  const windowSeconds = Math.max(1, Number(merchantConfig?.windowSeconds || 300));

  const progressWidthClass = useMemo(() => {
    const ratio = Math.min(1, Math.max(0, remainingSeconds / windowSeconds));
    const stepIndex = Math.round(ratio * 12);
    return PROGRESS_WIDTH_CLASSES[stepIndex] || 'w-0';
  }, [remainingSeconds, windowSeconds]);

  const formattedTimer = useMemo(
    () => formatTimer(remainingSeconds),
    [remainingSeconds]
  );

  return {
    recharges,
    activeSession,
    merchantConfig,
    remainingSeconds,
    formattedTimer,
    progressWidthClass,
    loading,
    submitting,
    error,
    successMessage,
    handleFetchRecharges,
    handleInitiateRecharge,
    handleSubmitUtr,
    handleCancelRecharge,
    handleResetExpiredSession,
    handleClearRechargeFeedback,
  };
};

export default useRecharge;
