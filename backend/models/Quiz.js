import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: true
  },
  options: {
    type: [String],
    required: true,
    validate: [arr => arr.length >= 2, 'Options must have at least 2 items']
  },
  correctAnswer: {
    type: String,
    required: true
  }
});

const quizSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  topic: {
    type: String,
    required: true,
    trim: true
  },
  difficulty: {
    type: String,
    required: true,
    enum: ['Easy', 'Medium', 'Hard']
  },
  questions: {
    type: [questionSchema],
    required: true,
    validate: [arr => arr.length > 0, 'Quiz must have at least one question']
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 86400 * 7 // Auto-delete after 7 days to clean up space
  }
});

const Quiz = mongoose.model('Quiz', quizSchema);
export default Quiz;
