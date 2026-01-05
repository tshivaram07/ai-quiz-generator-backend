const Groq = require("groq-sdk");
const Quiz = require("../models/Quiz");
const shuffleArray = require("../utils/shuffleArray");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

/* =========================
   1️⃣ GENERATE QUIZ (GROQ)
========================= */
exports.generateQuiz = async (req, res) => {
    try {
        const { topic, difficulty, numQuestions } = req.body;

        const count = numQuestions && numQuestions > 0 ? numQuestions : 5;
        if (count > 30) {
            return res.status(400).json({ error: "Maximum 30 questions allowed" });
        }

        // 🔒 VERY STRICT PROMPT (prevents empty options)
        const prompt = `
You are a JSON generator.

Generate EXACTLY ${count} multiple-choice questions on "${topic}".
Difficulty: ${difficulty}.

RULES (MUST FOLLOW):
- Each question MUST have exactly 4 options
- Options MUST be a non-empty array of 4 strings
- correctAnswer MUST exactly match one option
- Do NOT leave options empty
- Do NOT add explanations
- Do NOT add extra text

Return ONLY valid JSON in this exact format:
{
  "questions": [
    {
      "question": "string",
      "options": ["option1", "option2", "option3", "option4"],
      "correctAnswer": "option1"
    }
  ]
}
`;

        // ✅ GROQ CHAT COMPLETION (SUPPORTED MODEL)
        const completion = await groq.chat.completions.create({
            model: "llama-3.1-8b-instant",
            messages: [{ role: "user", content: prompt }],
            temperature: 0.7
        });

        const text = completion.choices[0].message.content.trim();
        const data = JSON.parse(text);
        console.log("Requested:", count);
        console.log("AI returned:", data.questions.length);

        if (!data.questions || data.questions.length === 0) {
            return res.status(500).json({
                error: "the limit is maximum of 12 questions"
            });
        }

        /* =========================
           VALIDATE + AUTO-REPAIR
        ========================= */
        data.questions = data.questions.map(q => {
            // If options missing or invalid → repair
            if (
                !Array.isArray(q.options) ||
                q.options.length !== 4 ||
                q.options.some(opt => !opt || opt.trim() === "")
            ) {
                q.options = [
                    q.correctAnswer,
                    "None of the above",
                    "All of the above",
                    "Not sure"
                ];
            }

            // Ensure correctAnswer matches one option
            if (!q.options.includes(q.correctAnswer)) {
                q.correctAnswer = q.options[0];
            }

            return q;
        });

        const quizCode = Math.random()
            .toString(36)
            .substring(2, 8)
            .toUpperCase();

        await Quiz.create({
            quizCode,
            title: `${topic} Quiz`,
            numQuestions: count,
            questions: data.questions
        });

        res.json({ quizCode });

    } catch (error) {
        console.error("Groq quiz error:", error);
        res.status(500).json({ error: "Failed to generate quiz" });
    }
};

/* =========================
   2️⃣ STUDENT FETCH QUIZ
========================= */
exports.getQuizForStudent = async (req, res) => {
    try {
        const { quizCode } = req.params;

        const quiz = await Quiz.findOne({
            quizCode,
            status: "published"
        });
        if (!quiz) {
            return res.status(404).json({ error: "Quiz not published yet or not exist" });
        }

        if (quiz.expiresAt && new Date() > quiz.expiresAt) {
            return res.status(403).json({
                error: "Quiz has expired"
            });
        }


        let shuffledQuestions = quiz.questions.map(q => ({
            questionId: q._id,
            question: q.question,
            options: shuffleArray([...q.options]) // anti-cheating
        }));

        shuffledQuestions = shuffleArray(shuffledQuestions);

        res.json({
            quizCode: quiz.quizCode,
            title: quiz.title,
            numQuestions: quiz.numQuestions,
            questions: shuffledQuestions
        });

    } catch (error) {
        console.error("Error fetching quiz:", error);
        res.status(500).json({ error: "Failed to fetch quiz" });
    }
};
