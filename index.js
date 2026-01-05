const express = require("express");
const dotenv = require("dotenv");
dotenv.config();
const cors = require("cors");
const connectDB = require("./config/db");
const quizRoutes = require("./routes/quizRouters");
const teacherQuizRoutes = require("./routes/teacherQuizRoutes");

const app=express();
app.use(cors());
app.use(express.json());
connectDB();
app.use("/api/quiz", quizRoutes);
app.use("/api/quiz/", teacherQuizRoutes);
const PORT = process.env.PORT || 5000;
app.listen(PORT, ()=>{
    console.log(`Server is running on port ${PORT}`);
});