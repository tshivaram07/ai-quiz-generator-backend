const Quiz = require("../models/Quiz");
const Attempt = require("../models/Attempt");

/* =========================
   1️⃣ SUBMIT QUIZ ATTEMPT
========================= */
const submitAttempt = async (req, res) => {
    try {
        const { studentName, answers, timeTaken, violationsCount, violationTypes, autoSubmitted } = req.body;
        const { quizCode } = req.params;
        
        if (!studentName || !Array.isArray(answers)) {
            return res.status(400).json({
                error: "Invalid submission data"
            });
        }

        // 🔒 Prevent resubmission by same student
        const existingAttempt = await Attempt.findOne({
            quizCode,
            studentName
        });

        if (existingAttempt) {
            return res.status(400).json({
                error: "You have already submitted this quiz"
            });
        }


        const quiz = await Quiz.findOne({ quizCode });
        if (!quiz) {
            return res.status(404).json({ error: "Quiz not found" });
        }

        // Create lookup map: questionId -> correctAnswer
        const answerKey = {};
        quiz.questions.forEach(q => {
            answerKey[q._id.toString()] = q.correctAnswer;
        });

        let score = 0;

        answers.forEach(ans => {
            if (
                answerKey[ans.questionId] &&
                ans.selectedOption === answerKey[ans.questionId]
            ) {
                score++;
            }
        });

        await Attempt.create({
            quizCode,
            studentName,
            answers,
            score,
            violationsCount: violationsCount || 0,
            violationTypes: violationTypes || [],
            autoSubmitted: autoSubmitted || false

        });

        res.json({ score, totalQuestions: quiz.numQuestions });

    } catch (error) {
        console.error("Error submitting attempt:", error);
        res.status(500).json({ error: "Failed to submit attempt" });
    }
};

/* =========================
   2️⃣ GET LEADERBOARD BY QUIZ
========================= */
const getAttemptsByQuiz = async (req, res) => {
    try {
        const { quizCode } = req.params;

        const attempts = await Attempt.find({ quizCode })
            .sort({ score: -1, timeTaken: 1 }) // higher score first, faster wins tie

        res.json(attempts);

    } catch (error) {
        console.error("Error fetching attempts:", error);
        res.status(500).json({ error: "Failed to fetch attempts" });
    }
};

// ------attempted report--------
const getAttemptReport = async (req, res) => {
    const { quizCode, attemptId } = req.params;

    const quiz = await Quiz.findOne({ quizCode });
    if (!quiz) return res.status(404).json({ error: "Quiz not found" });

    const attempt = await Attempt.findById(attemptId);
    if (!attempt) return res.status(404).json({ error: "Attempt not found" });

    // Build report
    const report = quiz.questions.map(q => {
        const studentAnswer = attempt.answers.find(
            a => a.questionId.toString() === q._id.toString()
        );

        return {
            question: q.question,
            options: q.options,
            correctAnswer: q.correctAnswer,
            selectedOption: studentAnswer?.selectedOption || null,
            isCorrect: studentAnswer?.selectedOption === q.correctAnswer
        };
    });

    res.json({
        studentName: attempt.studentName,
        score: attempt.score,
        timeTaken: attempt.timeTaken,
        report
    });
};


/* =========================
   EXPORTS (CommonJS)
========================= */
module.exports = {
    submitAttempt,
    getAttemptsByQuiz,
    getAttemptReport
};
