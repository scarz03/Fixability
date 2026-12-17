import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import userRouter from "./routes/user.routes.js";


console.log("app file loaded");

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN
}));

app.use(express.json({limit: "16kb" }))
app.use(express.urlencoded({
    extended: true,
    limit: "16kb"
}));

app.use(cookieParser());



app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  console.log("req recieved: ", req.method, req.url);
  return res.status(statusCode).json({
    statusCode,
    success: false,
    message: err.message || "Internal Server Error",
    errors: err.errors || [],
  });
});


//test routes


app.get("/", (req, res) => {
    console.log("ROOT HIT");
    res.send("server working");
});

app.get("/hello", (req, res) => {
    console.log("hello working");
    res.send("hello");
});

app.use("/api/v1/users", userRouter);
export {app};