import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/public/capa/$arquivo')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        // Only expose the raster covers shared with the public library catalog.
        const arquivo = params.arquivo;
        if (!/^[0-9a-f-]{36}\.(jpg|jpeg|png|webp|gif|avif)$/.test(arquivo)) {
          return new Response('Capa inválida', { status: 400 });
        }
        try {
          // Trusted server read: the bucket has no public read rule; the filename is strictly validated above.
          const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
          const { data: blob, error } = await supabaseAdmin.storage.from('capas').download(arquivo);
          if (error || !blob) return new Response('Capa indisponível', { status: 404 });
          const image = { body: blob.stream(), headers: new Headers({ 'content-type': blob.type }) };
          const type = image.headers.get('content-type') || '';
          if (!/^image\/(jpeg|png|webp|gif|avif)(;|$)/i.test(type)) {
            return new Response('Formato de capa inválido', { status: 415 });
          }
          return new Response(image.body, {
            headers: {
              'Content-Type': type,
              'Cache-Control': 'public, max-age=86400',
              'X-Content-Type-Options': 'nosniff',
            },
          });
        } catch {
          return new Response('Armazenamento indisponível', { status: 503 });
        }
      },
    },
  },
});