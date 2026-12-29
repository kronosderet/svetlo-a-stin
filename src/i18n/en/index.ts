/**
 * Anglický slovník celé hry: česká věta → anglická. Soubory jsou podle místa, odkud text je. Slova, která
 * sdílí kód s obsahem („svítí“, „krystal“), jsou ve words.ts. Pravidla a slovníček: docs/PREKLAD.md.
 */
import { WORDS } from './words.ts';
import { UI } from './ui.ts';
import { ACT1 } from './act1.ts';
import { ACT2 } from './act2.ts';
import { ACT3 } from './act3.ts';
import { ACT4 } from './act4.ts';
import { ACT5 } from './act5.ts';
import { ACT6 } from './act6.ts';
import { KODEX } from './kodex.ts';
import { QUIZZES } from './quizzes.ts';
import { TEACHER } from './teacher.ts';

export const EN: Record<string, string> = { ...WORDS, ...UI, ...ACT1, ...ACT2, ...ACT3, ...ACT4, ...ACT5, ...ACT6, ...KODEX, ...QUIZZES, ...TEACHER };
