import express from 'express';
import { generateQuiz, submitQuiz, getUserHistory } from '../controllers/quizController.js';

const router = express.Router();

router.post('/generate', generateQuiz);
router.post('/submit', submitQuiz);
router.get('/history', getUserHistory);

export default router;
