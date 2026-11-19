import { asynceHandler } from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js";
import {User} from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const registerUser = asynceHandler( async (req, res) => {

    //get user data
    //validation - not empy
    //check username and email are unique(check if user is already exist)
    //check for images, check for avatar
    //upload them on cloudinary, avatar
    //create a object - create entry in db
    //remove password and refresh token from response
    //check for user creation
    //return response

    const {username,fullName,password,email} = req.body

    if( 
        [username,fullName,password,email].some((field) => field?.trim() === "")
    ) {
        throw new ApiError(400,"All fields are required");
    }

    const existedUser = await User.findOne({
        $or:[{ username },{ email }]
    })

    if(existedUser) {
        throw new ApiError(409, "user with username and email already existed")
    }

    const avatarLocalPath = req.files?.avatar[0]?.path;   // ?. -> optional chaining (it return undefined instead of error if variable have null or unefined)
    // const coverImgLocalPath = req.files?.coverImg[0]?.path;

    let coverImgLocalPath;
    if(req.files && Array.isArray(req.files.coverImg) && req.files.coverImg.length > 0) {
        coverImgLocalPath = req.files.coverImg[0].path
    }

    if(!avatarLocalPath) {
        throw new ApiError(400, "Avatar file is required")
    }

    const avatar = await uploadOnCloudinary(avatarLocalPath);

    let coverImg;
    if(coverImgLocalPath) {
        coverImg = await uploadOnCloudinary(coverImgLocalPath);
        
    } 
    if (!avatar) {
        throw new ApiError(400, "Avatar is required");
    }
    
    const user = await User.create({
        fullName,
        avatar: avatar.url,
        coverImg: coverImg?.url || "",
        email,
        password,
        username: username.toLowerCase()
    })

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )

    if(!createdUser) {
        throw new ApiError(500, "Something went wrong while registering the user")
    }

    return res.status(201).json(
        new ApiResponse(200,createdUser,"user registered successfully")
    )


})

export {registerUser} 