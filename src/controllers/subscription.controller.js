import mongoose from "mongoose";
import { Subscription } from "../models/subscription.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asynceHandler } from "../utils/asyncHandler.js";

const toggleSubcription = asynceHandler( async(req,res) => {
    const {channelId} = req.params
    if(!channelId) {
        throw new ApiError(404,"channel id not found")
    }

    if(channelId === req.user._id.toString()) {
        throw new ApiError(400,"You cannot subscribe to your own channel")
    }

    const subscription = await Subscription.findOne(
        {
            channel: channelId,
            subscriber: req.user._id
        },
    )
    if(subscription) {
        const unsubscribedChannel = await Subscription.findByIdAndDelete(subscription._id)

        return res
        .status(200)
        .json(
            new ApiResponse(200,unsubscribedChannel,"Unsubscribed succesfully")
        )
    } else {
        const subscribedChannel = await Subscription.create(
            {
                channel: channelId,
                subscriber: req.user._id
            }
        )
        return res
        .status(200)
        .json(
            new ApiResponse(200,subscribedChannel,"Subscribed succesfully")
        )
    };

})

const getUserChannelSubsriber = asynceHandler(async (req,res) => {

    const {channelId} = req.params
    if(!channelId) {
        throw new ApiError(404,"Id not found")
    }

    const channels = await Subscription.find({channel:channelId})
    .populate("subscriber","username fullName avatar")
    .sort({createdAt: -1})

    return res
    .status(200)
    .json(
        new ApiResponse(200,channels,"user channel subscriber channel list")
    )
})

const getSubscribedChannels = asynceHandler(async (req,res) => {
    const {userId} = req.params

    if(!mongoose.isValidObjectId(userId)) {
        throw new ApiError(400,"Invalid user Id")
    }

    const channelList = await Subscription.find({subscriber: userId})
    .populate("channel", "username fullName avatar")
    .sort({createdAt: -1})

    return res
    .status(200)
    .json(
        new ApiResponse(200,channelList,"Subscribed channel fetched succesfully")
    )

})

export {
    toggleSubcription,
    getUserChannelSubsriber,
    getSubscribedChannels
}