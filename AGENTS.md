<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- The library app (src/app, src/LibraryRoot.tsx) is a client-only SPA mounted via src/components/LibraryClient.tsx on / and /autores; it uses browser APIs everywhere, so it must stay behind ClientOnly.
- The Missão Quitério tab is the standalone app in src/missao (from the MAP-CECMQ repo) with in-memory navigation and styles scoped under .missao-scope, so it never changes the library URL or theme.
- Library registration uploads covers to the private `capas` bucket; the public cover endpoint reads it server-side with the trusted client after strict filename validation; there is no public read rule on the bucket.
- Missão Quitério tab renders the standalone game public/missao-jogo/index.html in an iframe (src/missao/MissaoJogo.tsx); the parent sets window.__MQ_DATA__ from library students/books/loans/authors and the game saves points to the missao_progresso table. Why: the game is a single self-contained HTML file supplied by the user.
- Resolve game challenges against the loaded catalog without mutating loan history; missing book IDs must be skipped in hub and mixed quizzes to keep transitions running.
- Select the intro video by viewport and coarse-pointer phone landscape detection before playback; preserve playback during rotation and use contain sizing to avoid cropping either format.
