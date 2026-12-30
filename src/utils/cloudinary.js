import {v2 as cloudinary} from "cloudinary"
import fs from "fs"

cloudinary.config({
    cloud_name:process.env.CLOUDINARY_CLOUD_NAME,
    api_key:process.env.CLOUDINARY_API_KEY,
    api_secret:process.env.CLOUDINARY_API_SECRET
})

const uploadOnCloudinary = async function (localfilepath) {
    try {
        //upload file on cloudinary
        const response = await cloudinary.uploader.upload(localfilepath,
            {
                resource_type: "auto"
            }
        )
        fs.unlinkSync(localfilepath)
        // console.log("cloudinary response: ",response);
        return response

    } catch (error) {
        fs.unlinkSync(localfilepath)  //remove the locally saved temporary files as the upload operation got failed
        return null
    }
}

export {uploadOnCloudinary}