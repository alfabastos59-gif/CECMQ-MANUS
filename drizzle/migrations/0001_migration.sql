CREATE TABLE public.missao_progresso (
  codigo_aluno text PRIMARY KEY,
  pontos integer NOT NULL DEFAULT 0,
  concluidos jsonb NOT NULL DEFAULT '{}'::jsonb,
  atualizado_em timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.missao_progresso TO anon, authenticated;
GRANT ALL ON public.missao_progresso TO service_role;
ALTER TABLE public.missao_progresso ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Progresso legivel" ON public.missao_progresso FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Progresso inserivel" ON public.missao_progresso FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Progresso atualizavel" ON public.missao_progresso FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);