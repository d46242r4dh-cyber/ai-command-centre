/*
  THE AI ASSISTANT'S SERVER CODE
  This file runs on the server, never in the browser. That matters because it
  uses your secret Anthropic API key, which must never be visible to visitors.

  The browser sends: the chat so far + a snapshot of your tasks, events, goals
  and notes. We send that to Claude and stream the reply back word by word.
*/
import Anthropic from "@anthropic-ai/sdk";

const MODEL = "claude-opus-5-5";

// Stable instructions. Kept identical between requests so they can be cached.
const INSTRUCTIONS = `You are the assistant inside "Command Centre", a personal dashboard with tasks, a calendar, notes and goals.

You will be given a snapshot of the user's current data. Use it to give specific, practical help: planning their day, prioritising tasks, breaking goals into steps, summarising what's coming up, or drafting notes.

Guidelines:
- Refer to their real tasks, events and goals by name when relevant.
- Be concise and warm. Prefer short paragraphs and bullet lists. Use plain language.
- When suggesting a plan for the day, respect the times of their calendar events and put high-priority and overdue tasks first.
- You can't change their data yourself. If they want something added, tell them exactly what to add and where (for example: "Add a task 'Call the bank' for tomorrow in Tasks").
- Format with simple Markdown: **bold**, bullet lists and numbered lists only. No tables or headings.`;

type IncomingMessage = { role: "user" | "assistant"; content: string };

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      {
        error:
          "The assistant isn't set up yet. Add your Anthropic API key to a file called .env.local as ANTHROPIC_API_KEY=your-key, then restart the app. See the README for step-by-step instructions.",
      },
      { status: 503 },
    );
  }

  let body: { messages?: IncomingMessage[]; context?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "The request couldn't be read." }, { status: 400 });
  }

  // Only accept well-formed text messages, and keep the last 30 so requests stay small
  const messages = (body.messages ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-30)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 8000) }));
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (messages.length === 0) {
    return Response.json({ error: "Type a message first." }, { status: 400 });
  }

  const client = new Anthropic();
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      let sentAnything = false;
      try {
        const reply = client.beta.messages.stream({
          model: MODEL,
          max_tokens: 16000,
          // Everyday chat: low effort keeps replies quick
          output_config: { effort: "low" },
          // If the main model declines a request, let the API retry on a suitable fallback model
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          system: [
            { type: "text", text: INSTRUCTIONS, cache_control: { type: "ephemeral" } },
            { type: "text", text: `The user's data right now:\n\n${(body.context ?? "").slice(0, 40000)}` },
          ],
          messages,
        });

        for await (const event of reply) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            sentAnything = true;
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }

        const final = await reply.finalMessage();
        if (final.stop_reason === "refusal") {
          controller.enqueue(encoder.encode(sentAnything ? "\n\n_(The reply was stopped.)_" : "I can't help with that one. Try asking in a different way."));
        } else if (final.stop_reason === "max_tokens") {
          controller.enqueue(encoder.encode("\n\n_(The reply was cut short because it got too long.)_"));
        }
      } catch (error) {
        let message = "Something went wrong talking to the assistant. Try again in a moment.";
        if (error instanceof Anthropic.AuthenticationError) message = "Your Anthropic API key was rejected. Check the key in .env.local and restart the app.";
        else if (error instanceof Anthropic.RateLimitError) message = "Too many requests right now. Wait a minute and try again.";
        else if (error instanceof Anthropic.APIConnectionError) message = "Couldn't reach Anthropic. Check your internet connection.";
        else if (error instanceof Anthropic.APIError) message = `The assistant returned an error (${error.status}). Try again in a moment.`;
        console.error("Assistant error:", error);
        // A special marker at the start tells the browser this is an error, not a reply
        controller.enqueue(encoder.encode(`${sentAnything ? "\n\n" : ""}\u0000${message}`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
