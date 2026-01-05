const express = require("express");
const { getQuizForTeacher, updateQuiz, publishQuiz } = require("../controllers/teacherQuizController");
const router = express.Router();

router.get("/teacher/:quizCode", getQuizForTeacher);
router.put("/teacher/:quizCode", updateQuiz);
router.post("/teacher/:quizCode/publish", publishQuiz);
module.exports = router;