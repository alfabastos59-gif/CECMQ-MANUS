import biblioteca from "../data/biblioteca.json";
import { QUIZZES_POR_LIVRO } from "../lib/quizzes-acervo";

export type Pergunta = {
  pergunta: string;
  opcoes: string[];
  correta: number;
  explicacao: string;
};

export function gerarPerguntasFallback(livro: { titulo: string; autor: string; descricao?: string; categoria?: string }): Pergunta[] {
  const sinopse = livro.descricao || "uma fascinante jornada literária da biblioteca";
  const cat = livro.categoria || "Literatura";
  return [
    {
      pergunta: `Qual é o título da obra e quem a escreveu?`,
      opcoes: [
        `"${livro.titulo}", de ${livro.autor}`,
        `"Memórias Póstumas", de Machado de Assis`,
        `"O Menino no Espelho", de Fernando Sabino`,
        `"Vidas Secas", de Graciliano Ramos`,
      ],
      correta: 0,
      explicacao: `A obra estudada é "${livro.titulo}", de autoria de ${livro.autor}.`,
    },
    {
      pergunta: `Qual é o gênero ou foco principal associado ao livro "${livro.titulo}"?`,
      opcoes: [
        `Manual de tecnologia aeroespacial`,
        `Receitas e culinária internacional`,
        `${cat} com desenvolvimento reflexivo dos personagens e contexto social`,
        `Guia turístico de cidades medievais`,
      ],
      correta: 2,
      explicacao: `O livro se enquadra na categoria de ${cat}, apresentando enredo envolvente e reflexões para o leitor.`,
    },
    {
      pergunta: `De acordo com a sinopse do livro, qual é o tema central que move a trama?`,
      opcoes: [
        `Uma viagem intergaláctica no ano 3000`,
        sinopse.length > 70 ? sinopse.slice(0, 65) + "..." : sinopse,
        `Construção de uma máquina do tempo subaquática`,
        `A disputa de uma corrida de carros antigos`,
      ],
      correta: 1,
      explicacao: `A trama de "${livro.titulo}" gira em torno dos acontecimentos e temas apresentados em sua sinopse.`,
    },
    {
      pergunta: `Qual é a importância da leitura e reflexão sobre a obra "${livro.titulo}" no contexto escolar?`,
      opcoes: [
        `Substituir a prática de esportes na escola`,
        `Decorar apenas datas de publicação sem analisar a narrativa`,
        `Expandir o vocabulário, senso crítico e repertório cultural do estudante`,
        `Apenas preencher relatórios burocráticos`,
      ],
      correta: 2,
      explicacao: `A leitura de obras literárias de autores como ${livro.autor} desenvolve a empatia, o senso crítico e a interpretação textual.`,
    },
    {
      pergunta: `Sobre o autor(a) ${livro.autor}, o que podemos afirmar sobre sua contribuição para a literatura?`,
      opcoes: [
        `Nunca teve obras publicadas no Brasil`,
        `Suas narrativas dialogam com sentimentos humanos e reflexões sobre a vida`,
        `Escreveu exclusivamente textos em latim antigo`,
        `Trabalhava apenas com partituras de ópera`,
      ],
      correta: 1,
      explicacao: `${livro.autor} é reconhecido(a) por sua expressividade e conexão com o leitor através de narrativas marcantes.`,
    },
    {
      pergunta: `Ao concluir a leitura de "${livro.titulo}", que mensagem principal a narrativa deixa ao leitor?`,
      opcoes: [
        `Que os desafios e vivências enriquecem a compreensão do mundo e de si mesmo`,
        `Que a leitura não causa impacto na vida de ninguém`,
        `Que não é necessário refletir sobre as decisões dos personagens`,
        `Que o final de uma história nunca deve ser compreendido`,
      ],
      correta: 0,
      explicacao: `O enredo de "${livro.titulo}" convida o aluno a tirar lições sobre superação, convivência e sabedoria.`,
    },
  ];
}


type Biblioteca = {
  alunos: Array<{ id: string; codigo_aluno: string }>;
  livros: Array<{ id: string; titulo: string; autor: string; descricao?: string; categoria?: string }>;
  emprestimos: Array<{ aluno_id: string; livro_id: string; status: string }>;
};
const data = biblioteca as unknown as Biblioteca;

export function gerarPerguntas(livroId: string, codigo: string, dificuldade = "medio"):
  { status: number; body: { perguntas?: Pergunta[]; error?: string } } {
  const aluno = data.alunos.find((a) => a.codigo_aluno.toUpperCase() === codigo.trim().toUpperCase());
  if (!aluno) return { status: 404, body: { error: "Aluno não encontrado na biblioteca." } };
  const devolveu = data.emprestimos.some((e) => e.aluno_id === aluno.id && e.livro_id === livroId && e.status === "Devolvido");
  if (!devolveu) return { status: 403, body: { error: "Este livro ainda não foi devolvido por você." } };
  const livro = data.livros.find((l) => l.id === livroId);
  if (!livro) return { status: 404, body: { error: "Livro não encontrado." } };
  const banco = (QUIZZES_POR_LIVRO as Record<string, Record<string, Pergunta[]>>)[livroId];
  const curado = banco?.[dificuldade] || banco?.["medio"];
  if (Array.isArray(curado) && curado.length >= 6) return { status: 200, body: { perguntas: curado.slice(0, 6) } };
  return { status: 200, body: { perguntas: gerarPerguntasFallback(livro).slice(0, 6) } };
}
