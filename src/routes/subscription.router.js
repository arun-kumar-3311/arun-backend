import {Router} from "express"
import { authJWT } from "../middlewares/auth.middleware.js";
import { 
    toggleSubcription,
    getUserChannelSubsriber,
    getSubscribedChannels
} from "../controllers/subscription.controller.js";

const router = Router();

router.use(authJWT);

router.route("/toggle-subscription/:channelId").post(authJWT,toggleSubcription)
router.route("/get-user-channel-subscriber/:channelId").get(getUserChannelSubsriber)
router.route("/get-subscribed-channel/:userId").get(getSubscribedChannels)

export default router