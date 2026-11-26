import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Phone, Lock, Eye, EyeOff, ArrowRight, ArrowLeft, AlertCircle, Loader2 } from 'lucide-react';
import useAuth from '../../hooks/useAuth';

const Login = () => {
  const navigate = useNavigate();
  const { handleLogin, loading, error, handleClearError, isAuthenticated } = useAuth();

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/account');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    return () => {
      handleClearError();
    };
  }, [handleClearError]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    handleClearError();

    const cleanedPhone = phone.replace(/\D/g, '');
    if (!cleanedPhone || (cleanedPhone.length !== 10 && !cleanedPhone.endsWith(phone.slice(-10)))) {
      setLocalError('Please enter a valid 10-digit mobile number');
      return;
    }

    if (!password) {
      setLocalError('Please enter your password');
      return;
    }

    const result = await handleLogin({
      phone: cleanedPhone.slice(-10),
      password,
      rememberMe,
    });

    if (result.success) {
      navigate('/account');
    }
  };

  const activeError = localError || error;

  return (
    <div className="h-screen w-full overflow-hidden bg-gray-500 flex items-center justify-center p-2 sm:p-4 select-none font-sans">
      <div className="w-full h-screen md:w-[420px] p-4 sm:p-6 lg:p-7 flex flex-col justify-between bg-white overflow-hidden relative shadow-2xl">
        {/* Top Bar with Back to Home Button */}
        <div className="flex items-center justify-between w-full mb-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-50 hover:bg-gray-100 text-blue-600 border border-gray-200 text-[11px] font-bold transition-colors group"
            title="Back to Home"
          >
            <ArrowLeft size={13} className="group-hover:-translate-x-0.5 transition-transform" />
            <span>Back to Home</span>
          </Link>
          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
            Jannat
          </span>
        </div>

        {/* Logo & Header */}
        <div className="flex flex-col items-center text-center mb-3">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gray-50 border border-gray-200 flex items-center justify-center p-1.5 mb-1.5">
            <img
              src="/logo/Jannat-Logo.png"
              alt="Jannat Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-black font-serif">
            Welcome Back
          </h1>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Enter your mobile number to access your account
          </p>
        </div>

        {/* Error Alert */}
        {activeError && (
          <div className="mb-3 p-2.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2 text-red-700">
            <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-600" />
            <span className="text-xs font-medium leading-tight">{activeError}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={onSubmit} className="space-y-3">
          {/* Mobile Number Field */}
          <div>
            <label className="block text-[10px] font-bold text-black uppercase tracking-wider mb-1">
              Mobile Number
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <Phone size={15} />
              </div>
              <input
                type="tel"
                name="mobileNumber"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (activeError) setLocalError('');
                }}
                maxLength={10}
                placeholder="Enter 10-digit mobile number"
                className="w-full pl-9 pr-3 py-2 bg-gray-50 text-black placeholder-gray-300 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                disabled={loading}
                required
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-[10px] font-bold text-black uppercase tracking-wider">
                Password
              </label>
              <a
                href="#forgot-password"
                className="text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors"
              >
                Forgot password?
              </a>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <Lock size={15} />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (activeError) setLocalError('');
                }}
                placeholder="Enter your password"
                className="w-full pl-9 pr-8 py-2 bg-gray-50 text-black placeholder-gray-300 text-xs rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                disabled={loading}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-gray-400 hover:text-black transition-colors focus:outline-none cursor-pointer"
              >
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center pt-0.5">
            <input
              type="checkbox"
              id="rememberMe"
              name="rememberMe"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-3.5 h-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 accent-blue-600 cursor-pointer"
            />
            <label
              htmlFor="rememberMe"
              className="ml-2 text-[11px] text-gray-500 cursor-pointer font-medium"
            >
              Remember me on this device
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold text-xs rounded-xl shadow-sm hover:shadow transition-all duration-150 cursor-pointer text-center"
          >
            {loading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Logging in...</span>
              </>
            ) : (
              <>
                <span>Login</span>
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </form>

        {/* Switch to Register */}
        <div className="mt-3.5 pt-2.5 border-t border-gray-100 text-center">
          <p className="text-xs text-gray-500">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-blue-600 hover:text-blue-700 transition-colors underline-offset-2 hover:underline ml-1"
            >
              Create Account
            </Link>
          </p>
        </div>

        <div className="text-center text-[10px] text-gray-400 mt-2">
          &copy; 2026 Jannat. All rights reserved.
        </div>
      </div>
    </div>
  );
};

export default Login;
