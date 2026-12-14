// @ts-nocheck
import React from 'react';
import { ArrowLeft, BookOpen, CalendarDays, CheckCircle2, ExternalLink, FileText, Mail, ShieldCheck } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import institutionalPhoto from '../assets/images/biblioteca_cecmq_livros_animation_1788232333899.jpg';

interface InstitutionalDataViewProps {
  onBackToHome?: () => void;
}

const sections = [
  {
    number: '1',
    title: 'Objetivo',
    content: [
      'A Biblioteca Maria Quitéria é uma plataforma educacional desenvolvida para facilitar a organização e o acesso aos serviços da biblioteca escolar.',
      'O sistema permite a consulta ao catálogo, o gerenciamento de empréstimos e devoluções e o incentivo à leitura.',
    ],
  },
  {
    number: '2',
    title: 'Usuários',
    content: ['O aplicativo destina-se aos alunos, professores, funcionários e administradores autorizados pela Escola Estadual do Campo Maria Quitéria.'],
  },
  {
    number: '3',
    title: 'Cadastro e identificação',
    content: [
      'O cadastro básico dos estudantes utiliza:',
      { list: ['Nome', 'Turma', 'Código de identificação gerado automaticamente pelo aplicativo'] },
      'O sistema não exige CPF, RG, Foto, endereço ou telefone para esse cadastro.',
      'Cada usuário deverá utilizar sua identificação corretamente, sendo proibido utilizar o código de outro estudante.',
    ],
  },
  {
    number: '4',
    title: 'Funcionalidades',
    content: [
      'O aplicativo poderá disponibilizar:',
      { list: ['Catálogo de livros', 'Pesquisa de obras', 'Empréstimos e devoluções', 'Histórico de movimentações', 'Ranking de leitura', 'Atividades de incentivo à leitura', 'Indicação de acervos digitais externos'] },
    ],
  },
  {
    number: '5',
    title: 'Regras de empréstimo',
    content: [
      'Os empréstimos e devoluções deverão respeitar as regras estabelecidas pela biblioteca e pela instituição de ensino.',
      'Os usuários deverão preservar os livros, cumprir os prazos estabelecidos e comunicar eventuais danos ou perdas aos responsáveis pela biblioteca.',
    ],
  },
  {
    number: '6',
    title: 'Ranking de leitura',
    content: [
      'O ranking tem finalidade educacional e busca estimular o hábito da leitura.',
      'A pontuação deverá seguir os critérios estabelecidos pela administração da biblioteca.',
      'A divulgação dos resultados deverá respeitar a privacidade dos estudantes e as regras de proteção de dados.',
    ],
  },
  {
    number: '7',
    title: 'Condutas proibidas',
    content: [
      'Não é permitido:',
      { list: ['Utilizar indevidamente a identificação de outros usuários', 'Alterar registros sem autorização', 'Tentar acessar áreas administrativas', 'Manipular informações de empréstimos', 'Prejudicar o funcionamento do sistema', 'Utilizar a plataforma para atividades ilegais ou incompatíveis com sua finalidade educacional'] },
    ],
  },
  {
    number: '8',
    title: 'Acervos externos',
    content: [
      'O aplicativo poderá apresentar links para livros e materiais disponibilizados em plataformas externas.',
      'O acesso estará sujeito às condições estabelecidas pelos respectivos serviços.',
      'A indicação de um conteúdo não representa propriedade ou autoria da Biblioteca Maria Quitéria.',
    ],
  },
  {
    number: '9',
    title: 'Disponibilidade',
    content: [
      'O aplicativo poderá passar por atualizações, manutenção ou ajustes técnicos.',
      'A administração buscará manter os serviços disponíveis, sem garantir funcionamento ininterrupto.',
    ],
  },
  {
    number: '10',
    title: 'Responsabilidades administrativas',
    content: [
      'Compete à administração autorizada:',
      { list: ['Manter o catálogo organizado', 'Gerenciar os registros de empréstimos', 'Administrar os acessos', 'Corrigir inconsistências identificadas', 'Observar as regras de proteção de dados', 'Orientar os usuários sobre a utilização do sistema'] },
    ],
  },
  {
    number: '11',
    title: 'Alterações dos termos',
    content: ['Estes Termos de Uso poderão ser atualizados quando houver mudanças nas funcionalidades, nas regras institucionais ou na legislação.'],
  },
  {
    number: '12',
    title: 'Contato',
    content: [
      'Instituição: Escola Estadual do Campo Maria Quitéria.',
      'Biblioteca: Biblioteca Maria Quitéria.',
      'E-mail institucional: [PREENCHER QUANDO DEFINIDO].',
    ],
  },
];

