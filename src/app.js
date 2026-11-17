import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();
import helmet from "helmet";


app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                connectSrc: [
                    "'self'",
                    "http://localhost:5173",
                    "http://localhost:8000"
                ]
            }
        }
    })
);



app.use(cors({
    origin: process.env.CORS_URI,
    credentials: true
}));

app.use(express.json({limit: "16kb"}))
app.use(express.urlencoded({extended: true, limit: '16kb'}));
app.use(express.static("public"));
app.use(cookieParser())

app.get("/test-server", (req, res) => {
    res.send("This is my Express server");
});


//import router
import userRouter from "./routes/user.router.js"

//routes declaration
app.use("/api/v1/user",userRouter)

//http://localhost:8000/api/v1/user/register

export {app}