import { createFileRoute } from "@tanstack/react-router";
import { gerarPerguntas } from "@/missao/server/perguntas";

export const Route = createFileRoute("/api/gerar-perguntas")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json().catch(() => ({}))) as { livroId?: unknown; codigo?: unknown; dificuldade?: unknown };
        if (typeof body.livroId !== "string" || typeof body.codigo !== "string") {
          return Response.json({ error: "livroId e codigo são obrigatórios" }, { status: 400 });
        }
        const dificuldade = typeof body.dificuldade === "string" ? body.dificuldade : "medio";
        const r = gerarPerguntas(body.livroId, body.codigo, dificuldade);
        return Response.json(r.body, { status: r.status });
      },
    },
  },
});
