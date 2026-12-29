/**
 * Soubory od třídy (classFiles.ts): stejně pojmenované soubory různých studentů zůstanou oba (KS-03, KS-04),
 * znovu nahraný soubor nahradí starší, přetažená složka se projde i s vnořenými (KS-05), nečitelný soubor
 * nezahodí ostatní a student beze jména má srozumitelné jméno v obou jazycích (KS-22).
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FILE_NAME, fileNameFor, serializeProgress } from '../progress/progressFile';
import { emptyProgress } from '../progress/merge';
import type { ProgressData } from '../progress/progress.svelte.ts';
import { addStudents, droppedFiles, labelsOf, nameFromFile, pickedFiles, readStudents, type ClassFile } from './classFiles';
import type { Student } from './classOverview';
import { EN } from '../../i18n/en';

const ROOMS = ['I-0', 'I-1', 'I-2', 'I-3', 'I-4'];
const seals = { solved: true, skill: true, pure: true };
const st = (entered: number, extra = 0) => ({ entered, solved: 1, extra, hints: 0, stepHints: 0, quizMistakes: 0 });

/** Postup, který dohrál prvních count komnat (extra: kroky navíc v první z nich). */
const played = (name: string, count: number, extra = 0): ProgressData => ({
  ...emptyProgress(),
  name,
  levels: Object.fromEntries(ROOMS.slice(0, count).map((id) => [id, { seals }])),
  stats: Object.fromEntries(ROOMS.slice(0, count).map((id, k) => [id, st(1, k ? 0 : extra)])),
});
let minute = 0;
/** Soubor, jak ho hra uloží. Každé uložení má jiný čas. */
const fileOf = (data: ProgressData, file = fileNameFor(data.name)): File => {
  const text = serializeProgress(data, new Date(Date.UTC(2026, 10, 24, 9, minute++)));
  return { name: file, text: async () => text } as File;
};
const broken = (name: string): File => ({ name, text: async () => Promise.reject(new DOMException('', 'NotFoundError')) }) as unknown as File;
const read = async (...files: (File | ClassFile)[]) => (await readStudents(files.map((f) => ('path' in f ? f : { file: f, path: f.name })), ROOMS, [])).students;
const names = (list: Student[]) => labelsOf(list).map((l) => l.name);

describe('dva soubory stejného jména', () => {
  it('dva studenti beze jména vybraní naráz zůstanou oba a každý má vlastní popisek', async () => {
    const { students } = addStudents([], await read(fileOf(played('', 1)), fileOf(played('', 3))));
    expect(students.map((s) => s.file)).toEqual([FILE_NAME, FILE_NAME]);
    expect(names(students)).toEqual(['Beze jména (1)', 'Beze jména (2)']);
    // Pod jménem je soubor a čas uložení, podle kterých je učitel rozliší.
    const notes = labelsOf(students).map((l) => l.note);
    expect(notes[0]).toContain(FILE_NAME);
    expect(new Set(notes).size).toBe(2);
  });

  it('stejně pojmenovaný soubor jiného studenta nikoho nenahradí (Alfa a Beta)', async () => {
    const first = addStudents([], await read(fileOf(played('Alfa', 1), FILE_NAME)));
    const both = addStudents(first.students, await read(fileOf(played('Beta', 3), FILE_NAME)));
    expect(names(both.students)).toEqual(['Alfa', 'Beta']);
    expect(both.replaced).toEqual([]);
  });

  it('beze jména a jindy: nikdo nezmizí, ani když druhý dohrál víc', async () => {
    const first = addStudents([], await read(fileOf(played('', 1))));
    expect(addStudents(first.students, await read(fileOf(played('', 4)))).students).toHaveLength(2);
  });

  it('dvě Jany s různým postupem: v přehledu jsou obě a učitel se to dozví', async () => {
    const first = addStudents([], await read(fileOf(played('Jana', 2, 5))));
    const both = addStudents(first.students, await read(fileOf(played('Jana', 3, 0))));
    expect(names(both.students)).toEqual(['Jana (1)', 'Jana (2)']);
    expect(both.twins).toEqual(['Jana']);
    // Dvě Jany v jednom přetažení jsou dvě, i kdyby jedna měla navíc všechno, co druhá.
    const together = addStudents([], await read({ file: fileOf(played('Jana', 1)), path: 'A/Jana.json' }, { file: fileOf(played('Jana', 3)), path: 'B/Jana.json' }));
    expect(together.students).toHaveLength(2);
  });
});

