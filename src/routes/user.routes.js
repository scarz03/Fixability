import {Router} from "express";
import { registerUser, loginUser } from "../controllers/user.controllers.js";

console.log("user routes loaded");

const router = Router()


router.route("/register").post(registerUser);
router.route("/login").post(loginUser);


export default router