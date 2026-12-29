/**
 * Které texty hry patří do slovníku: projde zdrojový soubor (.ts i .svelte) a vrátí klíče pro
 * src/i18n/en/ a české texty, které v kódu nikdo neobalil do tr(). Používá ho test slovníku
 * (dictionary.test.ts) a výpis chybějících překladů (scripts/i18n.mjs), hra sama ne.
 */
import { parse } from 'svelte/compiler';
import { CZECH, isText } from './texts.ts';

/** Uzel syntaktického stromu (ESTree a šablona Svelte). */
export interface Node {
  type: string;
  start: number;
  end: number;
  [key: string]: unknown;
}

export interface Scan {
  /** Klíče slovníku v pořadí, v jakém v souboru stojí. */
  keys: string[];
  /** Neobalené české texty (v kódu mimo data obsahu). */
  loose: string[];
}

/** Data obsahu: obyčejné věty se neobalují, přeloží je localize(). */
export const isData = (file: string): boolean => /content\/(act\d|kodex|quizzes|generators\d|machines|teacher)\.ts$/.test(file);

/** Strom souboru. Samotný .ts se zabalí do <script>, takže stačí jeden parser. */
export function treeOf(file: string, source: string): { tree: Node; offset: number } {
  const open = '<script lang="ts">';
  const svelte = file.endsWith('.svelte');
  const tree = parse(svelte ? source : `${open}${source}</script>`, { modern: true }) as unknown as Node;
  return { tree, offset: svelte ? 0 : open.length };
}

/** Projde strom; visit vrátí false, když se do uzlu dál nemá. */
export function visitTree(node: unknown, visit: (n: Node, parents: Node[]) => boolean | void, parents: Node[] = []): void {
  if (Array.isArray(node)) {
    for (const n of node) visitTree(n, visit, parents);
    return;
  }
  if (!node || typeof node !== 'object') return;
  const n = node as Node;
  if (typeof n.type === 'string' && visit(n, parents) === false) return;
  const next = typeof n.type === 'string' ? [...parents, n] : parents;
  for (const [key, child] of Object.entries(n)) {
    if (key === 'parent' || key === 'loc' || key === 'metadata' || key === 'leadingComments' || key === 'trailingComments' || key === 'comments') continue;
    if (child && typeof child === 'object') visitTree(child, visit, next);
  }
}

const cooked = (quasi: Node): string[] => (quasi.quasis as { value: { cooked: string } }[]).map((q) => q.value.cooked);
const keyOf = (parts: string[]): string => parts.reduce((out, part, k) => `${out}{${k - 1}}${part}`);
const calls = (n: Node, name: string): boolean => n.type === 'CallExpression' && (n.callee as Node).type === 'Identifier' && (n.callee as Node).name === name;

/** Řetězec, který není text: cesta importu, klíč objektu, typ. */
export function isCode(n: Node, parents: Node[]): boolean {
  const up = parents[parents.length - 1];
  if (!up) return false;
  if (/^(Import|Export)|^TS/.test(up.type)) return up.type !== 'TSAsExpression' && up.type !== 'TSSatisfiesExpression' && up.type !== 'TSNonNullExpression';
  return up.type === 'Property' && up.key === n && !up.computed;
}

export function scan(file: string, source: string): Scan {
  const keys: string[] = [];
  const loose: string[] = [];
  const data = isData(file);
  const { tree } = treeOf(file, source);
  /** Uzly, které už klíč mají (obsah tr() a plural()). */
  const taken = new Set<unknown>();
  visitTree(tree, (n, parents) => {
    if (n.type === 'Comment' || n.type === 'StyleSheet') return false;
    if (n.type === 'TaggedTemplateExpression' && (n.tag as Node).name === 'tr') {
      keys.push(keyOf(cooked(n.quasi as Node)));
      taken.add(n.quasi);
      return;
    }
    if (calls(n, 'tr') || calls(n, 'plural')) {
      // plural() si tvary přeloží sám: angličtina potřebuje první (jeden) a třetí (víc).
      const args = n.arguments as Node[];
      for (const [k, a] of args.entries()) {
        if (a.type !== 'Literal' || typeof a.value !== 'string') continue;
        taken.add(a);
        if (calls(n, 'tr') || k !== 2) keys.push(a.value);
      }
      return;
    }
    if (taken.has(n)) return;
    if (n.type === 'Literal' && typeof n.value === 'string' && !isCode(n, parents)) {
      const text = n.value;
      const field = [...parents].reverse().find((p) => p.type === 'Property');
      const name = data && field ? String((field.key as Node).name) : '';
      if (!isText(text, name)) return;
      (data ? keys : CZECH.test(text) ? loose : []).push(text);
    } else if (n.type === 'TemplateLiteral' && CZECH.test(cooked(n).join(''))) {
      loose.push(keyOf(cooked(n)));
    } else if (n.type === 'Text' && /\p{L}{2}/u.test(String(n.data)) && CZECH.test(String(n.data))) {
      loose.push(String(n.data).trim());
    }
  });
  return { keys, loose };
}

/** České texty, které překlad nemají mít: koncovky v českém skloňování (text.ts) a popisky pro test desky (layout.ts). */
export const CZECH_ONLY: ReadonlySet<string> = new Set(['í', 'ím', 'ým', 'ém', 'písmeno {0}']);

/** Soubory, ve kterých se texty hledají: celá hra bez testů, slovníku a pravidel českých textů. */
export const scanned = (file: string): boolean =>
  /\.(ts|svelte)$/.test(file) && !/\.test\.ts$|\.d\.ts$|\/tests\/|\/i18n\/|content\/textRules\.ts$/.test(file);