const copyrightSections = [
  {
    number: '1',
    title: 'Respeito à propriedade intelectual',
    content: [
      'A Biblioteca Maria Quitéria reconhece e respeita os direitos autorais de escritores, tradutores, ilustradores, editoras, instituições e demais titulares de direitos sobre obras literárias e materiais educacionais.',
      'A plataforma possui finalidade educacional, buscando incentivar a leitura e facilitar a consulta a materiais de conhecimento.',
    ],
  },
  {
    number: '2',
    title: 'Acervo físico da escola',
    content: [
      'Os livros físicos disponibilizados para empréstimo integram o acervo da biblioteca ou foram incorporados a ele por meios legítimos.',
      'O empréstimo e a consulta deverão respeitar as regras estabelecidas pela instituição.',
    ],
  },
  {
    number: '3',
    title: 'Acervo digital',
    content: [
      'O aplicativo poderá apresentar informações bibliográficas, imagens de identificação, descrições e links de acesso a obras disponibilizadas em plataformas digitais externas.',
      'Sempre que disponíveis, serão apresentados:',
      { list: ['Título da obra', 'Nome do autor', 'Tradutor', 'Editora', 'Plataforma de origem', 'Link para acesso à publicação original'] },
    ],
  },
  {
    number: '4',
    title: 'Conteúdos de terceiros',
    content: [
      'A Biblioteca Maria Quitéria poderá direcionar seus usuários a plataformas que disponibilizam livros para leitura ou audição.',
      'O aplicativo não reivindica autoria ou propriedade sobre essas obras.',
      'A inclusão de um link não representa autorização para reproduzir, armazenar ou distribuir arquivos protegidos por direitos autorais.',
    ],
  },
  {
    number: '5',
    title: 'Obras em domínio público e licenças',
    content: [
      'As obras em domínio público poderão ser indicadas para consulta, respeitadas as condições legais aplicáveis.',
      'Obras disponibilizadas mediante licenças específicas deverão observar as condições estabelecidas pelos respectivos titulares.',
      'Também deverão ser respeitados os direitos próprios de traduções, adaptações, ilustrações e edições.',
    ],
  },
  {
    number: '6',
    title: 'Reprodução e distribuição',
    content: ['A reprodução, distribuição, publicação ou disponibilização de obras protegidas deverá ocorrer mediante autorização do titular dos direitos ou quando houver hipótese legal que permita a utilização.'],
  },
  {
    number: '7',
    title: 'Solicitações dos titulares',
    content: [
      'Autores, editoras, representantes legais e demais titulares poderão comunicar possíveis irregularidades relacionadas às obras indicadas no aplicativo.',
      'As solicitações serão analisadas pela administração da biblioteca, que poderá corrigir informações ou retirar links quando necessário.',
      'E-mail para contato: [PREENCHER QUANDO DEFINIDO].',
    ],
  },
  {
    number: '8',
    title: 'Legislação',
    content: ['Este documento observa a Lei nº 9.610/1998 (Lei de Direitos Autorais) e demais normas brasileiras relacionadas à propriedade intelectual.'],
  },
];

