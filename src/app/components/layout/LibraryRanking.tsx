import React, { useMemo } from 'react';
import { Award, BookOpen, Crown, Medal, Trophy } from 'lucide-react';
import type { Loan, Student } from '../../types';
import LibrarySidebar, { type LibraryPage } from './LibrarySidebar';

interface LibraryRankingProps {
  students: Student[];
  loans: Loan[];
  activePage?: LibraryPage;
  sidebarOpen?: boolean;
  onSidebarOpen?: () => void;
  onSidebarClose?: () => void;
  onNavigate: (page: LibraryPage) => void;
  onLogout?: () => void;
}

interface RankedStudent {
  student: Student;
  score: number;
  returned: number;
  active: number;
}

export function LibraryRanking({ students, loans, activePage = 'ranking', sidebarOpen = true, onSidebarOpen, onSidebarClose, onNavigate, onLogout }: LibraryRankingProps) {
  const ranking = useMemo<RankedStudent[]>(() => {
    return students.map((student) => {
      const related = loans.filter((loan) => loan.studentId === student.id || loan.studentName.toLowerCase() === student.name.toLowerCase());
      const returned = related.filter((loan) => loan.status === 'devolvido').length;
      const active = related.filter((loan) => ['ativo', 'em_andamento'].includes(loan.status)).length;
      return { student, returned: Math.max(returned, Number(student.totalLoansCount || 0)), active, score: Math.max(returned, Number(student.totalLoansCount || 0)) * 10 + Math.max(0, Number(student.activeLoansCount || active)) };
    }).sort((a, b) => b.score - a.score || a.student.name.localeCompare(b.student.name, 'pt-BR'));
  }, [loans, students]);

  const podium = [ranking[1], ranking[0], ranking[2]].filter(Boolean);
  const medals = ['🥈', '🥇', '🥉'];
  const places = [2, 1, 3];

  return (
    <div className="min-h-screen bg-library-cream text-library-ink">
      <LibrarySidebar activePage={activePage} onNavigate={onNavigate} onLogout={onLogout} userRole="student" isOpen={sidebarOpen} onClose={onSidebarClose} />
      <main className="min-h-screen lg:pl-[286px]">
        <header className="sticky top-0 z-20 border-b border-orange-100 bg-white/90 px-5 py-4 backdrop-blur lg:px-10"><div className="mx-auto flex max-w-7xl items-center gap-3"><button type="button" onClick={onSidebarOpen} className="rounded-xl bg-library-green px-3 py-2 text-sm font-bold text-white lg:hidden">☰</button><div><span className="text-xs font-bold uppercase tracking-[0.16em] text-library-orange">Reconhecimento escolar</span><h1 className="text-xl font-black sm:text-2xl">Ranking de leitura</h1></div></div></header>
        <div className="mx-auto max-w-6xl space-y-8 px-5 py-8 lg:px-10">
          <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-library-green via-emerald-700 to-emerald-950 px-6 py-9 text-white shadow-[0_18px_45px_rgba(22,101,52,0.22)] sm:px-10"><div className="relative z-10 text-center"><div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-library-orange/90 shadow-lg shadow-orange-950/20"><Trophy className="h-8 w-8 text-white" /></div><h2 className="mt-4 text-3xl font-black sm:text-4xl">Quem mais lê, mais descobre!</h2><p className="mx-auto mt-3 max-w-xl text-sm text-emerald-50">Confira os leitores que mais se destacaram e inspire-se para alcançar o topo.</p></div><div className="absolute -left-16 -top-20 h-64 w-64 rounded-full border border-white/15" /><div className="absolute -bottom-44 right-0 h-80 w-80 rounded-full border border-white/15" /></section>

          {podium.length > 0 ? <section><div className="mb-5 flex items-center justify-between"><div><h2 className="flex items-center gap-2 text-xl font-black"><Crown className="h-5 w-5 text-library-orange" /> Pódio da leitura</h2><p className="mt-1 text-sm text-library-muted">Destaques do período atual.</p></div><span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-library-orange">{ranking.length} participante(s)</span></div><div className="grid items-end gap-4 md:grid-cols-3">{podium.map((item, index) => <div key={item.student.id} className={`relative rounded-3xl border bg-white p-5 text-center shadow-sm ${places[index] === 1 ? 'border-library-orange/50 shadow-lg shadow-orange-100 md:-translate-y-5' : 'border-orange-100'}`}><div className="absolute right-4 top-4 text-2xl">{medals[index]}</div><div className={`mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 ${places[index] === 1 ? 'border-library-orange' : 'border-emerald-100'}`}>{item.student.avatar ? <img src={item.student.avatar} alt={item.student.name} className="h-full w-full object-cover" /> : <span className="text-2xl font-black text-library-green">{item.student.name.slice(0, 2).toUpperCase()}</span>}</div><span className="mt-4 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-library-green"><Medal className="h-3.5 w-3.5" /> {places[index]}º lugar</span><h3 className="mt-3 truncate text-lg font-black">{item.student.name}</h3><p className="text-xs text-library-muted">{item.student.class}</p><div className="mt-5 grid grid-cols-2 gap-2"><div className="rounded-xl bg-orange-50 p-2"><strong className="block text-lg text-library-orange">{item.score}</strong><span className="text-[10px] text-library-muted">pontos</span></div><div className="rounded-xl bg-emerald-50 p-2"><strong className="block text-lg text-library-green">{item.returned}</strong><span className="text-[10px] text-library-muted">leituras</span></div></div></div>)}</div></section> : <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-12 text-center"><Trophy className="mx-auto h-9 w-9 text-library-orange" /><h2 className="mt-3 font-bold">Ainda não há dados suficientes para o ranking</h2><p className="mt-1 text-sm text-library-muted">As posições aparecerão conforme os empréstimos forem registrados.</p></div>}

          <section><div className="mb-4"><h2 className="text-xl font-black">Classificação completa</h2><p className="mt-1 text-sm text-library-muted">Acompanhe o desempenho de todos os leitores.</p></div><div className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm"><div className="hidden grid-cols-[70px_1fr_130px_130px] gap-4 border-b border-orange-100 bg-orange-50 px-5 py-3 text-[10px] font-bold uppercase tracking-wide text-library-muted sm:grid"><span>Pos.</span><span>Leitor</span><span>Leituras</span><span>Pontos</span></div>{ranking.map((item, index) => <div key={item.student.id} className="grid grid-cols-[42px_1fr] items-center gap-3 border-b border-orange-50 px-4 py-4 last:border-0 sm:grid-cols-[70px_1fr_130px_130px] sm:gap-4 sm:px-5"><span className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-black ${index < 3 ? 'bg-orange-100 text-library-orange' : 'bg-slate-100 text-library-muted'}`}>{index + 1}</span><div className="flex min-w-0 items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-50 text-xs font-bold text-library-green">{item.student.avatar ? <img src={item.student.avatar} alt="" className="h-full w-full object-cover" /> : item.student.name.slice(0, 2).toUpperCase()}</div><div className="min-w-0"><strong className="block truncate text-sm">{item.student.name}</strong><span className="text-xs text-library-muted">{item.student.class}</span></div></div><span className="hidden items-center gap-1 text-sm text-library-muted sm:flex"><BookOpen className="h-4 w-4 text-library-green" /> {item.returned}</span><strong className="hidden text-sm text-library-orange sm:block">{item.score} pts</strong></div>)}</div></section>
        </div>
      </main>
    </div>
  );
}

export default LibraryRanking;
