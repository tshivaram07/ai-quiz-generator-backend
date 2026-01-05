const mongoose = require("mongoose");

const attemptSchema=new mongoose.Schema({
    quizCode: String,
    studentName: String,
    answers: [
        {
            questionId: {
                type: String,
                required: true
            },
            selectedOption: {
                type: String,
                required: true
            }
        }
    ],
    score: {
        type: Number,
        required: true
    },
    
    violationsCount: {
        type: Number,
        default: 0
    },
    violationTypes: {
        type: [String],
        default: []
    },
    autoSubmitted: {
        type: Boolean,
        default: false
    }
});

module.exports = mongoose.model("Attempt", attemptSchema);