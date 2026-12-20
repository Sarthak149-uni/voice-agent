export const sanitizeConversationHistory = (history) => {
  if (!Array.isArray(history)) return [];
  return history.slice(-8).flatMap((turn) => {
    if (!turn || !["user", "assistant"].includes(turn.role) || typeof turn.text !== "string") {
      return [];
    }
    const text = turn.text.trim().slice(0, 500);
    return text ? [{ role: turn.role, text }] : [];
  });
};
