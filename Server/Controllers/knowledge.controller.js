import { db } from "../Configs/supabase.js";
import mammoth from "mammoth";
import pdf from "pdf-parse";
import XLSX from "xlsx";

const MAX_TEXT = 180000;
const splitIntoChunks = (text) => {
  const clean = String(text || "").replace(/\r/g, "").replace(/[ \t]+/g, " ").trim().slice(0, MAX_TEXT);
  const paragraphs = clean.split(/\n{2,}/).map(x => x.trim()).filter(Boolean);
  const chunks = []; let current = "";
  for (const paragraph of paragraphs) {
    if (paragraph.length > 1800) {
      if (current) { chunks.push(current); current = ""; }
      for (let i=0;i<paragraph.length;i+=1400) chunks.push(paragraph.slice(i,i+1400));
    } else if ((current + "\n\n" + paragraph).length > 1600) {
      if (current) chunks.push(current); current = paragraph;
    } else current = current ? current + "\n\n" + paragraph : paragraph;
  }
  if (current) chunks.push(current);
  return chunks.slice(0, 160);
};
const extractText = async (file) => {
  const ext = file.originalname.toLowerCase().split(".").pop();
  if (["txt","md","csv","json"].includes(ext)) return file.buffer.toString("utf8");
  if (ext === "pdf") { const result = await pdf(file.buffer); return result.text; }
  if (ext === "docx") { const result = await mammoth.extractRawText({buffer:file.buffer}); return result.value; }
  if (["xlsx","xls"].includes(ext)) {
    const workbook = XLSX.read(file.buffer,{type:"buffer"});
    return workbook.SheetNames.map(name => "Sheet: "+name+"\n"+XLSX.utils.sheet_to_csv(workbook.Sheets[name])).join("\n\n");
  }
  throw new Error("Unsupported file type. Upload PDF, DOCX, XLSX, XLS, CSV, JSON, TXT or MD.");
};
export const listDocuments = async (req,res) => {
  const {data,error}=await db.from("business_documents").select("id,filename,mime_type,created_at").eq("user_id",req.userId).order("created_at",{ascending:false});
  if(error){console.error("Knowledge list:",error.message);return res.status(500).json({message:"Could not load documents"});}
  const ids=(data||[]).map(x=>x.id);
  let counts={};
  if(ids.length){const {data:chunks}=await db.from("business_knowledge_chunks").select("document_id").in("document_id",ids);for(const c of chunks||[])counts[c.document_id]=(counts[c.document_id]||0)+1;}
  return res.json({documents:(data||[]).map(d=>({...d,chunk_count:counts[d.id]||0}))});
};
export const uploadDocument = async (req,res) => {
 try {
  if(!req.file)return res.status(400).json({message:"Choose a document to upload"});
  const text=await extractText(req.file);
  if(!text?.trim())return res.status(422).json({message:"No readable text found. Scanned PDFs need OCR before upload."});
  const chunks=splitIntoChunks(text);
  if(!chunks.length)return res.status(422).json({message:"No searchable text could be extracted"});
  const {data:doc,error:docError}=await db.from("business_documents").insert({user_id:req.userId,filename:req.file.originalname.slice(0,240),mime_type:req.file.mimetype||"application/octet-stream"}).select("id").single();
  if(docError)throw docError;
  const rows=chunks.map((content,index)=>({document_id:doc.id,user_id:req.userId,chunk_index:index,content}));
  const {error:chunkError}=await db.from("business_knowledge_chunks").insert(rows);
  if(chunkError){await db.from("business_documents").delete().eq("id",doc.id).eq("user_id",req.userId);throw chunkError;}
  return res.status(201).json({message:"Document extracted and indexed successfully",documentId:doc.id,chunks:chunks.length});
 } catch(error){console.error("Knowledge upload:",error.message);return res.status(500).json({message:error.message.includes("Unsupported file")?error.message:"Could not process this document. Check its format and try again."});}
};
export const deleteDocument = async (req,res) => {
 const {error}=await db.from("business_documents").delete().eq("id",req.params.id).eq("user_id",req.userId);
 if(error){console.error("Knowledge delete:",error.message);return res.status(500).json({message:"Could not delete document"});}
 return res.json({success:true});
};
