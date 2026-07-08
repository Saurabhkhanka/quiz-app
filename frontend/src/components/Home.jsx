import React, { useState } from 'react';

const SUGGESTED_TOPICS = [
  'JavaScript',
  'World History',
  'Machine Learning',
  'Quantum Physics',
  'Data Structures'
];

function Home({ onGenerate }) {
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [limit, setLimit] = useState(5);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!topic.trim()) return;
    onGenerate(topic, difficulty, limit);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm flex flex-col gap-6 text-slate-700">
      {/* Intro */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-slate-900 mb-2">
          Create a New Quiz
        </h1>
        <p className="text-slate-500 text-sm">
          Enter a topic and select the difficulty level to generate questions using AI.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Topic Input */}
        <div className="flex flex-col gap-2">
          <label htmlFor="topic-input" className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Quiz Topic
          </label>
          <input
            id="topic-input"
            type="text"
            placeholder="e.g. JavaScript, World History, Data Structures..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            maxLength={80}
            className="w-full bg-white border border-slate-300 rounded-lg p-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-650"
            required
          />

          {/* Quick Suggestions */}
          <div className="flex flex-wrap gap-2 mt-1">
            {SUGGESTED_TOPICS.map((suggested) => (
              <button
                key={suggested}
                type="button"
                onClick={() => setTopic(suggested)}
                className="text-xs px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 hover:text-slate-900 transition"
              >
                {suggested}
              </button>
            ))}
          </div>
        </div>

        {/* Number of Questions */}
        <div className="flex flex-col gap-2">
          <label htmlFor="limit-input" className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Number of Questions (5 - 25)
          </label>
          <input
            id="limit-input"
            type="number"
            min="5"
            max="25"
            value={limit}
            onChange={(e) => {
              const val = parseInt(e.target.value);
              setLimit(isNaN(val) ? '' : val);
            }}
            onBlur={() => {
              if (limit === '' || limit < 5) setLimit(5);
              else if (limit > 25) setLimit(25);
            }}
            className="w-full bg-white border border-slate-300 rounded-lg p-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-650"
            required
          />
        </div>

        {/* Difficulty Selection */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Select Difficulty
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { name: 'Easy', desc: 'Introductory level', activeColor: 'border-emerald-500 bg-emerald-50 text-emerald-800' },
              { name: 'Medium', desc: 'Standard test', activeColor: 'border-amber-500 bg-amber-50 text-amber-800' },
              { name: 'Hard', desc: 'Expert questions', activeColor: 'border-rose-500 bg-rose-50 text-rose-800' }
            ].map((lvl) => {
              const isActive = difficulty === lvl.name;
              return (
                <button
                  key={lvl.name}
                  type="button"
                  onClick={() => setDifficulty(lvl.name)}
                  className={`flex flex-col p-3 border rounded-lg text-left transition ${
                    isActive 
                      ? lvl.activeColor 
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span className="text-sm font-bold">{lvl.name}</span>
                  <span className="text-[10px] opacity-75 mt-0.5">{lvl.desc}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={!topic.trim()}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-lg py-3 font-bold text-sm transition disabled:opacity-50 disabled:cursor-not-allowed mt-2 shadow-sm"
        >
          Generate Quiz
        </button>
      </form>
    </div>
  );
}

export default Home;
