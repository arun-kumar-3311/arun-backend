import { Video } from "../models/video.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asynceHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { authVideoOwner } from "../utils/authOwner.js";

const uploadVideo = asynceHandler( async(req,res) => {

    const videoLocalPath = req.files?.videoFile[0]?.path;
    if(!videoLocalPath) {
        throw new ApiError(404,"video not found")
    }
    const video = await uploadOnCloudinary(videoLocalPath);
    if(!video) {
        throw new ApiError(501,"something wrong while uploading the video")
    }

    const thumbnailLocalPath = req.files?.thumbnail[0]?.path;
    if(!thumbnailLocalPath) {
        throw new ApiError(404,"video not found")
    }
    const thumbnail = await uploadOnCloudinary(thumbnailLocalPath);
    if(!thumbnail) {
        throw new ApiError(501,"something wrong while uploading the thumbnail")
    }

    const {description,title,duration,views} = req.body;

    const videos = await Video.create({
        videoFile: video.url,
        thumbnail: thumbnail.url,
        description,
        title,
        duration: video.duration,
        views,
        owner:req.user._id
    })

    return res
    .status(200)
    .json(
        new ApiResponse(200,videos,"video uploaded successfully")
    )
})

const deleteVideo = asynceHandler( async(req,res) => {

    const {title} = req.body
    if(!title) { 
        throw new ApiError(404,"title not found")
    }
    
    const video = await Video.findOne({title: "Dance video"})

    if(authVideoOwner) {
        throw new ApiError(500,"unauthorized to delete the video")
    }

    const deletedVideo = await Video.findOneAndDelete({title: "Dance video"})

    return res
    .status(200)
    .json(
        new ApiResponse(200,deletedVideo,"video deleted successfully")
    )
})

const updateVideo = asynceHandler( async(req,res) => {
    const {oldTitle,newTitle,description} = req.body
    if((!oldTitle || !newTitle) || (!description)) {
        throw new ApiError(404,"Information not found")
    }

    const video = await Video.findOne({title: oldTitle})
    if(!video) { 
        throw new ApiError(404,"video not found")
    }

    if(!authVideoOwner(req,res,video)) {  //it checks the video ownership
        throw new ApiError(401,"Unauthorised to update title and description")
    }
    const updatedVideo = await Video.findByIdAndUpdate(video._id,
        {
            $set: {
                title:newTitle,
                description
            }
        },
        {
            new: true
        }
    )

    return res
    .status(200)
    .json(
        new ApiResponse(200,updatedVideo,"Information updated succefully")
    )
    
})

const updateThumbnail = asynceHandler( async(req,res) => {
    const thumbnailLocalPath = req.file?.path
    if(!thumbnailLocalPath) {
        throw new ApiError(404,"file path not found")
    }

    const thumbnail = await uploadOnCloudinary(thumbnailLocalPath);

    const video = await Video.findOneAndUpdate(
        {
            _id: req.params.videoId,  //req.params used for route params like:api/v1/update/:videoID. It checks the id value in mongodb collection and id comes from req.params.videoId. ex-_id:123456  it filter the document whose _id is matched 
            owner: req.user._id   //it also check the field owner in mongodb video document with req.user._id 
        }, //multiple condition works as and to each other {cond1 && cond2}
        {
            $set: {
                thumbnail: thumbnail.url
            }
        },
        {
            new: true
        }
    )

    if(!video) {
        throw new ApiError(401,"Unauthorised to update thumbnail")
    }

    return res
    .status(200)
    .json(
        new ApiResponse(200,video,"Thumbnail updated successfully")
    )
})

const getUserVideos = asynceHandler( async(req,res) => {
    
    const {page = 1,limit = 10} = req.query  //req.query used for querry parameters like: api/video/?page=1&limit=10
    console.log("Data",req.query)
    const videos = await Video.find({owner: req.user._id})
    .sort({createdAt: -1}) // it sort the documents means newest videos first and for oldest first use {createdAt: 1j}
    .skip(Number(page-1) * Number(limit))  //this formula helps to go to the next page
    .limit(Number(limit))
    
    if(videos.length === 0) {
        throw new ApiError(404,"You does not upload any video")
    }

    return res
    .status(200)
    .json(
        new ApiResponse(200,videos,"User videos fetched succefully")
    )
})

export {
    uploadVideo,
    deleteVideo,
    updateVideo,
    updateThumbnail,
    getUserVideos
}