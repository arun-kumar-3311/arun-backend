import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asynceHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken"


export const authJWT = asynceHandler(async (req,res,next) => {
    try {
        // console.log("cookies",req.cookies);
        const token = req.cookies?.accessToken  || req.header("authorization")?.replace("Bearer ","")//it extract token from header [authorization:Bearer abc123]
        // console.log("token",token)
        if (!token) {
            throw new ApiError(401,"Unauthorized request")
        }
    
        const decodedToken = jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)   //jwt.verify method is used to verify the token stored in database
        //if the token is valid is return decoded token
        //if the token in invalid or expire it throws an error
        const user = await User.findById(decodedToken._id).select("-password -refreshToken")
        // console.log("user",user)
        if(!user) {
            //discuss about frontend
            throw new ApiError(401, "Invalid Access Token")
        }
    
        req.user = user
        next()

    } catch (error) {
        throw new ApiError(401,error?.message || "Invalid access token")
    }
})