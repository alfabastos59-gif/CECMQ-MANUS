import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

const html = readFileSync('public/missao-jogo/index.html', 'utf8');
const rule = html.match(/function introFormat\([^\n]+/);
if (!rule) throw new Error('Regra de formato da abertura ausente');
const choose = (width: number, height: number, touch: boolean) =>
  runInNewContext(`${rule[0]};introFormat(${width},${height},${touch})`);

describe('Vídeo de abertura por dispositivo', () => {
  it('seleciona o vídeo 9:16 no celular em pé ou deitado', () => {
    expect(choose(390, 764, true)).toBe('mobile');
    expect(choose(844, 310, true)).toBe('mobile');
  });
  it('seleciona o vídeo 16:9 no tablet e computador', () => {
    expect(choose(820, 1100, true)).toBe('desktop');
    expect(choose(1180, 740, true)).toBe('desktop');
    expect(choose(1280, 1720, false)).toBe('desktop');
  });
});