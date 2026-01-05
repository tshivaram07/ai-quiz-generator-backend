const mongoose = require("mongoose");

const QuizSchema=new mongoose.Schema({
    quizCode: {type: String, unique: true},
    title: String,
    numQuestions: {
        type: Number,
        required: true,
        min: 1,
        max: 30
    },
    questions: [
        {
            question: String,
            options:[String],
            correctAnswer: String
        }
    ],
    status: {
        type: String,
        enum: ["draft", "published"],
        default: "draft"
    },
    createdBy:{type: String},
    createdAt:{
        type: Date,
        default: Date.now
    },
    quizDuration: {
        type: Number, // minutes
        // required: true
    },

    expiresAt: {
        type: Date // quiz closing time
    }

});
module.exports = mongoose.model("Quiz", QuizSchema);
