/**
 * Průvodce Echo: fronta replik v bublině. Každá komnata (ui/screens/Level.svelte) má vlastní Echo;
 * repliky do něj posílají překladače událostí ui/screens/level/*Events.ts a kreslí je ui/EchoBubble.svelte.
 * Texty replik skládají moduly ve words/ a content/.
 */

/** Hlas bubliny: speak = Echo mluví, hint = nápověda (bublina má jiný vzhled a popisek). */
export type EchoTone = 'speak' | 'hint';

/** Fronta replik průvodce Echo. */
export class Echo {
  /** Repliky, které právě běží (hráč jimi listuje tlačítkem dál). */
  lines: string[] = $state([]);
  /** Která replika je v bublině. */
  index = $state(0);
  tone: EchoTone = $state('speak');
  /** Bublina je vidět (hráč ji může skrýt; nová replika ji zase otevře). */
  open = $state(true);
  /** Mění se s každou novou replikou (i když je text stejný). */
  serial = $state(0);
  /** Roste s každým say(): podle něj jde poznat, že Echo mezitím začalo mluvit o něčem jiném (add a next ho nemění). */
  topic = 0;
  /**
   * Echo promluvilo právě teď, v téže dávce událostí hry (třeba replika kroku a hned závěr úlohy).
   * Co přijde v téže chvíli, se za repliku jen přidá (follow), ať nezmizí dřív, než jde přečíst.
   */
  fresh = false;
  /** Replika se objevila v bublině (nová nebo další v pořadí): komnata ji pošle čtečce obrazovky. */
  onLine: ((line: string) => void) | null = null;

  /** Replika v bublině (null, dokud Echo nepromluvilo). */
  get current(): string | null {
    return this.lines[this.index] ?? null;
  }

  /** Za aktuální replikou čeká další. */
  get hasMore(): boolean {
    return this.index < this.lines.length - 1;
  }

  /** Nové téma: repliky nahradí ty dosavadní a bublina se otevře na první. */
  say(lines: string[], tone: EchoTone = 'speak'): void {
    if (lines.length === 0) return;
    this.lines = lines;
    this.index = 0;
    this.tone = tone;
    this.open = true;
    this.serial++;
    this.topic++;
    this.#spoke();
    this.onLine?.(lines[0]);
  }

  /** Přidá repliky za ty, které právě běží: hráč na ně přejde tlačítkem dál (nebo je hra posune sama). */
  add(lines: string[]): void {
    if (lines.length === 0) return;
    this.lines = [...this.lines, ...lines];
    this.open = true;
    this.#spoke();
  }

  /** Naváže na repliku z téže chvíle (ta zůstane a nové přijdou za ní), jinak repliky nahradí. */
  follow(lines: string[]): void {
    if (this.fresh) this.add(lines);
    else this.say(lines);
  }

  /**
   * Echo zmlkne a bublina zmizí: stará hláška už neplatí a nová nepřichází (úloha je splněná a komnata
   * závěrečnou repliku nemá). Co zaznělo v téže chvíli (replika posledního kroku), zůstane.
   */
  hush(): void {
    if (this.fresh || this.lines.length === 0) return;
    this.lines = [];
    this.index = 0;
    this.tone = 'speak';
    this.serial++;
    this.topic++;
  }

  /** Další replika ve frontě (tlačítko dál nebo klik na bublinu). */
  next(): void {
    if (!this.hasMore) return;
    this.index++;
    this.serial++;
    this.onLine?.(this.lines[this.index]);
  }

  /** Události hry jednoho tahu přicházejí najednou: „právě teď“ skončí s nejbližší mikroúlohou. */
  #spoke(): void {
    this.fresh = true;
    queueMicrotask(() => (this.fresh = false));
  }
}
