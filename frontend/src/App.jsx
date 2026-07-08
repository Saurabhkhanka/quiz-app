import React, { useState, useEffect } from 'react';
import Home from './components/Home';
import Quiz from './components/Quiz';
import Results from './components/Results';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import { Brain } from 'lucide-react';

const getHost = () => {
  const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
  return hostname;
};

const API_BASE = `http://${getHost()}:5009/api/quiz`;
const AUTH_BASE = `http://${getHost()}:5009/api/auth`;

function App() {
  const [screen, setScreen] = useState('home'); // 'dashboard' | 'home' | 'quiz' | 'results'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // User session and history states
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Quiz data generated from backend (without correct answers)
  const [quizData, setQuizData] = useState(null);

  // Graded results returned from backend after submission
  const [resultsData, setResultsData] = useState(null);

  // Check user session on app mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await fetch(`${AUTH_BASE}/me`, {
          method: 'GET',
          credentials: 'include'
        });
        const data = await response.json();
        if (response.ok && data.success && data.user) {
          setUser(data.user);
          setScreen('dashboard'); // Logged in users start on the dashboard
        }
      } catch (err) {
        console.log('No active session found.');
      } finally {
        setAuthLoading(false);
      }
    };
    checkSession();
  }, []);

  // Fetch past quiz history
  const fetchHistory = async () => {
    setHistoryLoading(true);
    try {
      const response = await fetch(`${API_BASE}/history`, {
        method: 'GET',
        credentials: 'include'
      });
      const data = await response.json();
      if (response.ok) {
        setHistory(data);
      }
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  // Fetch user history when they are logged in and on the dashboard screen
  useEffect(() => {
    if (user && screen === 'dashboard') {
      fetchHistory();
    }
  }, [user, screen]);

  // Calls backend to generate quiz
  const handleGenerateQuiz = async (topic, difficulty, limit) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ topic, difficulty, limit }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate quiz.');
      }

      setQuizData(data);
      setScreen('quiz');
    } catch (err) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred. Please check if backend is running.');
    } finally {
      setLoading(false);
    }
  };

  // Calls backend to submit user answers
  const handleSubmitQuiz = async (answers) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          quizId: quizData.quizId,
          answers,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit quiz answers.');
      }

      setResultsData(data);
      setScreen('results');
    } catch (err) {
      console.error(err);
      setError(err.message || 'An error occurred while submitting your answers.');
    } finally {
      setLoading(false);
    }
  };

  // Logout handler
  const handleLogout = async () => {
    try {
      await fetch(`${AUTH_BASE}/logout`, {
        method: 'POST',
        credentials: 'include'
      });
    } catch (err) {
      console.error('Logout failed:', err);
    }
    setUser(null);
    setHistory([]);
    handleRestart();
  };

  // Reset to home state to start a new quiz
  const handleRestart = () => {
    setQuizData(null);
    setResultsData(null);
    setError(null);
    setScreen(user ? 'dashboard' : 'home');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-700">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-slate-200 border-t-indigo-650 rounded-full animate-spin"></div>
          <div className="text-sm font-semibold">Verifying session...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-between p-4 md:p-8 bg-slate-50 text-slate-800">
      {/* Header */}
      <header className="w-full max-w-4xl flex items-center justify-between mb-8 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-2 cursor-pointer" onClick={handleRestart}>
          <Brain className="w-6 h-6 text-indigo-650" />
          <span className="text-xl font-bold text-slate-900">
            AI Quiz App
          </span>
        </div>

        {user ? (
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => {
                setQuizData(null);
                setResultsData(null);
                setScreen('dashboard');
              }}
              className={`text-xs px-2.5 py-1.5 rounded transition font-bold ${screen === 'dashboard'
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => {
                setQuizData(null);
                setResultsData(null);
                setScreen('home');
              }}
              className={`text-xs px-2.5 py-1.5 rounded transition font-bold ${screen === 'home'
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
            >
              New Quiz
            </button>
            <button
              onClick={handleLogout}
              className="text-xs px-2.5 py-1.5 rounded bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 hover:text-slate-800 transition font-medium"
            >
              Logout
            </button>
          </div>
        ) : (
          <div className="text-xs text-slate-500 font-medium px-3 py-1 rounded bg-white border border-slate-200">
            Gemini 2.5 Flash
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="w-full max-w-xl flex-1 flex flex-col justify-center py-4">
        {error && (
          <div className="mb-6 p-4 rounded bg-red-50 border border-red-200 text-red-700 text-sm flex flex-col gap-2">
            <div className="font-semibold">Error</div>
            <div>{error}</div>
            <button
              onClick={() => setError(null)}
              className="self-end px-3 py-1 bg-red-100 hover:bg-red-200 rounded text-xs font-semibold text-red-850 transition"
            >
              Dismiss
            </button>
          </div>
        )}

        {!user ? (
          <Auth onAuthSuccess={(userData) => {
            setUser(userData);
            setScreen('dashboard');
          }} />
        ) : loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-4 bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
            <div className="w-10 h-10 border-4 border-slate-200 border-t-indigo-650 rounded-full animate-spin"></div>
            <div className="text-base font-semibold text-slate-600">
              Generating quiz questions...
            </div>
          </div>
        ) : (
          <>
            {screen === 'dashboard' && (
              historyLoading ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3 bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
                  <div className="w-8 h-8 border-4 border-slate-200 border-t-indigo-650 rounded-full animate-spin"></div>
                  <div className="text-sm text-slate-500 font-semibold">Loading history...</div>
                </div>
              ) : (
                <Dashboard
                  history={history}
                  onStartNewQuiz={() => setScreen('home')}
                  onReviewAttempt={(attempt) => {
                    // Populate dummy quizData to show correct header, then load resultsData directly
                    setQuizData({ topic: attempt.topic, difficulty: attempt.difficulty });
                    setResultsData({ score: attempt.score, totalQuestions: attempt.totalQuestions, results: attempt.results });
                    setScreen('results');
                  }}
                />
              )
            )}

            {screen === 'home' && (
              <Home onGenerate={handleGenerateQuiz} />
            )}

            {screen === 'quiz' && quizData && (
              <Quiz
                quiz={quizData}
                onSubmit={handleSubmitQuiz}
                onAbandon={handleRestart}
              />
            )}

            {screen === 'results' && resultsData && (
              <Results
                results={resultsData}
                onRestart={handleRestart}
                topic={quizData?.topic}
                difficulty={quizData?.difficulty}
              />
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full max-w-4xl text-center text-xs text-slate-500 mt-8 pt-4 border-t border-slate-200">
        &copy; {new Date().getFullYear()} AI Quiz App Builder. Made with MERN & Google Gemini.
      </footer>
    </div>
  );
}

export default App;
