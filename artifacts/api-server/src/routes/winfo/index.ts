import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { AnalyzeMessagesBody, AnalyzeMessagesResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/winfo/analyze", async (req, res): Promise<void> => {
  const parsed = AnalyzeMessagesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { messages } = parsed.data;

  if (!messages || messages.trim().length === 0) {
    res.status(400).json({ error: "Messages text cannot be empty" });
    return;
  }

  const systemPrompt = `You are an expert at analyzing chat conversations. Given raw chat messages (which may be from Discord, Slack, or other platforms), you will:
1. Write a concise summary paragraph of the conversation
2. Write 4-6 bullet points capturing the key ideas and updates from the conversation (each bullet should be short and punchy — no long sentences)
3. Extract clear action points (things that need to be done, decisions made, or follow-ups needed)
4. Identify key people mentioned in the conversation
5. Parse individual messages with their authors and timestamps if present

For timestamps, parse any timestamp format you find (e.g., "[10:30]", "10:30 AM", "2024-01-15 10:30", etc.) and normalize them to ISO-8601 strings. If no timestamp is present, use null.

For action points, identify which person is responsible if mentioned, and include the timestamp of when it was mentioned if available.

Respond ONLY with a valid JSON object matching this exact structure:
{
  "summary": "string - concise paragraph summarizing the conversation",
  "bulletSummary": ["string - key point 1", "string - key point 2", "...up to 6 items"],
  "actionPoints": [
    {
      "text": "string - the action point",
      "person": "string or null - who is responsible",
      "timestamp": "string or null - when this was mentioned"
    }
  ],
  "people": [
    {
      "name": "string - person's name/username",
      "messageCount": number,
      "firstSeen": "string or null - timestamp of first message",
      "lastSeen": "string or null - timestamp of last message"
    }
  ],
  "messages": [
    {
      "author": "string - message author",
      "content": "string - message content",
      "timestamp": "string or null - message timestamp"
    }
  ]
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-5.4",
    max_completion_tokens: 8192,
    messages: [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: `Please analyze these chat messages:\n\n${messages}`,
      },
    ],
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content ?? "{}";

  let parsed2: unknown;
  try {
    parsed2 = JSON.parse(content);
  } catch {
    req.log.error({ content }, "Failed to parse AI response as JSON");
    res.status(500).json({ error: "Failed to parse AI response" });
    return;
  }

  const result = AnalyzeMessagesResponse.safeParse({
    ...(parsed2 as object),
    analyzedAt: new Date().toISOString(),
  });

  if (!result.success) {
    req.log.error(
      { errors: result.error.message, raw: parsed2 },
      "AI response did not match expected schema"
    );
    res.status(500).json({ error: "AI response did not match expected schema" });
    return;
  }

  res.json(result.data);
});

export default router;
