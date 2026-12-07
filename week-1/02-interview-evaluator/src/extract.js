// Pulls plain text out of an AIMessage. Content may be a string or an array of parts.
export function extractText(message) {
  if (!message) return "";
  const { content } = message;
  if (typeof content === "string") return content.trim();
  if (Array.isArray(content)) {
    return content
      .filter((part) => part && part.type === "text" && typeof part.text === "string")
      .map((part) => part.text)
      .join("")
      .trim();
  }
  return "";
}
