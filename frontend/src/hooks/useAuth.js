import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  authStart,
  authSuccess,
  authFailure,
  setUserProfile,
  authLogout,
  clearAuthError,
} from '../features/auth/authSlice';
import { loginUser, registerUser, getProfile, logoutUser } from '../apis/auth.api';

export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, isAuthenticated, loading, error } = useSelector(
    (state) => state.auth
  );

  const handleLogin = async ({ phone, password, rememberMe = true }) => {
    dispatch(authStart());
    try {
      const response = await loginUser({ phone, password, rememberMe });
      const { user: loggedInUser } = response.data;
      dispatch(authSuccess({ user: loggedInUser }));
      return { success: true, data: response.data };
    } catch (err) {
      const message = err.message || 'Login failed';
      dispatch(authFailure(message));
      return { success: false, error: message };
    }
  };

  const handleRegister = async ({ name, phone, password, referCode }) => {
    dispatch(authStart());
    try {
      const response = await registerUser({ name, phone, password, referCode });
      const { user: registeredUser } = response.data;
      dispatch(authSuccess({ user: registeredUser }));
      return { success: true, data: response.data };
    } catch (err) {
      const message = err.message || 'Registration failed';
      dispatch(authFailure(message));
      return { success: false, error: message };
    }
  };

  const handleFetchProfile = useCallback(async () => {
    dispatch(authStart());
    try {
      const response = await getProfile();
      const userData = response.data;
      dispatch(setUserProfile(userData));
      return { success: true, data: userData };
    } catch (err) {
      const message = err.message || 'Failed to retrieve profile';
      if (err.statusCode === 401) {
        dispatch(authLogout());
      } else {
        dispatch(authFailure(message));
      }
      return { success: false, error: message };
    }
  }, [dispatch]);

  const handleLogout = useCallback(async () => {
    try {
      await logoutUser();
    } catch {
      // Clear redux state regardless of network status
    } finally {
      dispatch(authLogout());
    }
  }, [dispatch]);

  const handleClearError = useCallback(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  return {
    user,
    token: null,
    isAuthenticated,
    loading,
    error,
    handleLogin,
    handleRegister,
    handleFetchProfile,
    handleLogout,
    handleClearError,
  };
};

export default useAuth;
