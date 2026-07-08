import React, { useState } from 'react';

function Quiz({ quiz, onSubmit, onAbandon }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState([]);

  const currentQuestion = quiz.questions[currentIdx];
  const progressPercent = ((currentIdx + 1) / quiz.questions.length) * 100;

  const handleSelectOption = (option) => {
    setAnswers((prev) => {
      const filtered = prev.filter((a) => a.questionId !== currentQuestion._id);
      return [...filtered, { questionId: currentQuestion._id, selectedOption: option }];
    });
  };

  const selectedAnswerForQuestion = answers.find(
    (a) => a.questionId === currentQuestion._id
  )?.selectedOption;

  const handleNext = () => {
    if (currentIdx < quiz.questions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentIdx > 0) {
      setCurrentIdx((prev) => prev - 1);
    }
  };

  const handleSubmit = () => {
    if (answers.length < quiz.questions.length) {
      const confirmSubmit = window.confirm(
        `You have answered only ${answers.length}/${quiz.questions.length} questions. Are you sure you want to submit?`
      );
      if (!confirmSubmit) return;
    }
    onSubmit(answers);
  };

  const renderQuestionText = (text) => {
    if (!text.includes('```')) {
      return <h2 className="text-base md:text-lg font-bold text-slate-800 leading-normal">{text}</h2>;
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
              <pre key={index} className="bg-slate-50 text-slate-700 p-3.5 rounded border border-slate-200 font-mono text-xs md:text-sm my-2 overflow-x-auto whitespace-pre-wrap leading-normal">
                <code>{code.trim()}</code>
              </pre>
            );
          }
          return part.trim() ? (
            <h2 key={index} className="text-base md:text-lg font-bold text-slate-800 leading-normal">
              {part}
            </h2>
          ) : null;
        })}
      </div>
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm flex flex-col gap-6 text-slate-700">
      {/* Header Info */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex gap-2">
          <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 font-bold uppercase text-slate-600 border border-slate-200">
            {quiz.topic}
          </span>
          <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 font-bold uppercase text-slate-600 border border-slate-200">
            {quiz.difficulty}
          </span>
        </div>
        <button 
          onClick={onAbandon}
          className="text-xs text-red-650 hover:text-red-700 transition"
        >
          Quit Quiz
        </button>
      </div>

      {/* Progress */}
      <div className="flex flex-col gap-1.5">
        <div className="flex justify-between text-xs text-slate-500">
          <span>Question {currentIdx + 1} of {quiz.questions.length}</span>
          <span>{Math.round(progressPercent)}% Done</span>
        </div>
        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200">
          <div 
            className="bg-indigo-650 h-full rounded-full transition-all duration-200" 
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Question Text */}
      <div className="my-1">
        {renderQuestionText(currentQuestion.questionText)}
      </div>

      {/* Options List */}
      <div className="flex flex-col gap-2.5">
        {currentQuestion.options.map((option, index) => {
          const letter = String.fromCharCode(65 + index); // A, B, C, D
          const isSelected = selectedAnswerForQuestion === option;
          
          return (
            <button
              key={option}
              onClick={() => handleSelectOption(option)}
              className={`w-full flex items-center p-3.5 border rounded-lg text-left text-sm transition ${
                isSelected 
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium' 
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className={`w-6 h-6 rounded flex items-center justify-center text-[11px] font-bold mr-3 ${
                isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 border border-slate-200 text-slate-500'
              }`}>
                {letter}
              </span>
              <span>{option}</span>
            </button>
          );
        })}
      </div>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between mt-2 pt-4 border-t border-slate-200">
        <button
          onClick={handleBack}
          disabled={currentIdx === 0}
          className="text-xs font-bold text-slate-500 hover:text-slate-800 disabled:opacity-30 disabled:pointer-events-none transition py-2 px-3 rounded hover:bg-slate-100"
        >
          &larr; Back
        </button>

        {currentIdx === quiz.questions.length - 1 ? (
          <button
            onClick={handleSubmit}
            disabled={answers.length === 0}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed text-white py-2 px-4 rounded text-xs font-bold shadow-sm transition"
          >
            Submit Quiz
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="bg-indigo-650 hover:bg-indigo-700 text-white py-2 px-4 rounded text-xs font-bold transition shadow-sm"
          >
            Next &rarr;
          </button>
        )}
      </div>
    </div>
  );
}

export default Quiz;
