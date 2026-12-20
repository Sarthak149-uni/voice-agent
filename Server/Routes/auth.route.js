import express from "express";
import { logOut } from "../Controllers/auth.controller.js";

const authRouter = express.Router();
authRouter.post("/logout", logOut);
export default authRouter;
