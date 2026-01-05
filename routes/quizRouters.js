const express = require('express');
const { generateQuiz,getQuizForStudent } = require('../controllers/quizController');
const {getAttemptsByQuiz, submitAttempt, getAttemptReport}=require('../controllers/attemptController')
const router = express.Router();

router.post('/generate-quiz', generateQuiz);
router.get('/:quizCode', getQuizForStudent);
router.post('/:quizCode/submit', submitAttempt);
router.get('/:quizCode/leaderboard', getAttemptsByQuiz);
router.get('/:quizCode/attempts/:attemptId', getAttemptReport);
module.exports = router;