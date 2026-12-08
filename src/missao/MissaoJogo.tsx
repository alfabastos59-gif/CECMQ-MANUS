import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Book, Loan, Student } from "../app/types";

async function sha(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
}

const curto = (t: string, n = 220) => (t && t.length > n ? t.slice(0, n).trimEnd() + "…" : t || "");

/** Jogo "Missão Quitério" (HTML independente) alimentado pelos dados da biblioteca. */
export default function MissaoJogo({ students, books, loans, onVoltarInicio, onAbrirRanking }: { students: Student[]; books: Book[]; loans: Loan[]; onVoltarInicio?: () => void; onAbrirRanking?: () => void }) {
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    const ouvir = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if ((e.data as any)?.type === "mq-voltar-inicio") onVoltarInicio?.();
      if ((e.data as any)?.type === "mq-abrir-ranking") onAbrirRanking?.();
    };
    window.addEventListener("message", ouvir);
    return () => window.removeEventListener("message", ouvir);
  }, [onVoltarInicio, onAbrirRanking]);

  useEffect(() => {
    let vivo = true;
    (async () => {
      let authors: any[] = [];
      try {
        const { data } = await supabase.from("records").select("data").eq("collection", "authors");
        authors = (data || [])
          .map((r: any) => r.data)
          .filter((a: any) => a && a.name)
          .map((a: any) => ({ n: a.name, r: a.role || "", p: a.period || "", q: a.featuredQuote || "", m: a.active === false ? 0 : 1 }));
      } catch {}
      const alunos = await Promise.all(
        students
          .filter((s) => s.studentCode)
          .map(async (s) => {
            const code = String(s.studentCode).replace(/\s/g, "").toUpperCase();
            const dele = loans.filter((l: any) => String(l.studentCode || "").toUpperCase() === code || l.studentId === s.id);
            return {
              h: await sha("bq:" + code),
              n: (s.name || "").split(" ")[0],
              b: [...new Set(dele.filter((l: any) => l.status === "devolvido").map((l: any) => l.bookId))],
              p: [...new Set(dele.filter((l: any) => l.status !== "devolvido").map((l: any) => l.bookId))],
            };
          }),
      );
      const livros = books.map((b: any) => ({
        id: b.id, t: b.title, a: b.author, c: b.category, y: b.year, u: b.publisher, s: curto(b.synopsis), cv: b.cover,
      }));
      if (!vivo) return;
      (window as any).__MQ_DATA__ = { students: alunos, books: livros, authors };
      setPronto(true);
    })();
    return () => { vivo = false; };
  }, [students, books, loans]);

  if (!pronto) return <div className="p-10 text-center text-muted-foreground">Carregando a Missão Quitério…</div>;
  return (
    <iframe
      src="/missao-jogo/index.html"
      title="Missão Quitério"
      className="block w-full border-0 h-[calc(100dvh-80px)]"
      allow="autoplay; fullscreen"
    />
  );
}
