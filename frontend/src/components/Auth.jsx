import React, { useState } from 'react';
import { Brain } from 'lucide-react';

function Auth({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const getHost = () => {
    return typeof window !== 'undefined' ? window.location.hostname : 'localhost';
  };
  const API_BASE = `http://${getHost()}:5009/api/auth`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const url = isLogin ? `${API_BASE}/login` : `${API_BASE}/register`;
    const payload = isLogin
      ? { emailOrUsername: email, password }
      : { username, email, password };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      // Pass user info back to App container on success
      if (data.success && data.user) {
        onAuthSuccess(data.user);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Server connection failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm flex flex-col gap-6 text-slate-700 w-full">
      <div className="flex flex-col items-center gap-2 text-center">
        <div className="p-2 bg-indigo-50 rounded-lg border border-indigo-100 flex items-center justify-center text-indigo-650">
          <Brain className="w-8 h-8" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">
          {isLogin ? 'Login to AI Quiz App' : 'Create an Account'}
        </h1>
        <p className="text-slate-500 text-xs">
          {isLogin
            ? 'Sign in to generate personalized AI quizzes and track scores.'
            : 'Register to start creating quizzes on any topic.'}
        </p>
      </div>

      {error && (
        <div className="p-3 text-xs bg-red-50 border border-red-200 text-red-700 rounded font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Username (Register only) */}
        {!isLogin && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="username-input" className="text-xs font-semibold text-slate-600">
              Username
            </label>
            <input
              id="username-input"
              type="text"
              placeholder="Your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-650"
              required
            />
          </div>
        )}

        {/* Email or Username (Login) / Email (Register) */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email-input" className="text-xs font-semibold text-slate-600">
            {isLogin ? 'Email or Username' : 'Email Address'}
          </label>
          <input
            id="email-input"
            type={isLogin ? 'text' : 'email'}
            placeholder={isLogin ? 'Enter email or username' : 'e.g. name@domain.com'}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-650"
            required
          />
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="password-input" className="text-xs font-semibold text-slate-600">
            Password
          </label>
          <input
            id="password-input"
            type="password"
            placeholder="Min 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-650"
            required
          />
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-lg py-2.5 font-bold text-sm transition mt-2 shadow-sm disabled:cursor-not-allowed"
        >
          {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Sign Up'}
        </button>
      </form>

      {/* Switch Link */}
      <div className="text-center text-xs">
        <span className="text-slate-500">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
        </span>
        <button
          onClick={() => {
            setIsLogin(!isLogin);
            setError(null);
          }}
          className="text-indigo-650 font-bold hover:underline"
        >
          {isLogin ? 'Sign Up' : 'Sign In'}
        </button>
      </div>
    </div>
  );
}

export default Auth;
