// Helpers for reading an agent run: final answer text and a readable tool trace.

function messageType(message) {
  return message?.type ?? message?._getType?.();
}

export function contentToText(content) {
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

// The final answer is the last AI message that is not asking for another tool call.
export function extractFinalText(messages = []) {
  for (let i = messages.length - 1; i >= 0; i--) {
    const message = messages[i];
    if (messageType(message) !== "ai") continue;
    if (message.tool_calls?.length) continue;
    const text = contentToText(message.content);
    if (text) return text;
  }
  return "";
}

// Every tool call the model requested during the run, with the tool's reply.
export function collectToolCalls(messages = []) {
  const results = new Map();
  for (const message of messages) {
    if (messageType(message) === "tool") results.set(message.tool_call_id, message);
  }

  const calls = [];
  for (const message of messages) {
    if (messageType(message) !== "ai") continue;
    for (const call of message.tool_calls ?? []) {
      const reply = results.get(call.id);
      calls.push({
        name: call.name,
        args: call.args,
        output: reply ? contentToText(reply.content) : "",
        failed: reply?.status === "error",
      });
    }
  }
  return calls;
}

export function logToolTrace(label, calls) {
  if (!calls.length) {
    console.log(`[${label}] agent answered without calling any tool`);
    return;
  }
  calls.forEach((call, index) => {
    const preview = call.output.length > 160 ? `${call.output.slice(0, 160)}...` : call.output;
    console.log(`[${label}] tool #${index + 1}: ${call.name}(${JSON.stringify(call.args)})${call.failed ? " FAILED" : ""}`);
    console.log(`[${label}]   -> ${preview}`);
  });
}
