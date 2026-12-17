/**
 * uigg 3.2.0 type definitions
 * Project: https://ui.gg
 * License: MIT
 */

/** Anything accepted as an element root: selector, element, document, or nothing (document). */
export type UiggRoot = Document | Element | string | null | undefined

/** Child / property argument accepted by the internal `_()` element builder. */
export type NodeInput = Node | string | number | boolean | null | undefined | Record<string, unknown> | NodeInput[]

/** Data passed to `render()` templates. */
export type RenderData = Record<string, unknown>

/** Template sources accepted by `render()`. */
export type RenderTemplate = string | HTMLTemplateElement | Element | DocumentFragment | null | undefined

// ============ Local helpers (available on Uigg, not named exports) ============
declare function $<T extends Element = Element>(selector: string, ctx?: ParentNode): T | null
declare function $$<T extends Element = Element>(selector: string, ctx?: ParentNode): T[]
declare const _: (tag: string, ...args: NodeInput[]) => HTMLElement
declare const escapeHTML: (s: unknown) => string
declare function isMobileView(): boolean

// ============ Cookie / Storage ============
/**
 * Set a cookie. `path` defaults to `/`; `hours` > 0 adds an expiry, negative deletes it; `Secure` is added on https.
 */
export function setCookie(name: string, value: string | number, hours?: number | string, path?: string): void

/** Read a cookie by name; returns `''` when missing. */
export function getCookie(name: string): string

export interface UiggStorage {
  /** Store any JSON-serializable value. `ttl` is in seconds; `0` or omitted never expires. */
  set(key: string, value: unknown, ttl?: number): void
  /** Read a value; missing, expired or broken JSON returns `fallback` (default `null`). Expired items are removed. */
  get<T = unknown>(key: string, fallback?: T): T
  remove(key: string): void
  /** Remove every key under this prefix (no prefix wipes the whole localStorage). */
  clear(): void
}

/** Create a namespaced localStorage wrapper: `storage('app:')`. */
export function storage(prefix?: string): UiggStorage

// ============ Mobile / Touch ============
/** Toggle forced mobile CSS on desktop (true injects mobile rules, false removes them). */
export function mobile(force?: boolean): void

export type TouchDirection = 'left' | 'right' | 'up' | 'down'

export interface TouchHandle {
  /** Remove listeners and restore the previous `touch-action`. */
  off(): void
}

/** Bind swipe detection to an element; vertical swipes keep page scrolling. */
export function touch(
  selector: string | Element,
  direction: TouchDirection | 'all',
  callback: (this: Element, direction: TouchDirection) => void,
  threshold?: number,
): TouchHandle | undefined

/** Split element text into individual `<z>` characters (for staggered animation). */
export function alone(elements: string | Element | ArrayLike<Element> | null | undefined): void

// ============ Tip / Notify ============
/** Show a temporary toast. `type` is a CSS class (green/red/orange/white/black); a number as 2nd arg sets `time`. */
export function tip(str: string, type?: string | number, time?: number): void

/** Push a notification item to the notification list (with sound). */
export function notify(str: string, align?: 'bottom' | string, time?: number): void

/** Remove a notification item with its exit animation. */
export function notifyRemove(el: Element): void

// ============ State ============
export type StateStatus = 'load' | 'loading' | 'empty' | 'error' | 'done' | (string & {})

export type StateInput =
  | Node
  | string
  | number
  | null
  | undefined
  | {text: string}
  | {html: StateInput}
  | StateInput[]

/** Switch a container between load / empty / error / done states and fill its content. */
export function state(target: UiggRoot, status?: StateStatus, html?: StateInput): Element | null

// ============ Render ============
/** Render a template with `{key}` bindings and `<each from as>` loops. Returns a fragment when no target is given. */
export function render(template: RenderTemplate, data?: RenderData | null): DocumentFragment
export function render(template: RenderTemplate, data: RenderData | null, target: Element): Element
export function render(template: RenderTemplate, data: RenderData | null, target: string): Element | null
export function render(template: RenderTemplate, data: RenderData | null, target: UiggRoot): DocumentFragment | Element | null

