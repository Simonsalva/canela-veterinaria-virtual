export const pageHead = (titulo: string, descripcion: string) => ({
  meta: [
    { title: `${titulo} · Canela` },
    { name: "description", content: descripcion },
    { property: "og:title", content: `${titulo} · Canela` },
    { property: "og:description", content: descripcion },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ],
});
