// @ts-nocheck
import React from 'react';
import {
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  FileText,
  User,
  Shield,
  LogOut,
  BookMarked,
  Sparkles,
  Cat,
  Info,
  Lightbulb,
  Film,
  ExternalLink,
  Home,
  Search,
  LibraryBig,
  UserRound,
  PanelLeft,
} from 'lucide-react';
import { ActiveTab, UserSession, Book, Loan, Student, Suggestion, AdminUser, AuditLog } from '../types';
import { Logo } from './Logo';
import { useTheme } from '../context/ThemeContext';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenDesignSystem: () => void;
  onOpenNewLoan?: () => void;
  onOpenNewSuggestion?: () => void;
  onOpenRegisterBook?: () => void;
  onOpenOpeningVideo?: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  session: UserSession;
  onOpenLogin: (mode?: 'student' | 'admin', featureName?: string) => void;
  onLogout: () => void;
  cloudSyncStatus?: 'connecting' | 'synced' | 'syncing' | 'offline';
  lastSyncTime?: Date | null;
  books?: Book[];
  loans?: Loan[];
  students?: Student[];
  suggestions?: Suggestion[];
  adminUsers?: AdminUser[];
  auditLogs?: AuditLog[];
  onManualSyncTrigger?: () => Promise<void>;
}

type NavItem = {
  id: string;
  label: string;
  tab?: ActiveTab;
  href?: string;
  icon: React.ElementType;
  tone: string;
};

