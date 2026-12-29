/**
 * Prohlížeč pro průchod hrou (scripts/pruchod.mjs): najde nainstalovaný Edge nebo Chrome, spustí ho bez okna
 * s dočasným profilem a ovládá ho přes DevTools protokol a WebSocket vestavěný v Node. Hraje se skutečnými
 * kliknutími, dotyky a klávesami (Input.dispatch…), stránka je od opravdových nerozezná.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import { install } from './inPage.mjs';

/** Proměnná prostředí s cestou k prohlížeči, když není na obvyklém místě. */
const PATH_VARIABLE = 'BROWSER_PATH';
/** Jak dlouho čekat na odpověď prohlížeče a na jeho spuštění (ms). */
const REPLY_MS = 20_000;
const START_MS = 30_000;

export const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

/** Obvyklá místa Edge a Chrome v tomhle systému. */
function usualPlaces() {
  if (process.platform === 'win32') {
    const roots = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean);
    return ['Microsoft/Edge/Application/msedge.exe', 'Google/Chrome/Application/chrome.exe'].flatMap((file) => roots.map((root) => join(root, file)));
  }
  if (process.platform === 'darwin') {
    return ['Microsoft Edge', 'Google Chrome', 'Chromium'].map((name) => `/Applications/${name}.app/Contents/MacOS/${name}`);
  }
  const names = ['microsoft-edge', 'microsoft-edge-stable', 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'];
  const folders = (process.env.PATH ?? '').split(delimiter).filter(Boolean);
  return names.flatMap((name) => folders.map((folder) => join(folder, name)));
}

/** Cesta k prohlížeči: z proměnné prostředí, jinak první nalezený. */
function findBrowser() {
  const asked = process.env[PATH_VARIABLE];
  if (asked) {
    if (existsSync(asked)) return asked;
    throw new Error(`Prohlížeč z proměnné ${PATH_VARIABLE} neexistuje: ${asked}`);
  }
  const found = usualPlaces().find((file) => existsSync(file));
  if (found) return found;
  throw new Error(`Nenašel se Microsoft Edge ani Google Chrome. Nainstaluj jeden z nich, nebo dej cestu k prohlížeči do proměnné ${PATH_VARIABLE}.`);
}

/** Spuštěný prohlížeč a spojení s ním. Zavírá se přes close(), i když se něco pokazí. */
export class Browser {
  #child;
  #socket;
  #profile;
  #nextId = 1;
  /** Volání, která čekají na odpověď. */
  #waiting = new Map();
  /** Kdo poslouchá události které stránky (podle sessionId). */
  #listeners = new Map();
  /** Jméno a verze, třeba „Edg/159.0“. */
  version = '';

  /** @param profile prázdná dočasná složka pro profil (smaže ji ten, kdo ji vytvořil) */
  constructor(profile) {
    this.#profile = profile;
  }

