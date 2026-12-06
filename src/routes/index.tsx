import { createFileRoute } from "@tanstack/react-router";
import { LibraryClient } from "@/components/LibraryClient";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Biblioteca Maria Quitéria" },
      { name: "description", content: "Catálogo, empréstimos, portal do leitor e Missão Quitério da Biblioteca Maria Quitéria." },
      { property: "og:title", content: "Biblioteca Maria Quitéria" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:description", content: "Catálogo, empréstimos, portal do leitor e Missão Quitério da Biblioteca Maria Quitéria." },
    ],
  }),
  component: LibraryClient,
});
