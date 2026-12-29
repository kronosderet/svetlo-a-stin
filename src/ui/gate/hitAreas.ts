/**
 * Plocha točitých kamenů pro prst a myš (nález KS-10). Kolečko na desce je malé a s deskou se dál
 * zmenšuje, proto má každé neviditelnou plochu počítanou v pixelech obrazovky. Plochy sousedů se nikdy
 * nepřekrývají: kde pro plnou velikost není místo, dělí se půl na půl a deska pod sebou navíc nabídne
 * volbu zdrojů velkými tlačítky (SeatPick.svelte). Čistá funkce; používají ji Board.svelte
 * a ../machine/MachineBoard.svelte, hlídá ji hitAreas.test.ts.
 */

/** Nejmenší plocha pro prst (CONTRIBUTING, Přístupnost) v pixelech obrazovky. */
const FINGER_MIN = 44;
/** Žádaná plocha pro prst: o něco víc, ať se zaokrouhlením na celé pixely neklesne pod 44. */
export const FINGER_PX = 46;
/**
 * Kolik pixelů musí od středu kamene zbýt k hranici plochy. Mezi dvěma kameny blízko u sebe má každý plochu
 * dost velkou, ale posunutou od souseda: prst, který míří na střed, by se o pár pixelů vedle spletl.
 */
const FINGER_EDGE = 16;
/** Plocha pro myš: aspoň 24 px (WCAG 2.5.8), s malou rezervou. */
export const MOUSE_PX = 28;

/** Střed točitého kamene v jednotkách desky. */
export type Spot = { key: string; x: number; y: number };
/** Obdélník v jednotkách desky. */
export type Area = { x0: number; y0: number; x1: number; y1: number };

/** Úsek délky want, který leží v mezích −lo až hi a drží se co nejblíž středu kamene. */
function fit(lo: number, hi: number, want: number): [number, number] {
  const from = -Math.min(lo, Math.max(want / 2, want - hi));
  return [from, Math.min(hi, from + want)];
}

/**
 * Plocha každého točitého kamene vzhledem k jeho středu, v jednotkách desky.
 * blocks: ovládané prvky, které plocha nesmí zakrýt (krystaly vstupů, prázdné kameny);
 * want: žádaná velikost v pixelech obrazovky, k: měřítko desky.
 */
export function hitAreas(spots: readonly Spot[], blocks: readonly Area[], want: number, k: number): Record<string, Area> {
  const size = want / k;
  const out: Record<string, Area> = {};
  for (const s of spots) {
    // Kam nejdál smí plocha sahat na každou stranu. Zkrácenou stranu dožene ta druhá, je-li na ní místo.
    const room = { left: size, right: size, up: size, down: size };
    const limit = (dx: number, dy: number, share: number) => {
      if (Math.abs(dy) >= Math.abs(dx)) {
        if (dy > 0) room.down = Math.min(room.down, dy * share);
        else room.up = Math.min(room.up, -dy * share);
      } else if (dx > 0) room.right = Math.min(room.right, dx * share);
      else room.left = Math.min(room.left, -dx * share);
    };
    // Soused: hranice leží v půli cesty na ose, kde jsou kameny od sebe dál, takže oba berou stejně.
    for (const o of spots) if (o !== s && Math.abs(o.x - s.x) < 2 * size && Math.abs(o.y - s.y) < 2 * size) limit(o.x - s.x, o.y - s.y, 0.5);
    for (const b of blocks) {
      const dx = b.x0 > s.x ? b.x0 - s.x : b.x1 < s.x ? b.x1 - s.x : 0;
      const dy = b.y0 > s.y ? b.y0 - s.y : b.y1 < s.y ? b.y1 - s.y : 0;
      if ((dx || dy) && Math.abs(dx) < size && Math.abs(dy) < size) limit(dx, dy, 1);
    }
    const [x0, x1] = fit(room.left, room.right, size);
    const [y0, y1] = fit(room.up, room.down, size);
    out[s.key] = { x0, y0, x1, y1 };
  }
  return out;
}

/** Netrefí prst některý kámen spolehlivě? (Plocha menší než 44 px, nebo soused hned vedle středu.) */
export const cramped = (areas: Record<string, Area>, k: number): boolean =>
  Object.values(areas).some((a) => Math.min(a.x1 - a.x0, a.y1 - a.y0) * k < FINGER_MIN || Math.min(-a.x0, a.x1, -a.y0, a.y1) * k < FINGER_EDGE);

/** Styl neviditelné plochy (prvek uvnitř točitého kamene, kotví se k jeho středu). */
export const areaStyle = (a: Area | undefined): string =>
  a ? `left:calc(50% + ${a.x0.toFixed(1)}px);top:calc(50% + ${a.y0.toFixed(1)}px);width:${(a.x1 - a.x0).toFixed(1)}px;height:${(a.y1 - a.y0).toFixed(1)}px` : '';