const sourceSections = [
  {
    number: '1',
    title: 'Apresentação',
    content: [
      'A Biblioteca Maria Quitéria poderá utilizar informações bibliográficas e referências de diferentes fontes para ampliar as oportunidades de leitura e pesquisa dos estudantes.',
      'Esta página apresenta as plataformas e instituições utilizadas como fontes de consulta e indicação de acervos digitais.',
    ],
  },
  {
    number: '3',
    title: 'Créditos das obras',
    content: [
      'Sempre que as informações estiverem disponíveis, serão identificados:',
      { list: ['Autores', 'Tradutores', 'Ilustradores', 'Editoras', 'Instituições responsáveis', 'Fontes originais de publicação'] },
      'A apresentação de uma obra no catálogo não representa aquisição de seus direitos autorais pela biblioteca.',
    ],
  },
  {
    number: '4',
    title: 'Atualização das fontes',
    content: ['As plataformas e os links poderão ser atualizados, substituídos ou removidos conforme sua disponibilidade e suas condições de utilização.'],
  },
  {
    number: '5',
    title: 'Sugestões e correções',
    content: [
      'Autores, instituições, editoras e usuários poderão comunicar erros de identificação, solicitar correções ou indicar novas fontes de consulta.',
      'E-mail: [PREENCHER QUANDO DEFINIDO].',
    ],
  },
];

const sourcePlatforms = [
  {
    name: 'Baixe Livros',
    description: 'Plataforma de consulta e localização de obras digitais.',
    url: 'https://www.baixelivros.com.br/',
  },
  {
    name: 'Portal Domínio Público',
    description: 'Biblioteca digital do Governo Federal, destinada à consulta de obras disponibilizadas publicamente.',
    url: 'http://www.dominiopublico.gov.br/',
  },
];

