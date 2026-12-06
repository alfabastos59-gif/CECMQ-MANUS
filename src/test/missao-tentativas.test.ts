import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

const html = readFileSync('public/missao-jogo/index.html', 'utf8');
const rules = html.match(/var DAY=864e5;[\s\S]*?(?=function failBook)/)![0];
const fail = html.match(/function failBook\(\)[\s\S]*?(?=\nfunction finishQuiz)/)![0];

function ctx() {
  const c: any = {
    PROG: { done: {}, tries: {}, lock: {} }, lib: { quiz: { key: 'bX' }, cards: [] }, score: 0,
    cards: [] as string[], saveProg: () => {}, go: () => {}, backHub: () => {}, document: { getElementById: () => ({}) },
  };
  c.card = (title: string) => c.cards.push(title);
  return c;
}

describe('Regras de tentativas por livro', () => {
  it('permite 3 tentativas e bloqueia o livro por 24 horas após a terceira falha', () => {
    const c = ctx();
    runInNewContext(`${rules}${fail}\nfailBook();failBook();`, c);
    expect(c.PROG.tries.bX).toBe(2);
    expect(runInNewContext(`${rules}bkSt('bX')`, c)).toBe('ok');
    const before = Date.now();
    runInNewContext(`${rules}${fail}\nfailBook()`, c);
    expect(runInNewContext(`${rules}bkSt('bX')`, c)).toBe('lock');
    expect(c.PROG.lock.bX - before).toBeGreaterThanOrEqual(24 * 3600 * 1000);
  });

  it('libera o livro depois de 24 horas', () => {
    const c = ctx();
    c.PROG.lock.bX = Date.now() - 1;
    expect(runInNewContext(`${rules}bkSt('bX')`, c)).toBe('ok');
  });

  it('livro com todas as respostas certas fica encerrado', () => {
    const c = ctx();
    c.PROG.done.bX = 3;
    expect(runInNewContext(`${rules}bkSt('bX')`, c)).toBe('done');
  });
});
