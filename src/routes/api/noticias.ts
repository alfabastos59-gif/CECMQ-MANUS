import { createFileRoute } from "@tanstack/react-router";
import { getNews } from "@/server/noticias";

export const Route = createFileRoute("/api/noticias")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const payload = await getNews();
          return Response.json(payload, {
            headers: {
              "cache-control": "public, max-age=300, stale-while-revalidate=900",
            },
          });
        } catch (error) {
          console.error("Falha ao carregar notícias", error);
          return Response.json({ error: "Não foi possível carregar as notícias agora." }, { status: 502 });
        }
      },
    },
  },
});
