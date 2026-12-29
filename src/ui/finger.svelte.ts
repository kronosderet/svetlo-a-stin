/**
 * Hraje se prstem? Dotykový displej to hlásí hned, notebook s dotykovou obrazovkou až prvním dotykem
 * (jeho hlavní ukazovátko je myš). Desky s točitými kameny podle toho zvětší plochy pro prst a nabídnou
 * volbu zdrojů pod deskou (ui/gate/hitAreas.ts). Posluchač je jeden na celou hru a neodhlašuje se.
 */
export const finger = $state({ on: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches });

if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', (e) => e.pointerType === 'touch' && (finger.on = true), { capture: true, passive: true });
}
