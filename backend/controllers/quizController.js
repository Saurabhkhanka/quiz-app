import { GoogleGenerativeAI } from '@google/generative-ai';
import mongoose from 'mongoose';
import Quiz from '../models/Quiz.js';
import Submission from '../models/Submission.js';

// Initialize Google Generative AI
// Securely get the API key. Error out if it is missing as per secure coding guidelines.
const getApiKey = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('CRITICAL: GEMINI_API_KEY is not defined in environment variables.');
    throw new Error('API Key configuration error');
  }
  return apiKey;
};

/**
 * Generate 5 MCQs for a given topic and difficulty level
 * POST /api/quiz/generate
 */
export const generateQuiz = async (req, res) => {
  try {
    const { topic, difficulty, limit } = req.body;

    // Validate inputs
    if (!topic || typeof topic !== 'string' || topic.trim() === '') {
      return res.status(400).json({ error: 'Valid topic string is required' });
    }
    const cleanTopic = topic.trim();
    
    const validDifficulties = ['Easy', 'Medium', 'Hard'];
    if (!difficulty || !validDifficulties.includes(difficulty)) {
      return res.status(400).json({ error: 'Difficulty must be one of: Easy, Medium, Hard' });
    }

    // Validate question quantity limit (min 5, max 25)
    const numQuestions = parseInt(limit, 10) || 5;
    if (numQuestions < 5 || numQuestions > 25) {
      return res.status(400).json({ error: 'Number of questions must be between 5 and 25' });
    }

    const apiKey = getApiKey();
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `Generate exactly ${numQuestions} multiple choice questions on the topic: "${cleanTopic}" with difficulty level: "${difficulty}". 
Each question must be challenging and appropriate for the selected difficulty. 
For each question, provide exactly 4 options. The correct answer must be one of the options.
CRITICAL: If a question references a code snippet, script, or output, you MUST include the complete, formatted code snippet directly inside the "questionText" using markdown code blocks (e.g. \`\`\`javascript\n[code here]\n\`\`\`).`;

    const systemInstruction = `You are an expert quiz generator. Generate a JSON list of ${numQuestions} multiple choice questions. 
Do not include any formatting other than JSON. 
Follow this strict schema for each question object:
{
  "questionText": "The question query text. If it is a coding question, embed the code here using markdown code blocks.",
  "options": ["option 1", "option 2", "option 3", "option 4"],
  "correctAnswer": "Exact string of the correct option from the options list"
}`;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'ARRAY',
          description: `A list of exactly ${numQuestions} quiz questions`,
          items: {
            type: 'OBJECT',
            properties: {
              questionText: { type: 'STRING', description: 'The text of the question' },
              options: {
                type: 'ARRAY',
                items: { type: 'STRING' },
                description: 'Four unique choices'
              },
              correctAnswer: { type: 'STRING', description: 'The exact string of the correct choice' }
            },
            required: ['questionText', 'options', 'correctAnswer']
          }
        },
        temperature: 0.7,
      },
      systemInstruction: systemInstruction,
    });

    const text = result.response.text();
    let questions;
    try {
      questions = JSON.parse(text);
    } catch (parseErr) {
      console.error('Error parsing Gemini response JSON:', parseErr, text);
      return res.status(500).json({ error: 'Failed to generate quiz due to invalid AI response formatting' });
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(500).json({ error: 'AI did not return an array of questions' });
    }

    // Double check options integrity
    for (const q of questions) {
      if (!q.options || q.options.length < 2 || !q.correctAnswer || !q.options.includes(q.correctAnswer)) {
        return res.status(500).json({ error: 'AI generated invalid question data or correct option mismatch' });
      }
    }

    // Save to Database
    const newQuiz = new Quiz({
      userId: req.user?._id,
      topic: cleanTopic,
      difficulty,
      questions
    });
    await newQuiz.save();

    // Securely omit correctAnswer fields before sending to the frontend
    const clientQuestions = newQuiz.questions.map(q => ({
      _id: q._id,
      questionText: q.questionText,
      options: q.options
    }));

    return res.status(200).json({
      quizId: newQuiz._id,
      topic: newQuiz.topic,
      difficulty: newQuiz.difficulty,
      questions: clientQuestions
    });

  } catch (error) {
    console.error('Error in generateQuiz:', error);
    if (error.message === 'API Key configuration error') {
      return res.status(500).json({ error: 'AI service is temporarily unavailable due to configuration error' });
    }
    return res.status(500).json({ error: 'An error occurred while generating the quiz. Please try again.' });
  }
};

