import { api } from '../utils/axios.js';

const handleApiError = (error) => {
  const serverData = error.response?.data;
  const message =
    serverData?.message ||
    (serverData?.errors && serverData.errors.map((e) => e.message).join(', ')) ||
    error.message ||
    'An unexpected error occurred';
  const customError = new Error(message);
  customError.statusCode = error.response?.status;
  customError.errors = serverData?.errors;
  throw customError;
};

export const getMyRecharges = async () => {
  try {
    const response = await api.get('/recharge/my');
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const initiateUpiRecharge = async ({ amount, method }) => {
  try {
    const response = await api.post('/recharge/initiate', { amount, method });
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const submitRechargeUtr = async ({ rechargeId, utr, upiId }) => {
  try {
    const response = await api.post(`/recharge/${rechargeId}/utr`, {
      utr,
      upiId,
    });
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const cancelRechargeSession = async (rechargeId) => {
  try {
    const response = await api.post(`/recharge/${rechargeId}/cancel`);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};
