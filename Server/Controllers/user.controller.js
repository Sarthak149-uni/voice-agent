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
      return res.status(200).json(toSafeUser(created));
    }

    return res.status(200).json(toSafeUser(data));
  } catch (error) {
    console.error("getCurrentUser error:", error.message);
    return res.status(500).json({ message: "Failed to fetch user data" });
  }
};

export const saveAssistant = async (req, res) => {
  try {
    const {
      assistantName, businessName, businessType, businessDescription,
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
      tone: tone || "friendly",
      theme: theme || "dark",
      pages: Array.isArray(pages) ? pages : [],
      isSetupComplete: true,
      updated_at: new Date().toISOString(),
    };

    if (geminiApiKey) updateData.geminiApiKey = encrypt(geminiApiKey);

    const { data, error } = await db.from("profiles").update(updateData).eq("id", req.userId).select("*").single();
    if (error) throw error;

    return res.status(200).json({ message: "Assistant saved successfully", user: toSafeUser(data) });
  } catch (error) {
    console.error("saveAssistant error:", error.message);
    return res.status(500).json({ message: "Failed to save assistant" });
  }
};