export const InstitutionalDataView: React.FC<InstitutionalDataViewProps> = ({ onBackToHome }) => {
  const { isDark } = useTheme();
  const panel = isDark ? 'border-[#163650] bg-[#092032]' : 'border-slate-200 bg-white shadow-sm';
  const heading = isDark ? 'text-white' : 'text-slate-900';
  const body = isDark ? 'text-slate-300' : 'text-slate-600';
  const muted = isDark ? 'text-slate-400' : 'text-slate-500';

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <section className={`overflow-hidden rounded-[2rem] border ${panel}`}>
        <div className="relative overflow-hidden bg-gradient-to-br from-[#25247d] via-[#34339c] to-[#087f86] px-6 py-10 text-white sm:px-10 lg:px-14 lg:py-14">
          <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-cyan-300/10 blur-3xl" />
          <div className="relative z-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-cyan-50">
                <FileText className="h-4 w-4" /> Dados Institucionais
              </div>
              <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">Termos de Uso</h1>
              <p className="mt-3 text-lg font-semibold text-cyan-50 sm:text-xl">Biblioteca Maria Quitéria</p>
              <p className="mt-2 text-sm leading-6 text-indigo-100 sm:text-base">Instituição: Escola Estadual do Campo Maria Quitéria</p>
              <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-black/10 px-3 py-2 text-xs font-semibold text-indigo-100">
                <CalendarDays className="h-4 w-4" /> Última atualização: 13/12/2026
              </div>
            </div>
            <figure className="w-full max-w-sm shrink-0 self-center lg:self-auto">
              <div className="overflow-hidden rounded-2xl border border-white/30 bg-black/20 p-1.5 shadow-2xl shadow-indigo-950/40">
                <img src={institutionalPhoto} alt="Imagem institucional da Biblioteca Maria Quitéria" className="h-44 w-full rounded-xl object-cover sm:h-52" />
              </div>
              <figcaption className="mt-2 text-center text-xs font-semibold text-indigo-100">Biblioteca Maria Quitéria</figcaption>
            </figure>
          </div>
        </div>

        <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:p-10">
          <div className="space-y-5">
            {sections.map((section) => (
              <article key={section.number} className={`rounded-2xl border p-5 sm:p-6 ${isDark ? 'border-[#163650]/80 bg-[#061b2b]/75' : 'border-slate-200 bg-slate-50/70'}`}>
                <div className="flex items-start gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#25247d] to-[#087f86] text-sm font-black text-white shadow-lg">{section.number}</span>
                  <div className="min-w-0 flex-1">
                    <h2 className={`text-lg font-black sm:text-xl ${heading}`}>{section.title}</h2>
                    <div className={`mt-3 space-y-3 text-sm leading-7 sm:text-[15px] ${body}`}>
                      {section.content.map((item, index) => typeof item === 'string' ? <p key={index}>{item}</p> : (
                        <ul key={index} className="space-y-2 pl-1">
                          {item.list.map((entry: string) => <li key={entry} className="flex gap-2"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-500" /><span>{entry}</span></li>)}
                        </ul>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            ))}
            <div className={`mt-10 rounded-2xl border p-5 sm:p-6 ${isDark ? 'border-cyan-400/30 bg-[#071f31]' : 'border-cyan-200 bg-cyan-50/60'}`}>
              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#25247d] to-[#087f86] text-white shadow-lg"><ShieldCheck className="h-5 w-5" /></span>
                <div>
                  <p className={`text-xs font-bold uppercase tracking-[0.16em] ${isDark ? 'text-cyan-300' : 'text-cyan-700'}`}>Seção complementar</p>
                  <h2 className={`mt-1 text-2xl font-black ${heading}`}>Direitos Autorais</h2>
                  <p className={`mt-2 text-sm leading-6 ${body}`}>Biblioteca Maria Quitéria · Instituição: Escola Estadual do Campo Maria Quitéria</p>
                  <p className={`mt-1 text-xs ${muted}`}>Última atualização: 13/12/2026</p>
                </div>
              </div>
            </div>
            {copyrightSections.map((section) => (
              <article key={`copyright-${section.number}`} className={`rounded-2xl border p-5 sm:p-6 ${isDark ? 'border-cyan-400/20 bg-[#061b2b]/75' : 'border-cyan-100 bg-white'}`}>
                <div className="flex items-start gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-600 text-sm font-black text-white shadow-lg">{section.number}</span>
                  <div className="min-w-0 flex-1">
                    <h2 className={`text-lg font-black sm:text-xl ${heading}`}>{section.title}</h2>
                    <div className={`mt-3 space-y-3 text-sm leading-7 sm:text-[15px] ${body}`}>
                      {section.content.map((item, index) => typeof item === 'string' ? <p key={index}>{item}</p> : (
                        <ul key={index} className="space-y-2 pl-1">
                          {item.list.map((entry: string) => <li key={entry} className="flex gap-2"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-cyan-500" /><span>{entry}</span></li>)}
                        </ul>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            ))}
            <p className={`rounded-2xl border p-5 text-sm font-semibold leading-7 ${isDark ? 'border-emerald-400/25 bg-emerald-400/5 text-emerald-100' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}>
              A Biblioteca Maria Quitéria reafirma seu compromisso com a valorização dos autores, o respeito à produção intelectual e o incentivo responsável à leitura.
            </p>
            <div className={`mt-10 rounded-2xl border p-5 sm:p-6 ${isDark ? 'border-purple-400/30 bg-[#171536]' : 'border-purple-200 bg-purple-50/60'}`}>
              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#7c3aed] to-[#087f86] text-white shadow-lg"><FileText className="h-5 w-5" /></span>
                <div>
                  <p className={`text-xs font-bold uppercase tracking-[0.16em] ${isDark ? 'text-purple-300' : 'text-purple-700'}`}>Seção complementar</p>
                  <h2 className={`mt-1 text-2xl font-black ${heading}`}>Fontes e Créditos</h2>
                  <p className={`mt-2 text-sm leading-6 ${body}`}>Biblioteca Maria Quitéria · Instituição: Escola Estadual do Campo Maria Quitéria</p>
                  <p className={`mt-1 text-xs ${muted}`}>Última atualização: 13/12/2026</p>
                </div>
              </div>
            </div>
            <article className={`rounded-2xl border p-5 sm:p-6 ${isDark ? 'border-purple-400/20 bg-[#061b2b]/75' : 'border-purple-100 bg-white'}`}>
              <div className="flex items-start gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-600 text-sm font-black text-white shadow-lg">2</span>
                <div className="min-w-0 flex-1">
                  <h2 className={`text-lg font-black sm:text-xl ${heading}`}>Plataformas de consulta</h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {sourcePlatforms.map((platform) => (
                      <a key={platform.url} href={platform.url} target="_blank" rel="noopener noreferrer" className={`group rounded-xl border p-4 transition hover:-translate-y-0.5 ${isDark ? 'border-[#163650] bg-[#092032] hover:border-purple-400/50' : 'border-slate-200 bg-slate-50 hover:border-purple-300'}`}>
                        <span className={`flex items-center justify-between gap-2 text-sm font-black ${heading}`}><span>{platform.name}</span><ExternalLink className="h-4 w-4 shrink-0 text-purple-500 transition group-hover:translate-x-0.5" /></span>
                        <span className={`mt-2 block text-xs leading-5 ${muted}`}>{platform.description}</span>
                        <span className="mt-3 block break-all text-[11px] font-semibold text-cyan-500">{platform.url}</span>
                      </a>
                    ))}
                  </div>
                  <p className={`mt-4 text-sm leading-7 ${body}`}><strong className={heading}>Outras bibliotecas digitais</strong><br />Poderão ser incluídas bibliotecas públicas, universidades, instituições educacionais e projetos que disponibilizem seus materiais para consulta.</p>
                </div>
              </div>
            </article>
            {sourceSections.map((section) => (
              <article key={`source-${section.number}`} className={`rounded-2xl border p-5 sm:p-6 ${isDark ? 'border-purple-400/20 bg-[#061b2b]/75' : 'border-purple-100 bg-white'}`}>
                <div className="flex items-start gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-600 text-sm font-black text-white shadow-lg">{section.number}</span>
                  <div className="min-w-0 flex-1">
                    <h2 className={`text-lg font-black sm:text-xl ${heading}`}>{section.title}</h2>
                    <div className={`mt-3 space-y-3 text-sm leading-7 sm:text-[15px] ${body}`}>
                      {section.content.map((item, index) => typeof item === 'string' ? <p key={index}>{item}</p> : (
                        <ul key={index} className="space-y-2 pl-1">
                          {item.list.map((entry: string) => <li key={entry} className="flex gap-2"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-purple-500" /><span>{entry}</span></li>)}
                        </ul>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            ))}
            <p className={`rounded-2xl border p-5 text-sm font-semibold leading-7 ${isDark ? 'border-cyan-400/25 bg-cyan-400/5 text-cyan-100' : 'border-cyan-200 bg-cyan-50 text-cyan-800'}`}>
              Nosso compromisso é ampliar o acesso à leitura e ao conhecimento, valorizando os autores e as instituições que contribuem para a educação.
            </p>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
            <div className={`rounded-2xl border p-5 ${panel}`}>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-500"><ShieldCheck className="h-6 w-6" /></div>
              <h2 className={`mt-4 text-base font-black ${heading}`}>Compromisso institucional</h2>
              <p className={`mt-2 text-sm leading-6 ${muted}`}>A utilização da Biblioteca Maria Quitéria deverá respeitar as regras institucionais, estes Termos de Uso e a legislação brasileira aplicável.</p>
            </div>
            <div className={`rounded-2xl border p-5 ${panel}`}>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-500/10 text-purple-500"><BookOpen className="h-6 w-6" /></div>
              <h2 className={`mt-4 text-base font-black ${heading}`}>Biblioteca Maria Quitéria</h2>
              <p className={`mt-2 text-sm leading-6 ${muted}`}>Um espaço escolar de organização do acervo, incentivo à leitura e formação cidadã.</p>
              <p className={`mt-3 flex items-start gap-2 text-xs leading-5 ${muted}`}><Mail className="mt-0.5 h-4 w-4 shrink-0 text-cyan-500" /> E-mail institucional: [PREENCHER QUANDO DEFINIDO].</p>
            </div>
          </aside>
        </div>

        {onBackToHome && <div className={`border-t px-5 py-5 sm:px-10 ${isDark ? 'border-[#163650]' : 'border-slate-200'}`}>
          <button type="button" onClick={onBackToHome} className="inline-flex items-center gap-2 rounded-xl bg-[#25247d] px-5 py-3 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#34339c] focus:outline-none focus:ring-2 focus:ring-cyan-400">
            <ArrowLeft className="h-4 w-4" /> Voltar para o início
          </button>
        </div>}
      </section>
    </main>
  );
};