/**
 * Submit and grade a quiz
 * POST /api/quiz/submit
 */
export const submitQuiz = async (req, res) => {
  try {
    const { quizId, answers } = req.body;

    if (!quizId || !mongoose.Types.ObjectId.isValid(quizId)) {
      return res.status(400).json({ error: 'Valid quizId is required' });
    }

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ error: 'Answers array is required' });
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    let score = 0;
    const gradedAnswers = [];

    // Evaluate answers
    for (const q of quiz.questions) {
      const userAnswer = answers.find(a => a.questionId === q._id.toString());
      const selectedOption = userAnswer ? userAnswer.selectedOption : '';
      const isCorrect = selectedOption === q.correctAnswer;
      
      if (isCorrect) {
        score++;
      }

      gradedAnswers.push({
        questionId: q._id,
        selectedOption,
        correctOption: q.correctAnswer,
        isCorrect
      });
    }

    // Save submission
    const submission = new Submission({
      userId: req.user?._id,
      quizId: quiz._id,
      score,
      totalQuestions: quiz.questions.length,
      answers: gradedAnswers
    });
    await submission.save();

    // Prepare complete review results for user UI
    const results = quiz.questions.map((q, idx) => {
      const graded = gradedAnswers[idx];
      return {
        questionText: q.questionText,
        options: q.options,
        selectedOption: graded.selectedOption,
        correctOption: graded.correctOption,
        isCorrect: graded.isCorrect
      };
    });

    return res.status(200).json({
      submissionId: submission._id,
      score,
      totalQuestions: quiz.questions.length,
      results
    });

  } catch (error) {
    console.error('Error in submitQuiz:', error);
    return res.status(500).json({ error: 'An error occurred while submitting your answers.' });
  }
};

/**
 * Get past quiz attempt history for the logged-in user
 * GET /api/quiz/history
 */
export const getUserHistory = async (req, res) => {
  try {
    const userId = req.user._id;

    // Fetch submissions belonging to this user and populate full quiz documents
    const submissions = await Submission.find({ userId })
      .populate('quizId')
      .sort({ createdAt: -1 });

    // Format attempts for the UI, reconstructing the full results breakdown
    const history = submissions.map(sub => {
      const quiz = sub.quizId;
      const topic = quiz ? quiz.topic : 'Unknown Topic';
      const difficulty = quiz ? quiz.difficulty : 'Medium';

      let resultsReview = [];
      if (quiz && Array.isArray(quiz.questions)) {
        resultsReview = quiz.questions.map(q => {
          const userAnswer = sub.answers.find(ans => ans.questionId.toString() === q._id.toString());
          return {
            questionText: q.questionText,
            options: q.options,
            selectedOption: userAnswer ? userAnswer.selectedOption : '',
            correctOption: userAnswer ? userAnswer.correctOption : q.correctAnswer,
            isCorrect: userAnswer ? userAnswer.isCorrect : false
          };
        });
      }

      return {
        submissionId: sub._id,
        quizId: quiz ? quiz._id : null,
        topic,
        difficulty,
        score: sub.score,
        totalQuestions: sub.totalQuestions,
        percentage: Math.round((sub.score / sub.totalQuestions) * 100),
        date: sub.createdAt,
        results: resultsReview
      };
    });

    return res.status(200).json(history);
  } catch (error) {
    console.error('Error in getUserHistory:', error);
    return res.status(500).json({ error: 'Failed to retrieve quiz history.' });
  }
};