describe('tentýž student znovu', () => {
  it('novější soubor nahradí starší, i když ho prohlížeč stáhl s číslem v závorce', async () => {
    const first = addStudents([], await read(fileOf(played('Jana', 2)), fileOf(played('Petr', 1))));
    const next = addStudents(first.students, await read(fileOf(played('Jana', 4), 'Svetlo-a-Stin-postup-Jana (1).json')));
    expect(names(next.students)).toEqual(['Jana', 'Petr']);
    expect(Object.keys(next.students[0].data.levels)).toHaveLength(4);
    expect(next.replaced).toEqual(['Jana']);
  });

  it('starší soubor novější nepřepíše', async () => {
    const old = await read(fileOf(played('Jana', 2)));
    const first = addStudents([], await read(fileOf(played('Jana', 4))));
    const next = addStudents(first.students, old);
    expect(Object.keys(next.students[0].data.levels)).toHaveLength(4);
    expect(next).toMatchObject({ kept: ['Jana'], replaced: [], twins: [] });
    expect(next.students).toHaveLength(1);
  });

  it('tentýž soubor podruhé nic nepřidá, ani beze jména a ani v jednom přetažení', async () => {
    const same = fileOf(played('', 2));
    const first = addStudents([], await read(same, same));
    expect(first.students).toHaveLength(1);
    expect(addStudents(first.students, await read(same)).students).toHaveLength(1);
  });

  it('celá složka přetažená znovu: soubory na stejném místě nahradí své starší podoby i beze jména', async () => {
    const at = (path: string, data: ProgressData) => ({ file: fileOf(data, path.split('/').at(-1)), path });
    const first = addStudents([], await read(at(`4A/karel/${FILE_NAME}`, played('', 1)), at(`4A/petra/${FILE_NAME}`, played('', 2))));
    // Petra si mezitím vyplnila jméno, ukládá ale dál do téhož souboru.
    const next = addStudents(first.students, await read(at(`4A/karel/${FILE_NAME}`, played('', 3)), at(`4A/petra/${FILE_NAME}`, played('Petra', 3))));
    expect(names(next.students)).toEqual(['Petra', 'Beze jména']);
    expect(next.replaced).toHaveLength(2);
  });
});

