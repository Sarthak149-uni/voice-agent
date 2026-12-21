import express from "express";
import multer from "multer";
import { isAuth } from "../Middleware/isAuth.js";
import { deleteDocument, listDocuments, uploadDocument } from "../Controllers/knowledge.controller.js";

const router=express.Router();
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:8*1024*1024,files:1},fileFilter:(req,file,cb)=>{
 const allowed=/\.(pdf|docx|xlsx|xls|csv|json|txt|md)$/i.test(file.originalname);
 cb(allowed?null:new Error("Unsupported file type"),allowed);
}});
// Authenticated customers manage only their own documents; handlers scope queries by req.userId.
router.use(isAuth);
router.get("/documents",listDocuments);
router.post("/documents",upload.single("file"),uploadDocument);
router.delete("/documents/:id",deleteDocument);
export default router;
