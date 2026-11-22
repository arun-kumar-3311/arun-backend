import { asynceHandler } from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js";
import {User} from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken"


const generateAccessAndRefreshToken = async (userId) => {
    try {
        const user = await User.findById(userId)
        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()
        user.refreshToken = refreshToken
        await user.save({validateBeforeSave: false})
        // console.log("user",user)
        return {accessToken, refreshToken}


    } catch(error) {
        throw new ApiError(500, "something went wrong while generating access and refresh token")
    }
}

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

    if(!avatarLocalPath) {
        throw new ApiError(400, "Avatar file is required")
    }

    const avatar = await uploadOnCloudinary(avatarLocalPath);

    let coverImgLocalPath;
    if(req.files && Array.isArray(req.files.coverImg) && req.files.coverImg.length > 0) {
        coverImgLocalPath = req.files.coverImg[0].path
    }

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

const loginUser = asynceHandler( async (req,res) => {
    //receives data -> req.body
    //username or email
    //find in db
    //password check
    //generate access and refresh token
    //send cookies

    const {username, email, password} = req.body
    if(!username || !email || !password) {
        throw new ApiError(400,"username and email is required")
    }


    const user = await User.findOne({
        $or: [{username},{email}]
    })
    if(!user) {
        throw new ApiError(404,"user does not exist")
    }


    const isPasswordValid = await user.isPasswordCorrect(password);
    if(!isPasswordValid) {
        throw new ApiError(401, "Invalid user credentials")
    }

    const {accessToken,refreshToken} = await generateAccessAndRefreshToken(user._id);

    const loggedInUser = await User.findById(user._id)
    .select("-password -refreshToken")

    const options = {
        httpOnly : true,
        secure: true
    }

    return res
    .status(200)
    .cookie("accessToken",accessToken,options)
    .cookie("refreshToken",refreshToken,options)
    .json(
        new ApiResponse(
            201,
            {
                "user": loggedInUser,accessToken,refreshToken
            },
            "user loggen in successfully"
        )   
    )
})


const logoutUser = asynceHandler(async (req,res) => {
    await User.findByIdAndUpdate(req.user._id,
        {
            $unset: {
                refreshToken: 1
            }
        },
        {
            new: true
        }
    )

    const options = {
        httpOnly: true,
        secure: true
    }

    return res
    .status(200)
    .clearCookie("refreshToken",options)
    .clearCookie("accessToken",options)
    .json(
        new ApiResponse(201,{}, "user logged out")
    )
})

const refreshAccessToken =  asynceHandler(async (req,res) => {

    const incomingRefreshToken = await req.cookies?.refreshToken || req.body.refreshToken;

    if(!incomingRefreshToken) {
        throw new ApiError(401,"Unauthorised access")
    }
    console.log("access raw token")
    try {
        const decodedRefreshToken = jwt.verify(incomingRefreshToken,process.env.REFRESH_TOKEN_SECRET);
        const user = await User.findById(decodedRefreshToken._id)
        if(!user) {
            throw new ApiError(401, "Invalid refresh token")
        }
        // console.log("user",user)
        // console.log("decodedRefreshToken",incomingRefreshToken)
        if(incomingRefreshToken !== user?.refreshToken) {
            throw new ApiError(401, "Refresh token is expire or used")
        }
    
        const {accessToken,refreshToken} = await generateAccessAndRefreshToken(user._id);
    
        const options = {
            httpOnly: true,
            secure: true
        }
    
        return res
        .status(200) 
        .cookie("accessToken",accessToken,options)
        .cookie("refreshToken",refreshToken,options)  //if it wrap in double coma it give error argument name is not defined
        .json(
            new ApiResponse(
                201,
                {
                    accessToken,refreshToken
                },
                "Access Token refreshed"
            )
        )
    } catch (error) {
        console.log("error",error)
        throw new ApiError(400,error?.message || "something went wrong while refreshing the token")
    }
})

const changeCurrentPassword = asynceHandler(async (req,res) => {
    
    const {oldPassword,newPassword} = req.body;
    console.log("data",req.body)
    const user = await User.findById(req.user?._id)
    const isPasswordCorrect = await user.isPasswordCorrect(oldPassword);

    if(!isPasswordCorrect) {
        throw new ApiError(400,"Password is wrong")
    }

    user.password = newPassword
    user.save({validateBeforeSave:true})

    return res
    .status(200)
    .json(
        new ApiResponse(200, {},"password changed successfully")
    )
})

const getCurrentUser = asynceHandler(async (req,res) => {
    return res
    .status(200)
    .json(
        new ApiResponse(200,req.user,"current user fetched sucessfully")
    )
})

const updateAccountDetails = asynceHandler(async (req,res) => {
    console.log("data",req.body)
    const {fullName,email} = req.body
    if(!fullName || !email) {
        throw new ApiError(400, "fullName and email are required")
    }

    const user = await User.findByIdAndUpdate(req.user._id,
        {
            $set: {
                fullName,  //written as fullName: fullName
                email: email
            }
        },
        {
            new: true
        }
    ).select("-password")

    return res
    .status(200)
    .json(
        new ApiResponse(200,user,"user updated successfully")
    )

})

const updateUserAvatar = asynceHandler(async (req,res) => {
    const avatarLocalPath = req.file.path;
    if(!avatarLocalPath) {
        throw new ApiError(400, "avatar file is missing")
    }

    const avatar = await uploadOnCloudinary(avatarLocalPath);
    if(!avatar) {
        throw new ApiError(400,"Error while upload avatar file")
    }

    const user = await User.findByIdAndUpdate(req.user?._id,
        {
            $set: {
                avatar: avatar.url
            }
        },
        {
            new: true
        }
    ).select("-password")

    return res
    .status(200)
    .json(
        new ApiResponse(200,user,"Avatar updated successfully")
    )
})

const updateUserCoverImg = asynceHandler(async (req,res) => {

    const coverImgLocalPath = req.file.path;
    if(!coverImgLocalPath) {
        throw new ApiError(400, "avatar file is missing")
    }

    const coverImg = await uploadOnCloudinary(coverImgLocalPath);
    if(!coverImg) {
        throw new ApiError(400,"Error while upload avatar file")
    }

    const user = await User.findByIdAndUpdate(req.user?._id,
        {
            $set: {
                coverImg: coverImg.url
            }
        },
        {
            new: true
        }
    ).select("-password")

    return res
    .status(200)
    .json(
        new ApiResponse(200,user,"coverImg updated successfully")
    )
})

export {
    registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken,
    changeCurrentPassword,
    getCurrentUser,
    updateAccountDetails,
    updateUserAvatar,
    updateUserCoverImg
} 