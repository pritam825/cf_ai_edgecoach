import { DurableObject } from "cloudflare:workers";

export interface Env {
  AI: Ai;
  COACH_SESSION: DurableObjectNamespace<CoachSession>;
}

interface Message {
  role: "system" | "user" | "assistant";
  content: string;
}

export class CoachSession extends DurableObject<Env> {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    // Clear session memory
    if (request.method === "DELETE") {
      await this.ctx.storage.deleteAll();
      return Response.json({ ok: true });
    }

    // Load existing history
    if (request.method === "GET") {
      const history = (await this.ctx.storage.get<Message[]>("history")) ?? [];
      return Response.json({ history });
    }

    if (request.method === "POST") {
      const { message } = (await request.json()) as { message: string };
      if (!message?.trim()) {
        return Response.json({ error: "Empty message" }, { status: 400 });
      }

      const history = (await this.ctx.storage.get<Message[]>("history")) ?? [];
      const systemPrompt: Message = {
        role: "system",
        content:
          "You are EdgeCoach, a concise, sharp technical interview coach. " +
          "Remember what the user struggled with in earlier turns. After each user answer, " +
          "briefly grade it (correct/partial/incorrect), explain one key nuance, and ask the next question.",
      };

      const updatedHistory: Message[] = [
        ...history,
        { role: "user", content: message },
      ];

      // Keep recent context window bounded
      const messagesToSend = [systemPrompt, ...updatedHistory.slice(-12)];

      const aiResponse = (await this.env.AI.run(
        "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
        {
          messages: messagesToSend,
          max_tokens: 400,
        }
      )) as { response?: string };

      const reply = aiResponse.response ?? "I couldn't generate a response.";

      updatedHistory.push({ role: "assistant", content: reply });
      await this.ctx.storage.put("history", updatedHistory);

      return Response.json({ reply, history: updatedHistory });
    }

    return new Response("Method not allowed", { status: 405 });
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/chat")) {
      const sessionId =
        request.headers.get("X-Session-Id") ||
        url.searchParams.get("sessionId") ||
        "default-session";

      const id = env.COACH_SESSION.idFromName(sessionId);
      const stub = env.COACH_SESSION.get(id);
      return stub.fetch(request);
    }

    return new Response("Not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;