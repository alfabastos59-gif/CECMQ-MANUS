import { fireEvent, render, screen, waitFor, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CadastroLivroDialog } from '@/app/components/CadastroLivroDialog';

const mocks = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('sonner', () => ({ toast: mocks }));
vi.mock('@/app/services/cloudClient', () => ({ supabase: { storage: { from: vi.fn() } } }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

function openForm(onRegisterBook: () => Promise<void>) {
  render(<CadastroLivroDialog isOpen onClose={vi.fn()} onRegisterBook={onRegisterBook} />);
  fireEvent.change(screen.getByLabelText('Senha de acesso'), { target: { value: 'aluno123' } });
  fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
  fireEvent.change(screen.getByLabelText('Título *'), { target: { value: 'Livro de teste' } });
  fireEvent.change(screen.getByLabelText('Autor *'), { target: { value: 'Autor de teste' } });
  fireEvent.click(screen.getByRole('button', { name: 'Cadastrar livro' }));
}

describe('Cadastro de livro na nuvem', () => {
  it('aguarda o salvamento antes de confirmar o cadastro', async () => {
    let finish: (() => void) | undefined;
    const save = vi.fn(() => new Promise<void>((resolve) => { finish = resolve; }));
    openForm(save);
    expect(save).toHaveBeenCalledOnce();
    expect(mocks.success).not.toHaveBeenCalled();
    finish?.();
    await waitFor(() => expect(mocks.success).toHaveBeenCalledOnce());
  });

  it('não confirma cadastro quando a nuvem rejeita o livro', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    openForm(vi.fn().mockRejectedValue(new Error('Falha de conexão')));
    await waitFor(() => expect(mocks.error).toHaveBeenCalledOnce());
    expect(mocks.success).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Título *')).toHaveValue('Livro de teste');
    consoleSpy.mockRestore();
  });
});