describe('čtení souborů', () => {
  it('nečitelný a cizí soubor se vypíše, ostatní se načtou', async () => {
    const other = { name: 'poznamky.json', text: async () => '{"a":1}' } as File;
    const r = await readStudents(pickedFiles([broken('Eva.json'), fileOf(played('Jana', 1)), other]).files, ROOMS, []);
    expect(r.students.map((s) => s.name)).toEqual(['Jana']);
    expect(r.problems).toEqual(['Eva.json: Nejde otevřít.', expect.stringContaining('poznamky.json: ')]);
  });

  /** Náhrada za FileSystemEntry: složka vydává obsah po částech jako prohlížeč. */
  const entry = (path: string, inside?: unknown[] | File | 'nejde'): unknown => ({
    name: path.split('/').at(-1),
    fullPath: `/${path}`,
    isDirectory: Array.isArray(inside),
    createReader: () => {
      const rest = [...(inside as unknown[])];
      return { readEntries: (done: (e: unknown[]) => void) => done(rest.splice(0, 2)) };
    },
    file: (done: (f: File) => void, fail: (e: Error) => void) => (inside === 'nejde' ? fail(new Error('NotFoundError')) : done(inside as File)),
  });
  const drop = (entries: unknown[]) => {
    let open = true;
    const items = entries.map((e) => ({ kind: 'file', webkitGetAsEntry: () => (open ? e : null), getAsFile: () => (open ? { name: (e as { name: string }).name } : null) }));
    const found = droppedFiles({ items, files: [] } as unknown as DataTransfer);
    // Prohlížeč položky zahodí, jakmile obsluha události skončí.
    open = false;
    return found;
  };

  it('složka se projde celá i s vnořenými a co nejde otevřít, nezastaví zbytek', async () => {
    const json = (name: string) => fileOf(played(name, 1));
    const found = await drop([
      entry('4A', [
        entry('4A/a.json', json('A')),
        entry('4A/b.json', json('B')),
        entry('4A/c.JSON', json('C')),
        entry('4A/d.json', 'nejde'),
        entry('4A/desktop.ini', json('x')),
        entry('4A/zadani.docx', json('x')),
        entry('4A/doma', [entry('4A/doma/e.json', json('E'))]),
      ]),
      entry('f.json', json('F')),
    ]);
    expect(found.files.map((f) => f.path)).toEqual(['4A/a.json', '4A/b.json', '4A/c.JSON', '4A/doma/e.json', 'f.json']);
    expect(found.problems).toEqual(['4A/d.json: Nejde otevřít.', 'Přeskočeno, není to soubor .json: zadani.docx.']);
  });

  it('složka bez souborů s postupem řekne proč a dlouhý seznam zkrátí', async () => {
    const found = await drop([entry('4A', ['a.pdf', 'b.pdf', 'c.pdf', 'd.pdf', 'e.pdf'].map((n) => entry(`4A/${n}`, fileOf(played('', 1)))))]);
    expect(found).toEqual({
      files: [],
      problems: ['Přeskočeno, není to soubor .json: a.pdf, b.pdf, c.pdf a další (2).', 'V přetažené složce není žádný soubor s postupem.'],
    });
  });

  it('prohlížeč, který složky neumí, dodá aspoň soubory', async () => {
    const file = fileOf(played('Jana', 1));
    expect((await droppedFiles({ files: [file] } as unknown as DataTransfer)).files).toEqual([{ file, path: file.name }]);
  });
});

describe('jméno z názvu souboru', () => {
  it('odstraní začátek názvu z obou jazyků a číslo kopie', () => {
    const cases: [string, string][] = [
      ['Svetlo-a-Stin-postup.json', ''],
      ['Svetlo-a-Stin-postup (3).json', ''],
      ['Svetlo-a-Stin-postup - kopie.json', ''],
      ['Light-and-Shadow-progress.json', ''],
      ['Light-and-Shadow-progress(1).json', ''],
      ['Light-and-Shadow-progress-Eva-Nova (2).json', 'Eva-Nova'],
      ['Svetlo-a-Stin-postup-Petr.JSON', 'Petr'],
      ['Karel 4A.json', 'Karel 4A'],
    ];
    for (const [file, name] of cases) expect(nameFromFile(file), file).toBe(name);
    // Názvy, které hra souborům opravdu dává.
    expect(nameFromFile(FILE_NAME)).toBe('');
    expect(nameFromFile(`${EN['Svetlo-a-Stin-postup']}.json`)).toBe('');
  });

  afterEach(() => {
    delete (globalThis as { __LANG__?: string }).__LANG__;
    vi.resetModules();
  });
  it('anglicky je student beze jména No name', async () => {
    (globalThis as { __LANG__?: string }).__LANG__ = 'en';
    vi.resetModules();
    const en = await import('./classFiles');
    const list = en.addStudents([], (await en.readStudents(pickedFiles([fileOf(played('', 1), 'Svetlo-a-Stin-postup.json')]).files, ROOMS, [])).students).students;
    expect(en.labelsOf(list)).toEqual([{ name: 'No name', note: expect.stringContaining('24 Nov 2026') }]);
  });
});
