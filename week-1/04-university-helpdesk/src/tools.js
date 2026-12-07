import { tool } from "langchain";
import * as z from "zod";
import { getUniversityInformation } from "./lookup.js";

export const universityInfoTool = tool(
  async ({ topic }) => {
    const result = getUniversityInformation(topic);
    console.log(`[tool] get_university_information topic="${topic}" found=${result.found}`);
    return JSON.stringify(result);
  },
  {
    name: "get_university_information",
    description:
      "Looks up the official university policy or date for ONE topic. " +
      "Known topics: attendance, examination, fees, library, assignments, scholarship. " +
      "Call it once per topic when a question covers several topics. " +
      "Returns found=false when the university has no recorded information on the topic.",
    schema: z.object({
      topic: z
        .string()
        .trim()
        .min(1)
        .max(60)
        .describe("A single topic keyword such as 'attendance', 'fees' or 'library'"),
    }),
  }
);
