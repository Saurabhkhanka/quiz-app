import React from 'react';

function Results({ results, onRestart, topic, difficulty }) {
  const { score, totalQuestions, results: questionBreakdown } = results;
  const percentage = Math.round((score / totalQuestions) * 100);

  const renderQuestionText = (text) => {
    if (!text.includes('```')) {
      return <h3 className="text-sm md:text-base font-bold text-slate-800 leading-normal">{text}</h3>;
    }

    const parts = text.split('```');
    return (
      <div className="flex flex-col gap-2">
        {parts.map((part, index) => {
          if (index % 2 !== 0) {
            const lines = part.split('\n');
            let code = part;
            if (lines[0] && !lines[0].includes(' ') && lines[0].length < 15) {
              code = lines.slice(1).join('\n');
            }
            return (
              <pre key={index} className="bg-slate-50 text-slate-700 p-3 rounded border border-slate-200 font-mono text-[11px] md:text-xs my-2 overflow-x-auto whitespace-pre-wrap leading-normal">
                <code>{code.trim()}</code>
              </pre>
            );
          }
          return part.trim() ? (
            <h3 key={index} className="text-sm md:text-base font-bold text-slate-800 leading-normal">
              {part}
            </h3>
          ) : null;
        })}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6 w-full text-slate-700">
      {/* Score Summary Card */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm text-center flex flex-col gap-3">
        <h1 className="text-xl font-bold text-slate-900">Quiz Completed!</h1>
        <p className="text-xs text-slate-500 uppercase tracking-wider">
          Topic: {topic} | Difficulty: {difficulty}
        </p>
        <div className="text-3xl font-black text-slate-800 mt-1">
          {score} / {totalQuestions} Correct
        </div>
        <div className="text-sm text-indigo-650 font-bold">
          Percentage: {percentage}%
        </div>
      </div>

      {/* Review Section */}
      <div className="flex flex-col gap-2">
        <h2 className="text-base font-bold text-slate-650 px-1">Review Questions</h2>
        <div className="flex flex-col gap-4">
          {questionBreakdown.map((q, idx) => (
            <div 
              key={idx}
              className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col gap-3 shadow-sm"
            >
              {/* Question Header */}
              <div className="flex justify-between items-center text-xs pb-1 border-b border-slate-100">
                <span className="font-bold text-slate-400">Question {idx + 1}</span>
                {q.selectedOption ? (
                  <span className={`font-bold ${q.isCorrect ? 'text-emerald-650' : 'text-rose-650'}`}>
                    {q.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                  </span>
                ) : (
                  <span className="font-bold text-slate-450 bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded">
                    Not Attempted
                  </span>
                )}
              </div>

              {/* Question Text */}
              {renderQuestionText(q.questionText)}

              {/* Options details */}
              <div className="flex flex-col gap-2 mt-1">
                {q.options.map((option, optIdx) => {
                  const letter = String.fromCharCode(65 + optIdx);
                  const isSelected = q.selectedOption === option;
                  const isCorrect = q.correctOption === option;

                  let optionBg = 'bg-slate-50/50 border-slate-200 text-slate-600';
                  if (isSelected && isCorrect) {
                    optionBg = 'bg-emerald-50 border-emerald-200 text-emerald-800 font-medium';
                  } else if (isSelected && !isCorrect) {
                    optionBg = 'bg-rose-50 border-rose-200 text-rose-800 font-medium';
                  } else if (isCorrect) {
                    optionBg = 'bg-emerald-50/50 border-emerald-200/60 text-emerald-700';
                  }

                  return (
                    <div 
                      key={option}
                      className={`flex justify-between items-center p-3 border rounded text-xs ${optionBg}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{letter})</span>
                        <span>{option}</span>
                      </div>
                      
                      {/* Optional markers */}
                      <span className="text-[10px] uppercase font-bold tracking-wider opacity-90">
                        {isSelected && isCorrect && 'Your Answer (Correct)'}
                        {isSelected && !isCorrect && 'Your Answer'}
                        {!isSelected && isCorrect && 'Correct Answer'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Restart Button */}
      <button
        onClick={onRestart}
        className="w-full bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 rounded-lg py-3 font-bold text-sm transition"
      >
        Try Another Quiz
      </button>
    </div>
  );
}

export default Results;
