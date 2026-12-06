import React from 'react';
import {
  BarChart3,
  BookOpen,
  ChevronRight,
  ExternalLink,
  Feather,
  Heart,
  History,
  Home,
  Info,
  Lightbulb,
  Library,
  LogOut,
  Shield,
  Sparkles,
  Trophy,
  UserRound,
  X,
} from 'lucide-react';
import type { Student } from '../../types';

export type LibraryPage =
  | 'inicio'
  | 'catalogo'
  | 'baixe-livros'
  | 'meu_historico'
  | 'favoritos'
  | 'perfil'
  | 'admin-dashboard'
  | string;

interface LibrarySidebarProps {
  activePage: LibraryPage;
  onNavigate: (page: LibraryPage) => void;
  onLogout?: () => void;
  student?: Student | null;
  userName?: string;
  userRole?: 'student' | 'admin' | 'librarian' | string;
  isOpen?: boolean;
  onClose?: () => void;
  className?: string;
}

interface NavigationItem {
  id: LibraryPage;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  href?: string;
}

const studentNavigation: NavigationItem[] = [
  { id: 'inicio', label: 'Início', icon: Home },
  { id: 'catalogo', label: 'Explorar catálogo', icon: SearchIcon },
  { id: 'autores', label: 'Autores', icon: Feather, href: '/autores' },
  { id: 'missao_quiterio', label: 'Missão Quitério', icon: Shield },
  { id: 'ranking', label: 'Ranking', icon: Trophy },
  { id: 'sugestoes', label: 'Sugestões', icon: Lightbulb },
  { id: 'meu_historico', label: 'Meu histórico', icon: History },
  { id: 'favoritos', label: 'Favoritos', icon: Heart },
  { id: 'baixe-livros', label: 'Acervo digital', icon: BookOpen },
  { id: 'sobre', label: 'Sobre', icon: Info },
  { id: 'mec', label: 'Livros do MEC', icon: Library, href: 'https://meclivros.mec.gov.br/' },
];

const adminNavigation: NavigationItem[] = [
  { id: 'admin-dashboard', label: 'Painel administrativo', icon: BarChart3 },
  { id: 'catalogo', label: 'Catálogo de livros', icon: Library },
  { id: 'autores', label: 'Autores', icon: Feather, href: '/autores' },
  { id: 'ranking', label: 'Ranking', icon: Trophy },
  { id: 'sugestoes', label: 'Sugestões', icon: Lightbulb },
  { id: 'baixe-livros', label: 'Acervo digital', icon: BookOpen },
  { id: 'sobre', label: 'Sobre', icon: Info },
  { id: 'mec', label: 'Livros do MEC', icon: Library, href: 'https://meclivros.mec.gov.br/' },
];

// Ícone separado para manter a lista de navegação declarativa.
function SearchIcon({ className, strokeWidth = 2 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={strokeWidth}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-4.35-4.35m1.35-5.4a6.75 6.75 0 1 1-13.5 0 6.75 6.75 0 0 1 13.5 0Z" />
    </svg>
  );
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'U';
}

function getRoleLabel(role?: string) {
  if (role === 'admin') return 'Administrador';
  if (role === 'librarian') return 'Bibliotecário';
  return 'Aluno';
}

