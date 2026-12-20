import { generateGeminiResponse } from "../Configs/gemini.js";
import { decrypt } from "../Configs/encryption.js";
import { db, toSafeUser } from "../Configs/firebase.js";

export const getAssistantConfig = async (req, res) => {
  try {
    const { userId } = req.params;
    const { data, error } = await db.from("profiles").select("id,name,assistantName,businessName,businessType,businessDescription,tone,theme,enableVoice,pages,enableNavigation,isSetupComplete").eq("id", userId).maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ message: "User not found" });
    return res.status(200).json({ message: "Assistant config", user: data });
  } catch (error) {
    console.error("Assistant config error:", error.message);
    return res.status(500).json({ message: "Failed to load assistant config" });
  }
};

export const askAssistant = async (req, res) => {
  try {
    const { message, userId } = req.body;
    if (!message || !userId) return res.status(400).json({ message: "Message and UserId are required" });
    const sanitizedMessage = String(message).trim().slice(0, 500);
    if (!sanitizedMessage) return res.status(400).json({ message: "Message cannot be empty" });

    const { data: user, error } = await db.from("profiles").select("*").eq("id", userId).maybeSingle();
    if (error) throw error;
    if (!user || !user.isSetupComplete) return res.status(404).json({ message: "Assistant not found" });
    if (!user.geminiApiKey) return res.status(400).json({ message: "Gemini API key is not configured" });
    if (user.plan === "free" && user.totalMessages >= user.requestLimit) {
      return res.status(429).json({ message: "Free plan limit reached" });
    }
    if (user.plan === "pro" && user.proExpiresAt && new Date(user.proExpiresAt) < new Date()) {
      await db.from("profiles").update({ plan: "free", updated_at: new Date().toISOString() }).eq("id", userId);
      return res.status(400).json({ message: "Pro plan expired" });
    }

    const cleanMessage = sanitizedMessage.toLowerCase();
    if (user.enableNavigation) {
      const navigationWords = ["open", "go", "start", "show", "navigate", "take me"];
      if (navigationWords.some((word) => cleanMessage.startsWith(word))) {
        const matchedPage = (user.pages || []).find((page) =>
          (page.keywords || []).some((keyword) => cleanMessage.includes(keyword.toLowerCase()))
        );
        if (matchedPage) {
          if (req.body.currentPath === matchedPage.path) return res.json({ success: true, response: `${matchedPage.name} is already open` });
          return res.json({ success: true, action: "navigate", path: matchedPage.path, response: `Opening ${matchedPage.name}` });
        }
      }
    }

    let apiKey;
    try { apiKey = decrypt(user.geminiApiKey); } catch { apiKey = user.geminiApiKey; }
    const prompt = `
You are ${user.assistantName}.
Business Name: ${user.businessName}
Business Type: ${user.businessType}
Business Description: ${user.businessDescription}
Assistant Tone: ${user.tone}
Rules:
- Keep replies under 20 words
- Give fast direct responses
- Talk naturally like a human assistant
- Behave like a smart voice assistant
- Avoid long explanations
- Never use markdown, asterisks, bullet points, hashtags, or special symbols
- Spell abbreviations fully
- Use simple sentences with proper punctuation
- Do not include URLs, links, or code
User Question: ${sanitizedMessage}
`;

    let geminiStatus = "active";
    let aiResponse;
    try {
      const result = await generateGeminiResponse({ prompt, apikey: apiKey });
      aiResponse = result.text;
      geminiStatus = result.geminiStatus;
    } catch (err) {
      if (err.geminiStatus) geminiStatus = err.geminiStatus;
      await db.from("profiles").update({ geminiStatus, updated_at: new Date().toISOString() }).eq("id", userId);
      return res.status(500).json({ success: false, message: "Assistant AI Error" });
    }

    const updateData = { geminiStatus, updated_at: new Date().toISOString() };
    if (user.plan === "free") updateData.totalMessages = user.totalMessages + 1;
    await db.from("profiles").update(updateData).eq("id", userId);
    return res.json({ success: true, aiResponse });
  } catch (error) {
    console.error("Assistant error:", error.message);
    return res.status(500).json({ success: false, message: "Assistant AI Error" });
  }
};