import { createFileRoute } from "@tanstack/react-router";
import { Chat } from "@/components/canela/chat";
import { pageHead } from "@/lib/head";
export const Route = createFileRoute("/chat/$id")({
  head: () => pageHead("Conversación", "Tu conversación local con Canela."),
  component: Thread,
});
function Thread() {
  const { id } = Route.useParams();
  return <Chat threadId={id} />;
}