  async start() {
    this.#child = spawn(
      findBrowser(),
      [
        '--headless=new',
        // Port si vybere prohlížeč sám a napíše ho do profilu: nesrazí se s ničím, co na počítači běží.
        '--remote-debugging-port=0',
        `--user-data-dir=${this.#profile}`,
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-extensions',
        '--disable-sync',
        '--disable-background-networking',
        '--disable-component-update',
        '--mute-audio',
        // Několik stránek běží naráz: žádná se nesmí brzdit jako karta na pozadí.
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
        '--disable-renderer-backgrounding',
        '--hide-scrollbars',
        'about:blank',
      ],
      { stdio: 'ignore', windowsHide: true },
    );
    await this.#connect();
  }

  async #connect() {
    let failed = null;
    this.#child.once('error', (e) => (failed = e));
    const file = join(this.#profile, 'DevToolsActivePort');
    const until = Date.now() + START_MS;
    let address = null;
    while (!address) {
      if (failed) throw new Error(`Prohlížeč nešel spustit: ${failed.message}`);
      if (!this.#alive) throw new Error(`Prohlížeč hned skončil (kód ${this.#child.exitCode}).`);
      if (Date.now() > until) throw new Error(`Prohlížeč se do ${START_MS / 1000} s neozval.`);
      await sleep(50);
      // Soubor má dva řádky (port a cestu) a chvíli může být rozepsaný.
      const [port, path] = existsSync(file) ? readFileSync(file, 'utf8').split('\n') : [];
      if (port && path) address = `ws://127.0.0.1:${port}${path.trim()}`;
    }
    this.#socket = new WebSocket(address);
    await new Promise((done, fail) => {
      this.#socket.addEventListener('open', done, { once: true });
      this.#socket.addEventListener('error', () => fail(new Error('Spojení s prohlížečem se nepodařilo navázat.')), { once: true });
    });
    this.#socket.addEventListener('message', (e) => this.#receive(JSON.parse(e.data)));
    this.#socket.addEventListener('close', () => {
      for (const { fail } of this.#waiting.values()) fail(new Error('Prohlížeč se zavřel uprostřed práce.'));
      this.#waiting.clear();
    });
    this.version = (await this.send('Browser.getVersion')).product;
  }

  #receive(message) {
    if (!message.id) return this.#listeners.get(message.sessionId)?.(message.method, message.params);
    const call = this.#waiting.get(message.id);
    this.#waiting.delete(message.id);
    if (message.error) call?.fail(new Error(message.error.message));
    else call?.done(message.result);
  }

  /** Pošle příkaz protokolu a počká na odpověď. */
  send(method, params = {}, sessionId = undefined) {
    if (this.#socket?.readyState !== WebSocket.OPEN) return Promise.reject(new Error('Prohlížeč už neběží.'));
    const id = this.#nextId++;
    return new Promise((done, fail) => {
      const timer = setTimeout(() => {
        this.#waiting.delete(id);
        fail(new Error(`Prohlížeč neodpověděl na ${method} do ${REPLY_MS / 1000} s.`));
      }, REPLY_MS);
      const settle = (fn) => (value) => {
        clearTimeout(timer);
        fn(value);
      };
      this.#waiting.set(id, { done: settle(done), fail: settle(fail) });
      this.#socket.send(JSON.stringify({ id, method, params, sessionId }));
    });
  }

  listen(sessionId, fn) {
    this.#listeners.set(sessionId, fn);
  }

  /** Proces prohlížeče ještě běží (nebo se vůbec nespustil: pak ne). */
  get #alive() {
    const child = this.#child;
    return child?.pid !== undefined && child.exitCode === null && child.signalCode === null;
  }

  /** Zavře prohlížeč slušně, a když neposlechne, ukončí jeho proces i s potomky. */
  async close() {
    // Prohlížeč se může zavřít dřív, než stihne odpovědět: na odpověď se nečeká.
    this.send('Browser.close').catch(() => {});
    for (let k = 0; k < 100 && this.#alive; k++) await sleep(50);
    this.kill();
    this.#socket?.close();
  }

  /** Okamžitý konec bez čekání (když skript sám končí, nebo prohlížeč neposlechl). */
  kill() {
    if (!this.#alive) return;
    if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(this.#child.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
    else this.#child.kill('SIGKILL');
  }
}

/** Klávesy, které průchod používá; číslice se doplní samy. */
const KEYS = {
  Tab: { code: 'Tab', windowsVirtualKeyCode: 9 },
  Enter: { code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' },
  Escape: { code: 'Escape', windowsVirtualKeyCode: 27 },
};
const keyInfo = (key) => KEYS[key] ?? (/^[0-9]$/.test(key) ? { code: `Digit${key}`, windowsVirtualKeyCode: 48 + Number(key), text: key } : null);
const SHIFT = 8;

/** Hláška z konzole bez cesty voláními v sestaveném souboru (nic by neřekla) a bez prázdných řádků. */
const shorten = (text) => text.split('\n').filter((line) => line.trim() && !/^\s*at .*https?:/.test(line)).slice(0, 8).join('\n');

/** Jedna stránka hry ve vlastním prostoru prohlížeče (vlastní localStorage, takže vlastní postup). */
export class Page {
  #browser;
  #context;
  #session;
  /** Telefon: dotyky místo myši. */
  touch = false;
  /** Kde ve hře průchod právě je: hlášky z konzole se podle toho dají najít. */
  where = '';
  /** Všechno, co neprošlo, i s místem ve hře ({ where, what }), v pořadí, jak to přišlo. */
  problems = [];
  width = 0;
  height = 0;

  /**
   * @param options.width, height velikost obrazovky; touch = telefon (dotyky místo myši)
   * @param options.storage co má být v localStorage před prvním načtením hry
   * @param options.seed semínko náhody: losované úlohy jsou při každém spuštění stejné
   */
  static async open(browser, { width, height, touch = false, storage = {}, seed = 1 }) {
    const page = new Page();
    page.#browser = browser;
    page.touch = touch;
    page.#context = (await browser.send('Target.createBrowserContext')).browserContextId;
    const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId: page.#context, newWindow: true });
    page.#session = (await browser.send('Target.attachToTarget', { targetId, flatten: true })).sessionId;
    browser.listen(page.#session, (method, params) => page.#hear(method, params));
    await Promise.all(['Page', 'Runtime', 'Log'].map((domain) => page.#send(`${domain}.enable`)));
    // Víc stránek naráz: každá si myslí, že má fokus, jinak by se na pozadí choval jinak.
    await page.#send('Emulation.setFocusEmulationEnabled', { enabled: true });
    // Animace zapnuté na každém počítači, i když je má systém vypnuté: s nimi se ukážou i chyby, které bez nich vidět nejsou.
    await page.#send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    if (touch) await page.#send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await page.resize(width, height);
    await page.#send('Page.addScriptToEvaluateOnNewDocument', { source: `(${install})(${JSON.stringify({ storage, seed })})` });
    return page;
  }

  #send(method, params) {
    return this.#browser.send(method, params, this.#session);
  }

  /** Zapíše, co neprošlo, i s místem ve hře. */
  fail(what) {
    this.problems.push({ where: this.where, what });
  }

  /** Konzole prohlížeče: ve hře do ní nepatří žádná chyba ani varování. */
  #hear(method, params) {
    if (method === 'Runtime.exceptionThrown') {
      const { text, exception } = params.exceptionDetails;
      this.fail(`chyba v konzoli: ${shorten(exception?.description ?? text)}`);
    } else if (method === 'Runtime.consoleAPICalled' && ['error', 'warning', 'assert'].includes(params.type)) {
      const [first = '', ...rest] = params.args.map((a) => String(a.value ?? a.description ?? a.type));
      // Značka %c obarví text podle dalšího argumentu: do hlášky nepatří značka ani barva.
      const colors = first.split('%c').length - 1;
      const said = [first.replaceAll('%c', ''), ...rest.slice(colors)].join(' ');
      this.fail(`${params.type === 'warning' ? 'varování' : 'chyba'} v konzoli: ${shorten(said)}`);
    } else if (method === 'Log.entryAdded' && ['error', 'warning'].includes(params.entry.level)) {
      this.fail(`${params.entry.level === 'warning' ? 'varování' : 'chyba'} prohlížeče: ${params.entry.text} ${params.entry.url ?? ''}`.trim());
    } else if (method === 'Inspector.targetCrashed') this.fail('stránka spadla');
  }

  async resize(width, height) {
    this.width = width;
    this.height = height;
    await this.#send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: this.touch });
  }

  /** Spustí ve stránce funkci (smí být asynchronní, pomocníky má v globálním objektu walk) a vrátí její výsledek. */
  async eval(fn, ...args) {
    const { result, exceptionDetails } = await this.#send('Runtime.evaluate', {
      expression: `(${fn})(${args.map((a) => JSON.stringify(a) ?? 'undefined').join(', ')})`,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description?.split('\n')[0].replace(/^Error: /, '') ?? exceptionDetails.text);
    return result.value;
  }

  /** Počká, až funkce ve stránce vrátí něco pravdivého; what řekne, co se nedočkalo. */
  async until(what, fn, args = [], ms = 8000) {
    const end = Date.now() + ms;
    for (;;) {
      const value = await this.eval(fn, ...args);
      if (value) return value;
      if (Date.now() > end) throw new Error(`${what} (čekání ${ms / 1000} s)`);
      await sleep(20);
    }
  }

  async goto(url) {
    await this.#send('Page.navigate', { url });
    await this.until('hra se nenačetla', () => document.readyState === 'complete' && !!document.querySelector('main button'), [], 15_000);
  }

  /**
   * Klikne myší (na telefonu se dotkne prstem) doprostřed prvku. Nejdřív počká, až se přestane hýbat, a když je
   * mimo obraz nebo pod trámem, posune k němu stránku jako hráč. Co prvek zakrývá, to je chyba hry.
   */
  async click(css, text = null) {
    const { x, y } = await this.eval((c, t) => walk.aim(c, t), css, text);
    if (this.touch) {
      await this.#send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      await this.#send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      return;
    }
    const mouse = (type, more = {}) => this.#send('Input.dispatchMouseEvent', { type, x, y, ...more });
    await mouse('mouseMoved');
    await mouse('mousePressed', { button: 'left', buttons: 1, clickCount: 1 });
    await mouse('mouseReleased', { button: 'left', clickCount: 1 });
  }

  /** Stiskne a pustí klávesu. */
  async press(key, { shift = false } = {}) {
    const info = { key, modifiers: shift ? SHIFT : 0, ...keyInfo(key) };
    await this.#send('Input.dispatchKeyEvent', { type: info.text ? 'keyDown' : 'rawKeyDown', ...info });
    await this.#send('Input.dispatchKeyEvent', { type: 'keyUp', ...info, text: undefined });
  }

  async close() {
    await this.#browser.send('Target.disposeBrowserContext', { browserContextId: this.#context });
  }
}
