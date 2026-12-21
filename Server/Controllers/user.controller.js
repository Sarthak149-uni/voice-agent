import { randomUUID } from "node:crypto";
import { encrypt } from "../Configs/encryption.js";
import { db, toSafeUser } from "../Configs/supabase.js";

const defaultProfile = (authUser) => ({
  id: authUser.id,
  name: authUser.user_metadata?.full_name || authUser.user_metadata?.name || authUser.email?.split("@")[0] || "User",
  email: authUser.email,
  assistantName: "Ellira",
  businessName: "",
  businessType: "",
  businessDescription: "",
  tone: "friendly",
  theme: "dark",
  enableVoice: true,
  pages: [],
  enableNavigation: true,
  geminiApiKey: null,
  geminiStatus: "active",
  totalMessages: 0,
  plan: "free",
  requestLimit: 200,
  proExpiresAt: null,
  isSetupComplete: false,
});

export const getCurrentUser = async (req, res) => {
  try {
    const { data, error } = await db.from("profiles").select("*").eq("id", req.userId).maybeSingle();
    if (error) throw error;

    if (!data) {
      const profile = defaultProfile(req.authUser);
      const { data: created, error: insertError } = await db.from("profiles").insert(profile).select("*").single();
      if (insertError) throw insertError;
      return res.status(200).json({ ...toSafeUser(created), isAdmin: req.userId === process.env.ADMIN_USER_ID });
    }

    return res.status(200).json({ ...toSafeUser(data), isAdmin: req.userId === process.env.ADMIN_USER_ID });
  } catch (error) {
    console.error("getCurrentUser error:", error.message);
    return res.status(500).json({ message: "Failed to fetch user data" });
  }
};

export const saveAssistant = async (req, res) => {
  try {
    const {
      assistantName, businessName, businessType, businessDescription,
      businessWebsite, businessContactEmail, businessContactPhone,
      tone, theme, geminiApiKey, pages,
    } = req.body;

    if (!assistantName?.trim() || !businessName?.trim() || !businessType?.trim() || !businessDescription?.trim()) {
      return res.status(400).json({ message: "All business fields are required" });
    }
    if (assistantName.length > 50) return res.status(400).json({ message: "Assistant name must be under 50 characters" });
    if (businessDescription.length > 2000) return res.status(400).json({ message: "Business description must be under 2000 characters" });

    const updateData = {
      assistantName: assistantName.trim(),
      businessName: businessName.trim(),
      businessType: businessType.trim(),
      businessDescription: businessDescription.trim(),
      businessWebsite: String(businessWebsite || "").trim().slice(0, 500),
      businessContactEmail: String(businessContactEmail || "").trim().slice(0, 254),
      businessContactPhone: String(businessContactPhone || "").trim().slice(0, 50),
      tone: tone || "friendly",
      theme: theme || "dark",
      pages: Array.isArray(pages) ? pages : [],
      isSetupComplete: true,
      updated_at: new Date().toISOString(),
    };

    if (geminiApiKey) updateData.geminiApiKey = encrypt(geminiApiKey);

    const { data, error } = await db.from("profiles").update(updateData).eq("id", req.userId).select("*").single();
    if (error) throw error;

    return res.status(200).json({ message: "Assistant saved successfully", user: { ...toSafeUser(data), isAdmin: req.userId === process.env.ADMIN_USER_ID } });
  } catch (error) {
    console.error("saveAssistant error:", error.message);
    return res.status(500).json({ message: "Failed to save assistant" });
  }
};

export const getEmbedToken = async (req, res) => {
  try {
    const { data: profile, error } = await db.from("profiles").select("embed_token").eq("id", req.userId).maybeSingle();
    if (error) throw error;
    if (!profile) return res.status(404).json({ message: "Profile not found" });
    if (profile.embed_token) return res.json({ embedToken: profile.embed_token });
    const token = randomUUID();
    const { data, error: updateError } = await db.from("profiles").update({ embed_token: token, updated_at: new Date().toISOString() }).eq("id", req.userId).select("embed_token").single();
    if (updateError) throw updateError;
    return res.json({ embedToken: data.embed_token });
  } catch (error) {
    console.error("Embed token error:", error.message);
    return res.status(500).json({ message: "Could not prepare your embed code" });
  }
};
