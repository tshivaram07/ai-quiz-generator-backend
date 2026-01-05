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

app.listen(5000, ()=>{
    console.log("Server is running on port 5000");
});