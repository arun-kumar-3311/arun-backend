import express from "express";
import cors from "cors";  //cors(cross Oringin Resource Sharing) with help of this backend allow which request from fronted are allow 
import cookieParser from "cookie-parser";
//cookie-parser is a middleware in express.js that reads cookies sent by the client(browser) and accessible to the backend
//we use it bcz - express have not any built in middleware to read cookies
//first we register it as app.use(cookieParser)
//working -> firstly when user logged in we generate access or refresh token and send it to browser through cookie
//            Then browser stored this cookie(access and refresh token)
//            When user makes another request browser send saved cookie to the backend 
//            Backend validate its access token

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
app.use(express.static("public")); // it stores the static files in public folder
app.use(cookieParser()) //register the cookie-parser middleware



//import router
import userRouter from "./routes/user.router.js"
import videoRouter from "./routes/video.router.js"
import subscriptionRouter from "./routes/subscription.router.js"

//routes declaration
app.use("/api/v1/user",userRouter)
app.use("/api/v1/video",videoRouter)
app.use("/api/v1/subscription",subscriptionRouter)


//http://localhost:8000/api/v1/user/register

export {app}