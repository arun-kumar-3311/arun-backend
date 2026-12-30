import mongoose, {Schema} from "mongoose"
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2"

const videoSchema = new Schema(
    {
        videoFile: {
            type: String,  //cloudinary url
            required: true
        },
        thumbnail: {
            type: String,  //cloudinary url
            required: true
        },
        description: {
            type: String,  //cloudinary url
            required: true
        },
        title: {
            type: String,  
            required: true
        },
        duration: {
            type: Number,
            required: true
        },
        views: {
            type: Number,
            default: 0
        },
        isPublished: {
            type: Boolean,
            default: true
        },
        owner: {
            type: Schema.Types.ObjectId,
            ref: "User"
        }
    },{timestamps: true})

videoSchema.plugin(mongooseAggregatePaginate)   // it adds the facility pagination(means dividing the large amount of data into small pages instead of displaying all the data at once)
export const Video  = mongoose.model("Video", videoSchema)