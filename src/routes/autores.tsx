import { createFileRoute } from "@tanstack/react-router";
import { LibraryClient } from "@/components/LibraryClient";

export const Route = createFileRoute("/autores")({
  head: () => ({
    meta: [
      { title: "Autores — Biblioteca Maria Quitéria" },
      { name: "description", content: "Conheça os autores e frases do acervo da Biblioteca Maria Quitéria." },
      { property: "og:title", content: "Autores — Biblioteca Maria Quitéria" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:description", content: "Conheça os autores e frases do acervo da Biblioteca Maria Quitéria." },
    ],
  }),
  component: LibraryClient,
});
