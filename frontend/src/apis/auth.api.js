import { api } from "../utils/axios.js";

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

export const registerUser = async ({ name, phone, password, referCode }) => {
  try {
    const response = await api.post('/auth/register', {
      name,
      phone,
      password,
      referCode,
    });
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const loginUser = async ({ phone, password, rememberMe }) => {
  try {
    const response = await api.post('/auth/login', {
      phone,
      password,
      rememberMe,
    });
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const getProfile = async () => {
  try {
    const response = await api.get('/auth/me');
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};

export const logoutUser = async () => {
  try {
    const response = await api.post('/auth/logout');
    return response.data;
  } catch (error) {
    return handleApiError(error);
  }
};
