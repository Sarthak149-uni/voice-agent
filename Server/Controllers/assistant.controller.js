import { generateGeminiResponse } from "../Configs/gemini.js";
import { decrypt } from "../Configs/encryption.js";
import { db } from "../Configs/supabase.js";

export const getAssistantConfig = async (req, res) => {
  try {
    const { embedToken } = req.params;
    const { data, error } = await db.from("profiles").select("id,name,assistantName,businessName,businessType,businessDescription,tone,theme,enableVoice,pages,enableNavigation,isSetupComplete").eq("embed_token", embedToken).maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ message: "User not found" });
    return res.status(200).json({ message: "Assistant config", user: data });
  } catch (error) {
    console.error("Assistant config error:", error.message);
    return res.status(500).json({ message: "Failed to load assistant config" });
  }
};

const retrieveKnowledge = async (userId, question) => {
  const {data,error}=await db.from("business_knowledge_chunks").select("content,document_id,chunk_index").eq("user_id",userId).limit(160);
  if(error){console.error("Knowledge retrieval:",error.message);return [];}
  const terms=[...new Set(String(question).toLowerCase().match(/[a-z0-9]{3,}/g)||[])];
  if(!terms.length)return [];
  return (data||[]).map(row=>({...row,score:terms.reduce((n,t)=>n+(row.content.toLowerCase().includes(t)?1:0),0)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,5);
};

export const askAssistant = async (req, res) => {
  try {
    const { message, embedToken } = req.body;
    if (!message || !embedToken) return res.status(400).json({ message: "Message and embed token are required" });
    const sanitizedMessage = String(message).trim().slice(0, 500);
    if (!sanitizedMessage) return res.status(400).json({ message: "Message cannot be empty" });
    const { data: user, error } = await db.from("profiles").select("*").eq("embed_token", embedToken).maybeSingle();
    if (error) throw error;
    if (!user || !user.isSetupComplete) return res.status(404).json({ message: "Assistant not found" });
    if (!user.geminiApiKey) return res.status(400).json({ message: "Gemini API key is not configured" });
    if (user.plan === "free" && user.totalMessages >= user.requestLimit) return res.status(429).json({ message: "Free plan limit reached" });
    if (user.plan === "pro" && user.proExpiresAt && new Date(user.proExpiresAt) < new Date()) {
      await db.from("profiles").update({ plan: "free", updated_at: new Date().toISOString() }).eq("id", user.id);
      return res.status(400).json({ message: "Pro plan expired" });
    }
    const cleanMessage = sanitizedMessage.toLowerCase();
    if (user.enableNavigation) {
      const navigationWords = ["open", "go", "start", "show", "navigate", "take me"];
      if (navigationWords.some((word) => cleanMessage.startsWith(word))) {
        const matchedPage = (user.pages || []).find((page) => (page.keywords || []).some((keyword) => cleanMessage.includes(keyword.toLowerCase())));
        if (matchedPage) {
          if (req.body.currentPath === matchedPage.path) return res.json({ success: true, response: `${matchedPage.name} is already open` });
          return res.json({ success: true, action: "navigate", path: matchedPage.path, response: `Opening ${matchedPage.name}` });
        }
      }
    }
    let apiKey;
    try { apiKey = decrypt(user.geminiApiKey); } catch { apiKey = user.geminiApiKey; }
    const knowledge = await retrieveKnowledge(user.id,sanitizedMessage);
    const context = knowledge.map((item,i)=>`[Knowledge source ${i+1}] ${item.content}`).join("\n\n");
    const prompt = `
You are ${user.assistantName}, the voice assistant for ${user.businessName}.
Business type: ${user.businessType}
Business description: ${user.businessDescription}
Official website: ${user.businessWebsite || "Not provided"}
Public business contact email: ${user.businessContactEmail || "Not provided"}
Public business phone: ${user.businessContactPhone || "Not provided"}
Tone: ${user.tone}
Verified business knowledge retrieved from the owner's uploaded documents:
${context || "No matching uploaded document passages were found for this question."}
Response rules:
- Answer the visitor's actual question accurately and naturally.
- Use the retrieved business knowledge when relevant. Do not claim that an un-retrieved fact is verified.
- Never invent prices, availability, guarantees, contact details, policies, credentials or delivery dates.
- If the information is missing, say you cannot confirm it and invite the visitor to contact the business.
- Use clear spoken language, short sentences and natural punctuation. Avoid markdown, bullet symbols and URLs.
- Prefer concise replies, normally two or three sentences; give more detail only when asked.
Visitor question: ${sanitizedMessage}
`;
    let geminiStatus = "active";
    let aiResponse;
    try {
      const result = await generateGeminiResponse({ prompt, apikey: apiKey });
      aiResponse = result.text;
      geminiStatus = result.geminiStatus;
    } catch (err) {
      if (err.geminiStatus) geminiStatus = err.geminiStatus;
      await db.from("profiles").update({ geminiStatus, updated_at: new Date().toISOString() }).eq("id", user.id);
      return res.status(500).json({ success: false, message: "Assistant AI Error" });
    }
    const updateData = { geminiStatus, updated_at: new Date().toISOString() };
    if (user.plan === "free") updateData.totalMessages = user.totalMessages + 1;
    await db.from("profiles").update(updateData).eq("id", userId);
    return res.json({ success: true, aiResponse, knowledgeSources: knowledge.length });
  } catch (error) {
    console.error("Assistant error:", error.message);
    return res.status(500).json({ success: false, message: "Assistant AI Error" });
  }
};
