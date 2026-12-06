DROP POLICY IF EXISTS "Progresso atualizavel" ON public.missao_progresso;
DROP POLICY IF EXISTS "Progresso inserivel" ON public.missao_progresso;
DROP POLICY IF EXISTS "Progresso legivel" ON public.missao_progresso;
REVOKE ALL ON public.missao_progresso FROM anon, authenticated;
GRANT ALL ON public.missao_progresso TO service_role;
DROP POLICY IF EXISTS "Capas da biblioteca legiveis" ON storage.objects;