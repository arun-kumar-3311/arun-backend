import mongoose from "mongoose";
import {DB_NAME} from "./constants.js"
import connectDB from "./db/index.js"
import {app} from "./app.js"

// require("dotenv").config({path:"./env"})    //used in create react app

import dotenv from "dotenv"

dotenv.config({
    path: "./env"
})






connectDB()
.then(() => {
    app.listen(process.env.PORT,() => {
        console.log(`App is listening on port: ${process.env.PORT}`)
    })
})
.catch((error)=>{
    console.log("Mongo db connection error: ",error)
})




// const app = express();

// ;( async () => {
//     try {
//         await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`);
//         app.on("error", (error) => {
//             console.log(`Database is not able to talk with :${error} `)
//             throw error
//         });

//         app.listen(process.env.PORT, ()=> {
//             console.log(`App is listening on port : ${process.env.PORT}`)
//         });

//     } catch (error) {
//         console.log(`Database connection error ${error}`);
//         throw error
//     }
// })()