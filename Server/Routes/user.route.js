import express from "express"
import { isAuth } from "../Middleware/isAuth.js"
import { getCurrentUser, saveAssistant, getEmbedToken } from "../Controllers/user.controller.js"

const userRouter = express.Router()


userRouter.get("/current-user" , isAuth , getCurrentUser)
userRouter.post("/save-assistant" , isAuth , saveAssistant)
userRouter.get("/embed-token", isAuth, getEmbedToken)

export default userRouter