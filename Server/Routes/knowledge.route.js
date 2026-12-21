import express from "express";
import multer from "multer";
import { isAuth } from "../Middleware/isAuth.js";
import { deleteDocument, listDocuments, uploadDocument } from "../Controllers/knowledge.controller.js";

const router=express.Router();
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:20*1024*1024,files:1},fileFilter:(req,file,cb)=>{
 const allowed=/\.(pdf|docx|xlsx|xls|csv|json|txt|md)$/i.test(file.originalname);
 cb(allowed?null:new Error("Unsupported file type"),allowed);
}});
// Authenticated customers manage only their own documents; handlers scope queries by req.userId.
router.use(isAuth);
router.get("/documents",listDocuments);
const handleDocumentUpload=(req,res,next)=>upload.single("file")(req,res,error=>{
 if(error instanceof multer.MulterError){
  if(error.code==="LIMIT_FILE_SIZE")return res.status(413).json({message:"This document exceeds the 20 MB upload limit. Please compress the PDF or split it into smaller files."});
  return res.status(400).json({message:"The document could not be uploaded. Please check the file and try again."});
 }
 if(error)return res.status(400).json({message:error.message||"Unsupported document format."});
 next();
});
router.post("/documents",handleDocumentUpload,uploadDocument);
router.delete("/documents/:id",deleteDocument);
export default router;
