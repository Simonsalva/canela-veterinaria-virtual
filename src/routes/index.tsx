import { createFileRoute } from "@tanstack/react-router";
import { Chat } from "@/components/canela/chat";
import { pageHead } from "@/lib/head";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Tu asistente veterinaria",
      "Canela responde tus dudas sobre servicios, precios y horarios de la Clínica Veterinaria Patitas.",
    ),
  component: Index,
});
function Index() {
  return <Chat />;
}
