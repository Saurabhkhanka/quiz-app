import React from 'react';
import { Calendar, Award, BookOpen, ChevronRight, Activity } from 'lucide-react';

function Dashboard({ history, onStartNewQuiz, onReviewAttempt }) {
  // Calculate aggregate stats
  const totalQuizzes = history.length;
  
  const averagePercentage = totalQuizzes > 0
    ? Math.round(history.reduce((acc, curr) => acc + curr.percentage, 0) / totalQuizzes)
    : 0;

  const highestScore = totalQuizzes > 0
    ? Math.max(...history.map(h => h.percentage))
    : 0;

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="flex flex-col gap-6 w-full text-slate-700">
      {/* Stats Section */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Quizzes Card */}
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm flex items-center gap-3">
          <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-650">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">Total Quizzes</div>
            <div className="text-xl font-bold text-slate-800">{totalQuizzes}</div>
          </div>
        </div>

        {/* Average Score Card */}
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm flex items-center gap-3">
          <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-650">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">Average Score</div>
            <div className="text-xl font-bold text-slate-800">{averagePercentage}%</div>
          </div>
        </div>

        {/* Highest Score Card */}
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm flex items-center gap-3">
          <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg text-amber-650">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs text-slate-500 font-medium">Highest Score</div>
            <div className="text-xl font-bold text-slate-800">{highestScore}%</div>
          </div>
        </div>
      </div>

      {/* Main Area */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex flex-col gap-4">
        <div className="flex justify-between items-center pb-3 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-900">Quiz Attempt History</h2>
          <button
            onClick={onStartNewQuiz}
            className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1.5 px-3 rounded shadow-sm transition"
          >
            Create New Quiz
          </button>
        </div>

        {totalQuizzes === 0 ? (
          <div className="text-center py-12 flex flex-col items-center gap-3">
            <p className="text-sm text-slate-500">You haven't attempted any quizzes yet.</p>
            <button
              onClick={onStartNewQuiz}
              className="text-xs text-indigo-650 font-bold border border-indigo-200 bg-indigo-50/50 hover:bg-indigo-50 px-4 py-2 rounded transition"
            >
              Start Your First Quiz
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {history.map((attempt) => (
              <div 
                key={attempt.submissionId}
                onClick={() => onReviewAttempt(attempt)}
                className="flex items-center justify-between p-3.5 border border-slate-200 rounded-lg hover:border-slate-350 bg-slate-50/20 hover:bg-slate-50/60 cursor-pointer transition"
              >
                <div className="flex flex-col gap-1 pr-4">
                  <span className="text-sm font-bold text-slate-800 leading-tight">
                    {attempt.topic}
                  </span>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-slate-500">
                    <span className="capitalize font-semibold">{attempt.difficulty}</span>
                    <span>&bull;</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      {formatDate(attempt.date)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className="text-sm font-black text-slate-800 block leading-none">
                      {attempt.score} / {attempt.totalQuestions}
                    </span>
                    <span className={`text-[10px] font-bold ${
                      attempt.percentage >= 80 
                        ? 'text-emerald-600' 
                        : attempt.percentage >= 50 
                        ? 'text-amber-600' 
                        : 'text-rose-600'
                    }`}>
                      {attempt.percentage}%
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
