import { createFileRoute } from "@tanstack/react-router";
import { responderChat } from "@/lib/chat-handler.server";

export const Route = createFileRoute("/api/chat")({
  server: { handlers: { POST: ({ request }) => responderChat(request) } },
});
