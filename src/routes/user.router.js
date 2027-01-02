import {Router} from "express"
import {loginUser, 
    logoutUser, 
    registerUser,
    refreshAccessToken,
    changeCurrentPassword,
    getCurrentUser,
    updateAccountDetails,
    updateUserAvatar,
    updateUserCoverImg,
    getUserChannelProfile,
    getUserWatchHistory,
} from "../controllers/user.controller.js"
import {upload} from "../middlewares/multer.middleware.js";
import { authJWT } from "../middlewares/auth.middleware.js";



const router = Router();

router.route("/register").post(
    upload.fields([
        {
            name: "avatar",
            maxCount: 1
        },
        {
            name: "coverImg",
            maxCount: 1
        }
    ]),
    registerUser
)
router.route("/login").post(loginUser)

//secured routes
router.route("/logout").post(authJWT,logoutUser)
router.route("/refresh-token").post(refreshAccessToken)
router.route("/change-current-password").post(authJWT,changeCurrentPassword)
router.route("/get-current-user").get(authJWT,getCurrentUser)
router.route("/update-account-details").patch(authJWT,updateAccountDetails)
router.route("/update-user-avatar").patch(
    authJWT,
    upload.single("avatar"),
    updateUserAvatar
)
router.route("/update-user-coverImg").patch(
    authJWT,
    upload.single("coverImg"),
    updateUserCoverImg
)
router.route("/get-user-channel-profile/:username").get(authJWT,getUserChannelProfile)
router.route("/get-user-watch-history").get(authJWT,getUserWatchHistory)



export default router