// ============ Request ============
export interface RequestOptions extends Omit<RequestInit, 'signal'> {
  /** Timeout in milliseconds, default 10000; `0` disables it. */
  timeout?: number
  /** Parse body as JSON. Defaults to following the Content-Type header; true/false forces it. */
  json?: boolean
  /** External abort signal. */
  signal?: AbortSignal | null
}

export type RequestErrorType = 'http' | 'timeout' | 'abort' | 'parse' | 'network'

/** Rejection shape of `request()` (type only; runtime class is not exported). */
export interface RequestError extends Error {
  name: 'RequestError'
  type: RequestErrorType
  status?: number
  response?: Response
  data?: string
  cause?: unknown
}

/** Fetch wrapper with timeout, cancel, JSON parsing and unified `RequestError`. */
export function request<T = any>(url: string, options?: RequestOptions): Promise<T>

// ============ Poll ============
export interface PollOptions {
  /** Normal interval in milliseconds, default 3000. */
  interval?: number
  /** Delay multiplier after each failure, default 1.5. */
  backoff?: number
  /** Maximum delay after backoff in milliseconds, default 30000. */
  max?: number
  /** Run once immediately on start, default true. */
  immediate?: boolean
  /** Abort polling from outside. */
  signal?: AbortSignal
}

/**
 * Run a sync or async function repeatedly.
 * Pauses while the page is hidden, waits for the previous run, backs off on failure,
 * and stops when `fn` returns `false`. Returns a `stop()` function.
 */
export function poll(fn: () => unknown, options?: PollOptions): () => void

// ============ Zoom ============
/** Open images in the fullscreen swiper viewer. `index` selects the starting image. */
export function zoom(list: string | string[], index?: number): void

// ============ Format ============
/** Format a number with thousands separators and fixed decimals, or compact K/M/B units when `compact` is true. */
export function money(n: number | string | null | undefined, digits?: number, compact?: boolean): string

/** Format a date with YYYY MM DD HH mm ss tokens, or pass `'relative'` for relative time. Invalid input returns `--`. */
export function date(value: Date | number | string | null | undefined, format?: string): string

// ============ Form ============
export type FormDataMap = Record<string, unknown>

export interface FormHook {
  /** Skip this field in collected data. */
  ignore?(el: Element): boolean
  /** Fallback value for custom / third-party controls without `getData()`. */
  get?(el: Element): unknown
}

export interface FormController {
  getData(): FormDataMap
  setData(data: FormDataMap): void
  reset(): void
  validate(): boolean
  /** With a callback: validates, disables submit buttons, runs the callback with data. Without: native form submit. */
  submit(fn?: (data: FormDataMap) => unknown): Promise<unknown>
  toFormData(): FormData
}

export type FormElement = HTMLFormElement & FormController

/** Attach form controller methods (getData, setData, reset, validate, submit, toFormData) to a form element. */
export function form(form: HTMLFormElement): FormElement

// ============ Lang / Lifecycle ============
/** Translate a key from loaded language data; returns the key when missing. */
export function lang(key: string): string

/** Resolve when language data finished loading. */
export function langReady(): Promise<void>

/** Load language data for `[lang]` elements under root. */
export function langLoad(root?: UiggRoot): Promise<void>

/** Register `[lang-set]` switches and load language data. */
export function initLang(): Promise<void>

/** Run `fn` on DOMContentLoaded, or immediately when the document is already ready. */
export function ready(fn: () => void): void

/** Mount all uigg components under root (default `document`). */
export function mount(root?: UiggRoot): Element | Document | null

// ============ Custom elements ============
export class Load extends HTMLElement {
  hide(): void
}
export class Music extends HTMLElement {}
export class Name extends HTMLElement {}
export class Nav extends HTMLElement {}
export class Tab extends HTMLElement {}
export class Pop extends HTMLElement {}
export class Menu extends HTMLElement {}
export class Scaler extends HTMLElement {
  getData(): string
  setData(value: string | number): void
  reset(): void
}
export class Choice extends HTMLElement {
  getData(): string
  setData(value: string): void
  reset(): void
}
export class Progress extends HTMLElement {
  getData(): number
  setData(value: number | string): void
}
export class Drop extends HTMLElement {}
export class Rate extends HTMLElement {
  getData(): number
  setData(value: number | string): void
}
export class Hop extends HTMLElement {}
export class Fold extends HTMLElement {}
export class Crumb extends HTMLElement {}
export class Notice extends HTMLElement {}
export class Swiper extends HTMLElement {
  /** Jump to a slide index. Dispatches a `slide` event with `detail.idx` unless `emit` is false. */
  slideTo(index: number, anim?: boolean, emit?: boolean): void
  next(): boolean
  prev(): boolean
}

