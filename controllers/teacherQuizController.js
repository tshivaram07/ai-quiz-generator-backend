const Quiz = require("../models/Quiz");

exports.getQuizForTeacher = async (req, res) => {
    try {
        const { quizCode } = req.params;
        const quiz = await Quiz.findOne({ quizCode });
        if (!quiz) {
            return res.status(404).json({ error: "Quiz not found" });
        }
        res.json(quiz);
    } catch (error) {
        console.error("Error fetching quiz for teacher:", error);
        res.status(500).json({ error: "Failed to fetch quiz" });
    }   
};
exports.publishQuiz = async (req, res) => {
    try {
        const { quizCode } = req.params;

        const quiz = await Quiz.findOne({ quizCode });
        if (!quiz) {
            return res.status(404).json({ error: "Quiz not found" });
        }

        if (quiz.status === "published") {
            return res.status(400).json({ error: "Quiz already published" });
        }

        // Basic validation before publish
        if (!quiz.questions || quiz.questions.length === 0) {
            return res.status(400).json({ error: "Quiz has no questions" });
        }

        for (const q of quiz.questions) {
            if (
                !q.question ||
                !q.options ||
                q.options.length !== 4 ||
                !q.correctAnswer ||
                !q.options.includes(q.correctAnswer)
            ) {
                return res.status(400).json({
                    error: "All questions must have text, 4 options, and a valid correct answer"
                });
            }
        }

        quiz.status = "published";
        await quiz.save();

        res.json({ message: "Quiz published successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
};

/**
 * PUT update quiz (draft only)
 * PUT /api/teacher/quiz/:quizCode
 */
exports.updateQuiz = async (req, res) => {
    try {
        const { quizCode } = req.params;
        const { title, questions } = req.body;

        // 1. Find quiz
        const quiz = await Quiz.findOne({ quizCode });
        if (!quiz) {
            return res.status(404).json({ error: "Quiz not found" });
        }

        // 2. Block editing if published
        if (quiz.status === "published") {
            return res
                .status(400)
                .json({ error: "Cannot edit a published quiz" });
        }

        // 3. Validate questions array
        if (!Array.isArray(questions) || questions.length === 0) {
            return res
                .status(400)
                .json({ error: "Quiz must contain at least one question" });
        }

        // 4. Validate each question
        for (const q of questions) {
            if (
                !q.question ||
                !q.options ||
                q.options.length !== 4 ||
                !q.correctAnswer ||
                !q.options.includes(q.correctAnswer)
            ) {
                return res.status(400).json({
                    error:
                        "Each question must have text, exactly 4 options, and a valid correct answer"
                });
            }
        }

        // 5. Update fields
        quiz.title = title ?? quiz.title;
        quiz.questions = questions;
        quiz.numQuestions = questions.length;
        quiz.expiresAt = req.body.expiresAt ?? null;

        // 6. Save
        await quiz.save();
        
        res.json({
            message: "Quiz updated successfully",
            quizCode: quiz.quizCode,
            numQuestions: quiz.numQuestions
        });
        console.log('now', new Date());
        console.log('expiresAt', quiz.expiresAt);
    } catch (err) {
        console.error("Update quiz error:", err);
        res.status(500).json({ error: "Server error" });
    }
};