export function LibrarySidebar({
  activePage,
  onNavigate,
  onLogout,
  student,
  userName,
  userRole = 'student',
  isOpen = true,
  onClose,
  className = '',
}: LibrarySidebarProps) {
  const isAdmin = userRole === 'admin' || userRole === 'librarian';
  const displayName = student?.name || userName || 'Visitante';
  const initials = getInitials(displayName);
  const navigation = isAdmin ? adminNavigation : studentNavigation;
  const preferences = student?.bookTypes || [];

  const handleNavigate = (page: LibraryPage) => {
    onNavigate(page);
    onClose?.();
  };

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-[2px] transition-opacity lg:hidden ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <aside
        aria-label="Navegação principal"
        className={`fixed inset-y-0 left-0 z-40 flex w-[286px] flex-col border-r border-rose-100 bg-white px-5 py-6 shadow-2xl shadow-rose-950/10 transition-transform duration-300 ease-out lg:translate-x-0 lg:shadow-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } ${className}`}
      >
        <div className="mb-8 flex items-center justify-between px-2">
          <button
            type="button"
            onClick={() => handleNavigate('inicio')}
            className="flex items-center gap-3 rounded-xl text-left outline-none ring-library-wine/20 transition focus-visible:ring-4"
            aria-label="Ir para o início"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-library-wine text-xl font-black text-white shadow-lg shadow-rose-900/20">
              M
            </span>
            <span>
              <strong className="block text-[17px] leading-tight text-library-wine">Maria Quitéria</strong>
              <span className="block text-[11px] text-library-muted">Biblioteca virtual</span>
            </span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-library-muted transition hover:bg-library-pink hover:text-library-wine lg:hidden"
            aria-label="Fechar menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-library-muted">
          {isAdmin ? 'Administração' : 'Biblioteca'}
        </div>

        <nav className="space-y-1.5" aria-label="Seções">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            const itemClassName = `group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm outline-none transition focus-visible:ring-4 focus-visible:ring-library-wine/20 ${
              isActive
                ? 'bg-library-wine font-semibold text-white shadow-md shadow-rose-900/15'
                : 'font-medium text-library-muted hover:bg-library-pink hover:text-library-wine'
            }`;
            const itemContent = (
              <>
                <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={isActive ? 2.4 : 2} />
                <span className="flex-1 truncate">{item.label}</span>
                {item.href && <ExternalLink className="h-3.5 w-3.5 opacity-60" />}
                {!item.href && <ChevronRight className={`h-4 w-4 transition-transform ${isActive ? 'opacity-100' : 'opacity-0 group-hover:translate-x-0.5 group-hover:opacity-60'}`} />}
              </>
            );

            return (
              item.href ? (
                <a
                  key={item.id}
                  href={item.href}
                  target={item.href.startsWith('http') ? '_blank' : undefined}
                  rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  onClick={onClose}
                  className={itemClassName}
                >
                  {itemContent}
                </a>
              ) : (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={itemClassName}
                >
                  {itemContent}
                </button>
              )
            );
          })}
        </nav>

        {!isAdmin && (
          <div className="mt-7 rounded-2xl bg-library-pink p-4">
            <div className="flex items-center gap-2 text-library-wine">
              <Sparkles className="h-4 w-4" />
              <span className="text-xs font-bold">Sugestões para você</span>
            </div>
            <p className="mt-2 text-[11px] leading-5 text-library-muted">
              {preferences.length > 0
                ? `Recomendações de ${preferences.slice(0, 2).join(' e ')}.`
                : 'Escolha seus tipos de livros para receber recomendações.'}
            </p>
            <button
              type="button"
              onClick={() => handleNavigate('perfil')}
              className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-library-wine hover:underline"
            >
              Ajustar preferências <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="mt-auto border-t border-rose-100 pt-5">
          <button
            type="button"
            onClick={() => handleNavigate('perfil')}
            className="group flex w-full items-center gap-3 rounded-2xl p-2 text-left transition hover:bg-slate-50"
          >
            {student?.avatar ? (
              <img src={student.avatar} alt={displayName} className="h-10 w-10 rounded-full border-2 border-rose-100 object-cover" />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-library-wine text-xs font-bold text-white">
                {initials}
              </span>
            )}
            <span className="min-w-0 flex-1">
              <strong className="block truncate text-sm text-library-ink">{displayName}</strong>
              <span className="block truncate text-xs text-library-muted">
                {student?.class ? `${student.class} · ` : ''}{getRoleLabel(userRole)}
              </span>
            </span>
            <UserRound className="h-4 w-4 text-library-muted transition group-hover:text-library-wine" />
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="mt-3 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-library-muted outline-none transition hover:bg-rose-50 hover:text-red-600 focus-visible:ring-4 focus-visible:ring-red-500/10"
          >
            <LogOut className="h-[18px] w-[18px]" />
            <span>Sair da conta</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default LibrarySidebar;