export interface ImagesElement extends HTMLElement {
  /** Current images: single value (or null) when not `multiple`, otherwise an array. */
  getData(): (File | string) | (File | string)[] | null
  setData(value: string | Blob | (string | Blob)[] | null): void
  reset(): void
}

/** Initialize an `<images>` upload component. */
export function Images(el: Element): Element

/** Initialize `<images>` components under root. */
export function initImages(root?: UiggRoot): void

/** Alias of `initImages`. */
export declare const images: typeof initImages

// ============ Init functions ============
export function initCustomElements(root?: UiggRoot): Element | Document | null
export function initPage(root?: UiggRoot): void
export function initFullscreen(root?: UiggRoot): void
export function initAudio(): void
export function initSmooth(root?: UiggRoot): void
export function initReturn(root?: UiggRoot): void
export function initTop(root?: UiggRoot): void
export function initPopLinks(root?: UiggRoot): void
export function initToggle(root?: UiggRoot): void
export function initAutoTextarea(root?: UiggRoot): void
export function initRandom(root?: UiggRoot): void
export function initClue(root?: UiggRoot): void
export function initStack(root?: UiggRoot): void
export function initCopy(root?: UiggRoot): void
export function initNotifyClose(): void
export function initRange(root?: UiggRoot): void
export function initDrag(root?: UiggRoot): void
export function initForm(root?: UiggRoot): void

// ============ Uigg object ============
export interface UiggStatic {
  inited: boolean
  mount: typeof mount
  init(root?: UiggRoot): Element | Document | null
  tip: typeof tip
  alert(message: string): void
  confirm(message: string): Promise<boolean>
  prompt(message: string, defaultValue?: string): Promise<string | null>
  notify: typeof notify
  notifyRemove: typeof notifyRemove
  mobile: typeof mobile
  touch: typeof touch
  alone: typeof alone
  state: typeof state
  render: typeof render
  request: typeof request
  poll: typeof poll
  zoom: typeof zoom
  money: typeof money
  date: typeof date
  setCookie: typeof setCookie
  getCookie: typeof getCookie
  storage: typeof storage
  isMobileView: typeof isMobileView
  $: typeof $
  $$: typeof $$
  _: typeof _
  escapeHTML: typeof escapeHTML
  ready: typeof ready
  initCopy: typeof initCopy
  form: typeof form
  formHooks: FormHook[]
  images: typeof initImages
  Images: typeof Images
  lang: typeof lang
  langReady: typeof langReady
  langLoad: typeof langLoad
}

export declare const Uigg: UiggStatic
export default Uigg

// ============ Global bridge & DOM tag map ============
declare global {
  interface HTMLElementTagNameMap {
    load: Load
    music: Music
    name: Name
    tab: Tab
    pop: Pop
    scaler: Scaler
    choice: Choice
    drop: Drop
    rate: Rate
    hop: Hop
    fold: Fold
    crumb: Crumb
    notice: Notice
    swiper: Swiper
    images: ImagesElement
    // nav, menu and progress collide with standard HTML tags in lib.dom, so they are not remapped
  }

  interface Window {
    Uigg: UiggStatic
    mount: typeof mount
    state: typeof state
    render: typeof render
    request: typeof request
    poll: typeof poll
    zoom: typeof zoom
    money: typeof money
    date: typeof date
    tip: typeof tip
    notify: typeof notify
    touch: typeof touch
    alone: typeof alone
    lang: typeof lang
    langReady: typeof langReady
    langLoad: typeof langLoad
    form: typeof form
    images: typeof initImages
    Images: typeof Images
    mobile: typeof mobile
    setCookie: typeof setCookie
    getCookie: typeof getCookie
    storage: typeof storage
    ready: typeof ready
    initLang: typeof initLang
    initStack: typeof initStack
  }
}
