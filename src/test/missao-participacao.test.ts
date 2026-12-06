import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";

// Exercise the actual standalone game's entry function, not a duplicate rule.
const html = readFileSync("public/missao-jogo/index.html", "utf8");
const login = html.match(/async function doLogin\(\)[\s\S]*?(?=\nfunction startGame)/)?.[0];
if (!login) throw new Error("Game entry function not found");

async function enter(b: string[], p: string[]) {
  const startGame = vi.fn();
  const loadProg = vi.fn();
  const lfail = vi.fn();
  const context = {
    ac: vi.fn(), inp: { value: "ALU0001" }, sha: async () => "student-hash",
    DATA: { students: [{ h: "student-hash", n: "Aluno", b, p }] },
    ST: null, startGame, loadProg, lfail, tryLandscape: vi.fn(),
  };
  await runInNewContext(`${login}\ndoLogin()`, context);
  return { startGame, loadProg, lfail };
}

describe("Missão Quitério participation", () => {
  it("requires at least one returned book, blocking students with no returns", async () => {
    const blocked = await enter([], []);
    expect(blocked.startGame).not.toHaveBeenCalled();
    expect(blocked.loadProg).not.toHaveBeenCalled();
    expect(blocked.lfail).toHaveBeenCalledOnce();
    const allowed = await enter(["returned-book"], []);
    expect(allowed.startGame).toHaveBeenCalledOnce();
    expect(allowed.loadProg).toHaveBeenCalledOnce();
    expect(allowed.lfail).not.toHaveBeenCalled();
  });

  it("blocks outstanding loans even when a previous book was returned", async () => {
    for (const returned of [[], ["returned-book"]]) {
      const result = await enter(returned, ["outstanding-book"]);
      expect(result.startGame).not.toHaveBeenCalled();
      expect(result.loadProg).not.toHaveBeenCalled();
      expect(result.lfail).toHaveBeenCalledOnce();
    }
  });
});