import { test } from "node:test";
import assert from "node:assert/strict";
import { AIMessage, HumanMessage, ToolMessage } from "@langchain/core/messages";
import { extractFinalText, collectToolCalls } from "../src/agent-utils.js";

const run = [
  new HumanMessage("question"),
  new AIMessage({ content: "", tool_calls: [{ id: "c1", name: "some_tool", args: { a: 1 } }] }),
  new ToolMessage({ content: '{"ok":true}', tool_call_id: "c1", name: "some_tool" }),
  new AIMessage({ content: [{ type: "text", text: "Final " }, { type: "text", text: "answer" }] }),
];

test("extractFinalText returns only the last plain AI answer", () => {
  assert.equal(extractFinalText(run), "Final answer");
  assert.equal(extractFinalText([new HumanMessage("hi")]), "");
});

test("collectToolCalls pairs each call with its output", () => {
  const calls = collectToolCalls(run);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].name, "some_tool");
  assert.deepEqual(calls[0].args, { a: 1 });
  assert.equal(calls[0].output, '{"ok":true}');
});
