export type Recomendacao = { id: string; title: string; author: string; motivo: string };
export type RecomendacaoResult =
  | { ok: true; mensagem: string; livros: Recomendacao[] }
  | { ok: false; erro: "sem_chave" | "falha_api" | "sem_livros" | "entrada_invalida"; mensagem: string };
