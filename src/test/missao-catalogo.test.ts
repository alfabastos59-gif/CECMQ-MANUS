import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

const html = readFileSync('public/missao-jogo/index.html', 'utf8');
const rules = html.match(/var DAY=864e5;[\s\S]*?(?=function failBook)/)?.[0] ?? '';
const hub = rules + html.match(/function mkHub\(\)[\s\S]*?(?=\nfunction enterHub)/)?.[0];
const quizzes = html.match(/function genQs\(id,n\)[\s\S]*?(?=\nasync function sha)/)?.[0];
if (!hub || !quizzes) throw new Error('Game functions not found');

function context(books: string[]) {
  return {
    ST: { name: 'Ruan', books, pend: ['missing'] },
    PROG: { bonus: 0, done: {} as Record<string, number> },
    BK: { first: { t: 'First', a: 'Author' }, last: { t: 'Last', a: 'Author' } },
    lib: { cards: [] as { book?: string; mix?: number }[], hubKeys: [] },
    HC: [], CATS: [{ n: 'Tema', i: '📚', c: '' }],
    DATA: { books: [], authors: [] }, AU: {},
    shuf: (a: unknown[]) => a, pk: () => [], nrm: () => '', say: () => {},
  };
}

describe('Game catalog resilience', () => {
  it('skips missing books before the five-book limit and preserves all six history IDs', () => {
    const ids = ['first', 'missing1', 'missing2', 'missing3', 'missing4', 'last'];
    const ctx = context([...ids]);
    runInNewContext(`${hub}\nmkHub()`, ctx);
    expect(ctx.lib.cards.filter(c => c.book).map(c => c.book)).toEqual(['first', 'last']);
    expect(ctx.lib.cards.some(c => c.mix)).toBe(true);
    expect(ctx.ST.books).toEqual(ids);
    expect(runInNewContext(`${quizzes}\nmixQs()`, ctx)).toEqual([]);
  });

  it('opens category challenges when every history book is missing', () => {
    const ctx = context(['missing']);
    expect(() => runInNewContext(`${hub}\n${quizzes}\nmkHub();hubSay()`, ctx)).not.toThrow();
    expect(ctx.lib.cards).toHaveLength(1);
    expect(runInNewContext(`${quizzes}\ngenQs('missing',4)`, ctx)).toEqual([]);
    expect(ctx.ST.books).toEqual(['missing']);
  });
});