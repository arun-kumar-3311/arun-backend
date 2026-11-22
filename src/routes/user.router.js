import {Router} from "express"
import {loginUser, logoutUser, registerUser,refreshAccessToken,changeCurrentPassword,getCurrentUser,updateAccountDetails,updateUserAvatar,updateUserCoverImg} from "../controllers/user.controller.js"
import {upload} from "../middlewares/multer.middleware.js"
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
router.route("/get-current-user").post(authJWT,getCurrentUser)
router.route("/update-account-details").post(authJWT,updateAccountDetails)
router.route("/update-user-avatar").post(
    authJWT,
    upload.single("avatar"),
    updateUserAvatar
)
router.route("/update-user-coverImg").post(
    authJWT,
    upload.single("coverImg"),
    updateUserCoverImg
)

export default router