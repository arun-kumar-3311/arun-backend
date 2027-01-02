import { Router } from "express";
import { upload } from "../middlewares/multer.middleware.js";
import { authJWT } from "../middlewares/auth.middleware.js";
import { 
    uploadVideo,
    deleteVideo,
    updateVideo,
    updateThumbnail,
    getUserVideos
} from "../controllers/video.controller.js";

const router = Router();

router.use(authJWT); //apply authJWT middleware to all routes in this file

router.route("/upload-video").post(authJWT,upload.fields([
    {
        name: "videoFile",
        maxCount: 1
    },
    {
        name: "thumbnail",
        maxCount: 1
    }
]),uploadVideo)
router.route("/delete-video").post(authJWT,deleteVideo)
router.route("/update-video").patch(authJWT,updateVideo)
//receives params data
router.route("/update-thumbnail/:videoId").patch(
    authJWT,
    upload.single("thumbnail"),
    updateThumbnail
)

router.route("/get-user-videos").get(authJWT,getUserVideos)


export default router