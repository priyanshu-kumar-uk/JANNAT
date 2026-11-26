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

export const getCurrentPeriod = async () => {
  try {
    const response = await api.get('/parity/current');
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getPeriodRecords = async () => {
  try {
    const response = await api.get('/parity/getperiod');
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};