const NAV_ITEMS: NavItem[] = [
  { id: 'nav-inicio', label: 'Início', tab: 'inicio', icon: Home, tone: 'from-pink-400 to-rose-500' },
  { id: 'nav-catalogo', label: 'Catálogo', tab: 'catalogo', icon: LibraryBig, tone: 'from-sky-400 to-blue-500' },
  { id: 'nav-missao-quiterio', label: 'Missão Quitério', tab: 'missao_quiterio', icon: Cat, tone: 'from-amber-300 to-orange-500' },
  { id: 'nav-sugestoes', label: 'Sugestões', tab: 'sugestoes', icon: Lightbulb, tone: 'from-violet-400 to-fuchsia-500' },
  { id: 'nav-dados-publicos', label: 'Acervo digital', tab: 'dados_publicos', icon: FileText, tone: 'from-cyan-300 to-teal-500' },
  { id: 'nav-autores', label: 'Autores', href: '/autores', icon: UserRound, tone: 'from-emerald-300 to-green-500' },
  { id: 'nav-sobre', label: 'Sobre', tab: 'sobre', icon: Info, tone: 'from-slate-300 to-slate-500' },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenDesignSystem,
  onOpenOpeningVideo,
  session,
  onOpenLogin,
  onLogout,
}) => {
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const { isDark, isKinetic, isPurple, isEmerald } = useTheme();
  const isStudent = session.role === 'student';
  const isAdmin = session.role === 'admin';

  React.useEffect(() => {
    try {
      setCollapsed(localStorage.getItem('mq-sidebar-collapsed') === 'true');
    } catch {}
  }, []);

  React.useEffect(() => {
    try { localStorage.setItem('mq-sidebar-collapsed', String(collapsed)); } catch {}
    document.body.classList.toggle('mq-sidebar-collapsed', collapsed);
    return () => document.body.classList.remove('mq-sidebar-collapsed');
  }, [collapsed]);

  const go = (item: NavItem) => {
    setMobileOpen(false);
    if (item.href) {
      window.location.href = item.href;
      return;
    }
    if (item.tab) setActiveTab(item.tab);
  };

  const sidebarBackground = isEmerald
    ? 'bg-[#031827] border-cyan-900/70'
    : isPurple || isDark
    ? 'bg-[#17104a] border-violet-900/70'
    : isKinetic
    ? 'bg-[#10151e] border-slate-700'
    : 'bg-[#20217e] border-indigo-900/50';

  const activeClass = (item: NavItem) =>
    activeTab === item.tab
      ? 'bg-white text-[#25247d] shadow-[0_10px_28px_rgba(255,255,255,0.18)]'
      : 'text-indigo-100/75 hover:bg-white/10 hover:text-white';

  const renderNavItem = (item: NavItem) => {
    const Icon = item.icon;
    return (
      <button
        key={item.id}
        id={item.id}
        type="button"
        onClick={() => go(item)}
        title={collapsed ? item.label : undefined}
        aria-label={item.label}
        className={`group relative flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm font-bold transition-all duration-300 ease-out hover:translate-x-1 focus:outline-none focus:ring-2 focus:ring-white/70 ${activeClass(item)}`}
      >
        <span className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${item.tone} text-white shadow-lg transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 ${activeTab === item.tab ? 'ring-2 ring-[#25247d]/20' : ''}`}>
          <Icon className="h-4 w-4" />
          {activeTab === item.tab && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 animate-pulse rounded-full bg-lime-300 ring-2 ring-white" />}
        </span>
        <span className={`overflow-hidden whitespace-nowrap transition-all duration-300 ${collapsed ? 'max-w-0 translate-x-2 opacity-0' : 'max-w-[12rem] opacity-100'}`}>
          {item.label}
        </span>
        {!collapsed && activeTab === item.tab && <Sparkles className="ml-auto h-3.5 w-3.5 animate-pulse text-amber-300" />}
      </button>
    );
  };

  const account = (
    <div className={`mt-auto space-y-3 border-t border-white/10 pt-4 ${collapsed ? 'items-center' : ''}`}>
      {isAdmin && (
        <button type="button" onClick={() => { setMobileOpen(false); setActiveTab('admin'); }} className={`group flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm font-bold text-amber-200 transition hover:bg-amber-300/15 ${activeTab === 'admin' ? 'bg-amber-400 text-slate-950' : ''}`} title={collapsed ? 'Painel ADM' : undefined}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-orange-500 text-slate-950 shadow-lg group-hover:rotate-6"><LayoutDashboard className="h-4 w-4" /></span>
          <span className={`whitespace-nowrap transition-all duration-300 ${collapsed ? 'max-w-0 overflow-hidden opacity-0' : 'max-w-[12rem] opacity-100'}`}>Painel ADM</span>
        </button>
      )}
      {isStudent && session.student ? (
        <button type="button" onClick={() => { setMobileOpen(false); setActiveTab('meu_historico'); }} className={`group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-white/10 ${activeTab === 'meu_historico' ? 'bg-white text-[#25247d]' : 'text-indigo-100'}`} title={collapsed ? 'Meu Histórico' : undefined}>
          <img src={session.student.avatar} alt={session.student.name} className="h-9 w-9 shrink-0 rounded-xl border-2 border-emerald-300 object-cover transition-transform group-hover:scale-110" />
          <span className={`min-w-0 whitespace-nowrap transition-all duration-300 ${collapsed ? 'max-w-0 overflow-hidden opacity-0' : 'max-w-[10rem] opacity-100'}`}><strong className="block truncate text-xs">{session.student.name}</strong><small className="font-mono text-[10px] opacity-70">{(session.student.studentCode || '').replace(/^ALU-/, '')}</small></span>
        </button>
      ) : (
        <button type="button" onClick={() => { setMobileOpen(false); onOpenLogin('student'); }} className="group flex w-full items-center gap-3 rounded-2xl bg-emerald-400 px-3 py-3 text-left text-sm font-black text-slate-950 shadow-[0_8px_22px_rgba(52,211,153,0.25)] transition hover:-translate-y-0.5 hover:bg-emerald-300" title={collapsed ? 'Entrar / Acessar' : undefined}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/30"><User className="h-4 w-4" /></span>
          <span className={`whitespace-nowrap transition-all duration-300 ${collapsed ? 'max-w-0 overflow-hidden opacity-0' : 'max-w-[12rem] opacity-100'}`}>Entrar / Acessar</span>
        </button>
      )}
      {(isAdmin || isStudent) && <button type="button" onClick={onLogout} className="group flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left text-xs font-bold text-rose-200 transition hover:bg-rose-400/15 hover:text-white" title={collapsed ? 'Sair' : undefined}><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-400/15 group-hover:bg-rose-400/30"><LogOut className="h-3.5 w-3.5" /></span><span className={`whitespace-nowrap transition-all duration-300 ${collapsed ? 'max-w-0 overflow-hidden opacity-0' : 'max-w-[12rem] opacity-100'}`}>Sair da conta</span></button>}
    </div>
  );

  return (
    <>
      <div className="fixed left-0 right-0 top-0 z-50 flex h-16 items-center justify-between border-b border-white/10 bg-[#17104a]/95 px-4 shadow-lg backdrop-blur-xl md:hidden">
        <button type="button" onClick={() => setActiveTab('inicio')} className="flex items-center gap-2" aria-label="Ir para o início"><Logo size="sm" /><span className="font-display text-sm font-extrabold text-white">Biblioteca</span></button>
        <button type="button" onClick={() => setMobileOpen(true)} className="rounded-xl border border-white/15 bg-white/10 p-2.5 text-white transition hover:rotate-3 hover:bg-white/20" aria-label="Abrir menu"><Menu className="h-5 w-5" /></button>
      </div>

      <aside className={`fixed bottom-0 left-0 top-0 z-50 hidden flex-col overflow-hidden border-r shadow-[12px_0_40px_rgba(10,4,60,0.22)] transition-[width,transform] duration-500 ease-out md:flex ${sidebarBackground} ${collapsed ? 'w-20' : 'w-72'}`}>
        <div className={`flex h-24 shrink-0 items-center border-b border-white/10 px-4 ${collapsed ? 'justify-center' : 'justify-between'}`}>
          <button type="button" onClick={() => setActiveTab('inicio')} className={`flex items-center gap-3 overflow-hidden text-left ${collapsed ? 'justify-center' : ''}`} aria-label="Ir para o início">
            <span className="relative shrink-0"><Logo size="md" /><span className="absolute -right-1 -top-1 h-3 w-3 animate-ping rounded-full bg-pink-400/70" /><span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-pink-400" /></span>
            <span className={`whitespace-nowrap transition-all duration-300 ${collapsed ? 'max-w-0 opacity-0' : 'max-w-[10rem] opacity-100'}`}><strong className="block font-display text-base leading-tight text-white">Biblioteca Maria</strong><strong className="block font-display text-base leading-tight text-white">Quitéria</strong><small className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.18em] text-indigo-200/70">Colégio • TI</small></span>
          </button>
          {!collapsed && <button type="button" onClick={() => setCollapsed(true)} className="rounded-xl p-2 text-indigo-200 transition hover:bg-white/10 hover:text-white" aria-label="Recolher menu"><ChevronLeft className="h-4 w-4" /></button>}
        </div>

        <div className="mq-sidebar-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className={`px-4 pt-5 ${collapsed ? 'px-3' : ''}`}>
          <div className={`mb-4 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-indigo-200/60 ${collapsed ? 'justify-center' : ''}`}><PanelLeft className="h-3.5 w-3.5" /><span className={collapsed ? 'hidden' : ''}>Menu principal</span></div>
          <nav className="space-y-1.5" aria-label="Menu principal">{NAV_ITEMS.map(renderNavItem)}</nav>
        </div>

        <div className={`mt-4 px-4 ${collapsed ? 'px-3' : ''}`}>
          <div className={`my-2 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent ${collapsed ? 'mx-1' : ''}`} />
          <a href="https://meclivros.mec.gov.br/" target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-xs font-bold text-indigo-100/75 transition hover:bg-white/10 hover:text-white" title={collapsed ? 'Livros do MEC' : undefined}><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-300 to-blue-500 text-white shadow-lg group-hover:rotate-6"><ExternalLink className="h-3.5 w-3.5" /></span><span className={`whitespace-nowrap transition-all duration-300 ${collapsed ? 'max-w-0 overflow-hidden opacity-0' : 'max-w-[12rem] opacity-100'}`}>Livros do MEC</span></a>
          {onOpenOpeningVideo && <button type="button" onClick={onOpenOpeningVideo} className="group flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-xs font-bold text-indigo-100/75 transition hover:bg-white/10 hover:text-white" title={collapsed ? 'Vídeo de abertura' : undefined}><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-400 to-violet-600 text-white shadow-lg group-hover:rotate-6"><Film className="h-3.5 w-3.5" /></span><span className={`whitespace-nowrap transition-all duration-300 ${collapsed ? 'max-w-0 overflow-hidden opacity-0' : 'max-w-[12rem] opacity-100'}`}>Vídeo de abertura</span></button>}
        </div>

        <div className={`px-4 pb-5 pt-4 ${collapsed ? 'px-3' : ''}`}>{account}</div>
        </div>
        {collapsed && <button type="button" onClick={() => setCollapsed(false)} className="absolute -right-3 top-28 flex h-7 w-7 items-center justify-center rounded-full border border-indigo-300/30 bg-[#312b9a] text-white shadow-lg transition hover:scale-110" aria-label="Expandir menu"><ChevronRight className="h-4 w-4" /></button>}
      </aside>

      {mobileOpen && <div className="fixed inset-0 z-[70] md:hidden"><button type="button" className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={() => setMobileOpen(false)} aria-label="Fechar menu" /><aside className="relative flex h-full w-[min(86vw,21rem)] flex-col overflow-y-auto border-r border-white/10 bg-[#17104a] p-4 shadow-2xl animate-in slide-in-from-left duration-300"><div className="mb-5 flex items-center justify-between"><div className="flex items-center gap-2"><Logo size="sm" /><span className="font-display font-extrabold text-white">Menu</span></div><button type="button" onClick={() => setMobileOpen(false)} className="rounded-xl p-2 text-indigo-200 hover:bg-white/10 hover:text-white" aria-label="Fechar menu"><X className="h-5 w-5" /></button></div><nav className="space-y-1.5" aria-label="Menu móvel">{NAV_ITEMS.map(renderNavItem)}</nav><div className="mt-4"><a href="https://meclivros.mec.gov.br/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-bold text-indigo-100 hover:bg-white/10"><ExternalLink className="h-5 w-5 text-cyan-300" />Livros do MEC</a></div>{account}</aside></div>}
    </>
  );
};
