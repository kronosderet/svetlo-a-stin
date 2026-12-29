/**
 * Kterému točitému kameni patří volba zdrojů pod deskou (SeatPick.svelte): tomu, kterého se hráč dotkl
 * naposledy. Další úloha má kameny stejných jmen, a přesto začíná od prvního, proto si s kamenem pamatuje
 * i úlohu. Používá ji Gate.svelte a ../machine/Workshop.svelte, hlídá hitAreas.test.ts.
 */
export class SeatTurn {
  #last: { task: object; key: string } | null = $state.raw(null);

  /** Hráč se kamene dotkl, přešel na něj šipkou, nebo na něj ukazuje ukázka kroku. */
  pick(task: object, key: string): void {
    this.#last = { task, key };
  }

  /** Kámen vybraný v téhle úloze (null = ještě žádný). */
  in(task: object): string | null {
    return this.#last?.task === task ? this.#last.key : null;
  }
}
