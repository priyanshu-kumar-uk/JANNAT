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

export const getAdminUsers = async () => {
  try {
    const response = await api.get('/admin/users');
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const adjustAdminUserBalance = async ({ userId, amount, mode }) => {
  try {
    const response = await api.patch(`/admin/users/${userId}/balance`, {
      amount,
      mode,
    });
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateAdminUserStatus = async ({ userId, status }) => {
  try {
    const response = await api.patch(`/admin/users/${userId}/status`, {
      status,
    });
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getAdminRecharges = async () => {
  try {
    const response = await api.get('/admin/recharges');
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const createAdminRecharge = async ({ amount, upiId, utr, userPhone }) => {
  try {
    const response = await api.post('/admin/recharges', {
      amount,
      upiId,
      utr,
      userPhone,
    });
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateAdminRechargeStatus = async ({ rechargeId, status, note }) => {
  try {
    const response = await api.patch(`/admin/recharges/${rechargeId}/status`, {
      status,
      note,
    });
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const deleteAdminRecharge = async (rechargeId) => {
  try {
    const response = await api.delete(`/admin/recharges/${rechargeId}`);
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getAdminWithdrawals = async () => {
  try {
    const response = await api.get('/admin/withdrawals');
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const updateAdminWithdrawStatus = async ({ withdrawId, status, note }) => {
  try {
    const response = await api.patch(`/admin/withdrawals/${withdrawId}/status`, {
      status,
      note,
    });
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};
