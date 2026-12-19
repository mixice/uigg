/*
 * uigg 3.2.1 (build 20261219)
 * Project: https://ui.gg
 * Author: https://www.mixice.com
 * Github: https://github.com/mixice/uigg
 * license: MIT
 */
console.log('%c BRACKET BY UIGG ','background-image: linear-gradient(90deg,slateblue,deeppink);color:white','http://ui.gg')

// ============ Core ============
const $ = (sel, ctx = document) => ctx.querySelector(sel)
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)]
const applyProps = (el, props) => {
    for(const [k, v] of Object.entries(props)){
        if(v == null) continue
        if(k === 'style' && typeof v === 'object'){ Object.assign(el.style, v); continue }
        if(k in el) el[k] = v
        else if(v !== false) el.setAttribute(k, v === true ? '' : v)
    }
}
const _tpl = document.createElement('template')
const _ = (tag, ...args) => {
    const el = document.createElement(tag)
    for(const a of args.flat()){
        if(a == null || typeof a === 'boolean') continue
        if(a instanceof Node) el.append(a)
        else if(typeof a === 'object') applyProps(el, a)
        else if(typeof a === 'string'){ _tpl.innerHTML = a; el.append(_tpl.content) }
        else el.append(String(a))
    }
    return el
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const language = navigator.language || navigator.userLanguage
const isZH = /^zh(?:-|$)/i.test(language)
let _anchorUid = 0
const linkAnchor = (anchor, layer) => {
    const name = `--uigg-${++_anchorUid}`
    anchor.style.setProperty('anchor-name', name)
    layer.style.setProperty('position-anchor', name)
}
const setCookie = (name, value, hours = 0, path = '/') => {
    let cookie = `${name}=${encodeURIComponent(value)};path=${path};SameSite=Lax`
    const h = Number(hours)
    if(h) cookie += `;expires=${new Date(Date.now() + h * 36e5).toUTCString()}`
    if(location.protocol === 'https:') cookie += ';Secure'
    document.cookie = cookie
}
const getCookie = name => {
    for(const c of document.cookie.split(/;\s*/)){
        const i = c.indexOf('=')
        if(i < 0 || c.slice(0, i) !== name) continue
        const v = c.slice(i + 1)
        try{ return decodeURIComponent(v) }catch{ return v }
    }
    return ''
}
const storage = (prefix = '') => ({
    set(k, v, ttl = 0){
        try{ localStorage.setItem(prefix + k, JSON.stringify({v, e: ttl ? Date.now() + ttl * 1000 : 0})) }catch{}
    },
    get(k, fallback = null){
        try{
            const {v, e} = JSON.parse(localStorage.getItem(prefix + k))
            if(e && e < Date.now()){ localStorage.removeItem(prefix + k); return fallback }
            return v
        }catch{ return fallback }
    },
    remove: k => localStorage.removeItem(prefix + k),
    clear(){ Object.keys(localStorage).filter(k => k.startsWith(prefix)).forEach(k => localStorage.removeItem(k)) },
})
function mobile(force){
    $$('style[data-mobile]').forEach(el => el.remove())
    if(!force) return
    $$('style, link[rel="stylesheet"]').forEach(el => {
        let css = ''
        try {
            if(!el.sheet) return
            for(const r of el.sheet.cssRules || []){
                if(r instanceof CSSMediaRule && /max-width\s*:\s*640px/.test(r.conditionText))
                    css += [...(r.cssRules || [])].map(c => c.cssText).join('')
            }
        } catch(e){
            console.warn('[uigg] mobile(): stylesheet not readable', el.href || '<style>')
            return
        }
        if(!css) return
        const s = _('style')
        s.setAttribute('data-mobile', '')
        s.textContent = css
        el.after(s)
    })
}
const randCol = () => Math.floor(Math.random() * 256)
const randIdx = () => Math.floor(Math.random() * 100)
const randomWord = (len = Math.floor(Math.random() * 8) + 3) => Array.from({length: len}, () => 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]).join('')
const randomSentence = (n = 10) => Array.from({length: n}, () => randomWord()).join(' ')
const langRead = (key, data) => key.split('-').reduce((o, k) => o?.[k], data) ?? ''
function isMobileView(){return document.documentElement.clientWidth <= 640 || document.documentElement.classList.contains('force-mobile')}
const normalizeRoot = root => root === undefined ? document : (typeof root === 'string' ? $(root) : root)
function scoped(root, selector){
    if(root == null) return []
    root = normalizeRoot(root)
    if(!root) return []
    const els = root.querySelectorAll ? [...root.querySelectorAll(selector)] : []
    if(root.nodeType === 1 && root.matches?.(selector)) els.unshift(root)
    return els
}

// ============ Feedback ============
const [langConfirm, langCancel] = isZH ? ['确认', '取消'] : ['confirm', 'cancel']
const [copyRight, copyErr] = isZH ? ['复制成功', '复制失败'] : ['Copy successful', 'Copy failed']
function createAlertDOM(message, extra = ''){
    const dlg = _('dialog', {class:'anime-fade-in-down'})
    dlg.innerHTML = `<dialog-cont>${message}</dialog-cont>${extra}<dialog-solve></dialog-solve>`
    return dlg
}
function btnHTML(label, id = ''){return `<button type="button" class="btn"${id ? ` id="${esc(id)}"` : ''}>${esc(label)}</button>`}
function tip(str, color, time){
    if(!isNaN(color)){time = +color; color = undefined}
    time ??= 3000
    const tipEl = _('tip', {class:`center anime-zoom-in${color ? ' ' + color : ''}`})
    tipEl.innerHTML = str
    document.body.appendChild(tipEl)
    tipEl.style.margin = `-${Math.round(tipEl.offsetHeight/2)}px 0 0 -${Math.round(tipEl.offsetWidth/2)}px`
    if(time > 0) setTimeout(() => tipEl.remove(), time)
}
function notifyRemove(notifyThis){
    if(!notifyThis.isConnected || notifyThis.classList.contains('anime-bounce-out-right')) return
    notifyThis.classList.add('anime-bounce-out-right')
    notifyThis.addEventListener('animationend', () => notifyThis.remove(), {once: true})
}
function notify(str, align, time){
    let notifyEl = $('notify')
    if(!notifyEl){
        notifyEl = _('notify')
        const audio = _('audio')
        audio.addEventListener('error', () => {
            audio.src = '//ui.gg/lib/media/notify.mp3'
        }, {once: true})
        audio.src = new URL('./media/notify.mp3', import.meta.url).href
        notifyEl.appendChild(audio)
        document.body.appendChild(notifyEl)
    }
    if(align === 'bottom') notifyEl.classList.add('bottom')
    else notifyEl.classList.remove('bottom')
    const li = _('li', {class:'anime-bounce-in-right'})
    li.innerHTML = `<notify-cont>${str}</notify-cont><x class="ico ico-close"></x>`
    notifyEl.appendChild(li)
    const notifyAudio = notifyEl.querySelector('audio')
    notifyAudio.currentTime = 0
    notifyAudio.play().catch(() => {})
    if(time !== undefined){setTimeout(() => notifyRemove(li), time)}
}
function copySelectedText(){
    const selection = window.getSelection()
    if(!selection.rangeCount || selection.isCollapsed) return
    const node = selection.anchorNode.nodeType === 1 ? selection.anchorNode : selection.anchorNode.parentElement
    if(node?.closest('[copy-select]')){
        const selectedText = selection.toString().trim()
        if(selectedText) navigator.clipboard.writeText(selectedText).then(() => tip(_t('uigg-copyright', copyRight)),err => tip(_t('uigg-copyerr', copyErr) + err))
    }
}
const _t = (key, fallback) => _langData ? (langRead(key, _langData) || fallback) : fallback
function alertBox(message, extra = '', buttons = [], onKey){
    const dlg = createAlertDOM(message, extra)
    dlg.querySelector('dialog-solve').innerHTML = buttons.map(b => btnHTML(b.text, b.id)).join('')
    const done = result => {dlg.close(); dlg.remove(); return result}
    document.body.appendChild(dlg)
    dlg.showModal()
    buttons.forEach(b => dlg.querySelector(b.id ? `#${b.id}` : 'button')?.addEventListener('click', () => b.fn(done, dlg)))
    dlg.addEventListener('cancel', e => {e.preventDefault(); onKey?.('Escape', done, dlg)})
    dlg.addEventListener('keydown', e => {if(e.key === 'Enter'){e.preventDefault(); onKey?.('Enter', done, dlg)}})
    return dlg
}
function alertFn(message){
    alertBox(message, '', [{text: _t('uigg-confirm', langConfirm), fn: done => done()}], (key, done) => {if(['Enter', 'Escape'].includes(key)) done()})
}
function confirmFn(message){
    return new Promise((resolve) => {
        const finish = (done, result) => resolve(done(result))
        alertBox(message, '', [
            {id: 'alert-cancel', text: _t('uigg-cancel', langCancel), fn: done => finish(done, false)},
            {id: 'alert-confirm', text: _t('uigg-confirm', langConfirm), fn: done => finish(done, true)}
        ], (key, done) => {if(key === 'Enter') finish(done, true); if(key === 'Escape') finish(done, false)})
    })
}
function promptFn(message, defaultValue = ''){
    return new Promise((resolve) => {
        const inputVal = el => el.querySelector('#alert-input').value
        const finish = (done, el, result) => resolve(done(result))
        const alertEl = alertBox(message, '<input type="text" id="alert-input">', [
            {id: 'alert-cancel', text: _t('uigg-cancel', langCancel), fn: (done, el) => finish(done, el, null)},
            {id: 'alert-confirm', text: _t('uigg-confirm', langConfirm), fn: (done, el) => finish(done, el, inputVal(el))}
        ], (key, done, el) => {if(key === 'Enter') finish(done, el, inputVal(el)); if(key === 'Escape') finish(done, el, null)})
        const input = alertEl.querySelector('#alert-input')
        input.value = defaultValue
        input.focus()
        input.select()
    })
}

// ============ Reactive ============
const _RAW = Symbol('uigg.raw')
const _ITERATE = Symbol('uigg.iterate')
const _proxyMap = new WeakMap()
const _targetMap = new WeakMap()
const _effectQueue = new Set()
let _activeEffect = null
let _flushScheduled = false
const _plain = v => v !== null && typeof v === 'object' && !(v instanceof Node) && (Array.isArray(v) || Object.prototype.toString.call(v) === '[object Object]')
function _depsFor(target, key, create){
    let deps = _targetMap.get(target)
    if(!deps){ if(!create) return null; deps = new Map(); _targetMap.set(target, deps) }
    let dep = deps.get(key)
    if(!dep){ if(!create) return null; dep = new Set(); deps.set(key, dep) }
    return dep
}
function _track(target, key){
    const e = _activeEffect
    if(!e) return
    const dep = _depsFor(target, key, true)
    if(!dep.has(e)){ dep.add(e); e.deps.add(dep) }
}
function _queueEffect(e){
    if(!e.active) return
    _effectQueue.add(e)
    if(_flushScheduled) return
    _flushScheduled = true
    queueMicrotask(_flushEffects)
}
function _flushEffects(){
    _flushScheduled = false
    const list = [..._effectQueue]
    _effectQueue.clear()
    for(const e of list){ if(e.active) e.run() }
}
function _trigger(target, key){
    const deps = _targetMap.get(target)
    if(!deps) return
    const notify = k => { const dep = deps.get(k); if(dep) for(const e of [...dep]) _queueEffect(e) }
    notify(key)
    if(key !== _ITERATE) notify(_ITERATE)
}
function _untrack(e){
    for(const dep of e.deps) dep.delete(e)
    e.deps.clear()
}
function _effect(fn){
    const e = { active: true, deps: new Set(), run: null }
    e.run = () => {
        if(!e.active) return
        _untrack(e)
        const prev = _activeEffect
        _activeEffect = e
        try{ fn() }
        catch(err){ console.error('[uigg] bind error:', err) }
        finally{ _activeEffect = prev }
    }
    e.run()
    return () => {
        if(!e.active) return
        e.active = false
        _effectQueue.delete(e)
        _untrack(e)
    }
}
function reactive(target){
    if(!_plain(target)) return target
    if(target[_RAW]) return target
    const hit = _proxyMap.get(target)
    if(hit) return hit
    const proxy = new Proxy(target, {
        get(t, k, r){
            if(k === _RAW) return t
            _track(t, k)
            const v = Reflect.get(t, k, r)
            return _plain(v) ? reactive(v) : v
        },
        set(t, k, v){
            if(k === _RAW) return false
            const raw = v && typeof v === 'object' && v[_RAW] ? v[_RAW] : v
            const had = Object.hasOwn(t, k)
            const old = t[k]
            const isArr = Array.isArray(t), oldLen = isArr ? t.length : 0
            const ok = Reflect.set(t, k, raw)
            if(!had || !Object.is(old, raw)) _trigger(t, k)
            if(isArr && k !== 'length' && t.length !== oldLen) _trigger(t, 'length')
            return ok
        },
        deleteProperty(t, k){
            const had = Object.hasOwn(t, k)
            const ok = Reflect.deleteProperty(t, k)
            if(had) _trigger(t, k)
            return ok
        },
        ownKeys(t){
            _track(t, _ITERATE)
            return Reflect.ownKeys(t)
        },
        has(t, k){ return Reflect.has(t, k) }
    })
    _proxyMap.set(target, proxy)
    return proxy
}

// ============ Bind ============
const _scanned = new WeakSet()
const _collectStack = []
const _exprCache = new Map()
const _join = v => v == null ? '' : String(v)
const _SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEMPLATE'])
const _addDispose = fn => { const top = _collectStack[_collectStack.length - 1]; if(top) top.push(fn) }
function _collect(fn){
    const list = []
    _collectStack.push(list)
    try{ fn() }
    catch(err){ console.error('[uigg] bind error:', err) }
    finally{ _collectStack.pop() }
    return () => {
        for(const d of list.splice(0)){
            try{ d() }catch(err){ console.error('[uigg] unbind error:', err) }
        }
    }
}
function _scope(base, locals){
    return new Proxy(locals || {}, {
        has(t, k){ return k in t || k in base },
        get(t, k, r){ if(k === Symbol.unscopables) return undefined; return k in t ? Reflect.get(t, k, r) : base[k] },
        set(t, k, v, r){ if(k in t) return Reflect.set(t, k, v, r); base[k] = v; return true },
        ownKeys(t){ return [...new Set([...Reflect.ownKeys(t), ...Reflect.ownKeys(base)])] }
    })
}
function _compile(expr, mode){
    const key = mode + ':' + expr
    if(_exprCache.has(key)) return _exprCache.get(key)
    let fn = null
    try{
        if(mode === 'get') fn = new Function('$s', `with($s){ return (${expr}) }`)
        else if(mode === 'set') fn = new Function('$s', '$v', `with($s){ ${expr} = $v }`)
        else fn = new Function('$s', `with($s){ ${expr} }`)
    }catch(err){
        console.error(`[uigg] invalid expression "${expr}":`, err.message)
        fn = mode === 'get' ? () => undefined : () => {}
    }
    _exprCache.set(key, fn)
    return fn
}
function _read(fn, scope){
    try{ return fn(scope) }
    catch(err){ console.error('[uigg] expression error:', err); return undefined }
}
const _textRe = /\{\{|\}\}|\{([^{}]+)\}/g
function _parseText(str){
    const parts = []
    let buf = '', changed = false, last = 0, m
    const push = s => { if(s) buf += s }
    _textRe.lastIndex = 0
    while((m = _textRe.exec(str))){
        push(str.slice(last, m.index))
        last = _textRe.lastIndex
        if(m[0] === '{{'){ push('{'); changed = true }
        else if(m[0] === '}}'){ push('}'); changed = true }
        else {
            changed = true
            if(buf){ parts.push({ text: buf }); buf = '' }
            parts.push({ expr: m[1].trim() })
        }
    }
    push(str.slice(last))
    if(!changed) return null
    if(buf) parts.push({ text: buf })
    return parts
}
function _bindText(node, scope){
    if(_scanned.has(node)) return
    _scanned.add(node)
    const parts = _parseText(node.nodeValue)
    if(!parts) return
    if(parts.length === 1 && parts[0].text != null){ node.nodeValue = parts[0].text; return }
    const frag = document.createDocumentFragment()
    const slots = []
    for(const p of parts){
        if(p.text != null){
            if(p.text){ const t = document.createTextNode(p.text); _scanned.add(t); frag.append(t) }
        } else {
            const t = document.createTextNode('')
            _scanned.add(t)
            frag.append(t)
            slots.push([t, _compile(p.expr, 'get')])
        }
    }
    const stop = _effect(() => {
        for(const [t, fn] of slots) t.nodeValue = _join(_read(fn, scope))
    })
    _addDispose(stop)
    node.replaceWith(frag)
}
function _bindEach(el, scope){
    const raw = (el.getAttribute('for') || '').trim()
    el.removeAttribute('for')
    const m = raw.match(/^(?:\(\s*([\w$]+)\s*(?:,\s*([\w$]+)\s*)?\)|([\w$]+))\s+in\s+([\s\S]+)$/)
    if(!m){ console.error(`[uigg] invalid for expression: "${raw}"`); return }
    const itemName = m[1] || m[3], indexName = m[2], listExpr = m[4].trim()
    const tpl = el.cloneNode(true)
    const start = document.createComment('each'), end = document.createComment('/each')
    el.replaceWith(start, end)
    const listFn = _compile(listExpr, 'get')
    let dispose = null
    const stop = _effect(() => {
        const list = _read(listFn, scope)
        const arr = Array.isArray(list) ? list : []
        const n = arr.length
        if(dispose){
            dispose(); dispose = null
            let c = start.nextSibling
            while(c && c !== end){ const next = c.nextSibling; c.remove(); c = next }
        }
        if(!n) return
        const frag = document.createDocumentFragment()
        const items = []
        for(let i = 0; i < n; i++){
            const locals = { [itemName]: arr[i] }
            if(indexName) locals[indexName] = i
            const node = tpl.cloneNode(true)
            frag.append(node)
            items.push([node, _scope(scope, locals)])
        }
        dispose = _collect(() => { for(const [node, s] of items) _bindNode(node, s) })
        end.before(frag)
    })
    _addDispose(() => { stop(); if(dispose){ dispose(); dispose = null } })
}
function _bindIf(el, scope){
    const expr = (el.getAttribute('if') || '').trim()
    el.removeAttribute('if')
    if(!expr) return
    const tpl = el.cloneNode(true)
    const start = document.createComment('if'), end = document.createComment('/if')
    el.replaceWith(start, end)
    const fn = _compile(expr, 'get')
    let dispose = null
    const stop = _effect(() => {
        const ok = !!_read(fn, scope)
        if(ok && !dispose){
            const node = tpl.cloneNode(true)
            const holder = document.createDocumentFragment()
            holder.append(node)
            dispose = _collect(() => _bindNode(node, scope))
            end.before(holder)
        } else if(!ok && dispose){
            dispose(); dispose = null
            let n = start.nextSibling
            while(n && n !== end){ const next = n.nextSibling; n.remove(); n = next }
        }
    })
    _addDispose(() => { stop(); if(dispose){ dispose(); dispose = null } })
}
function _bindModel(el, scope, raw, mods){
    const expr = String(raw ?? '').trim()
    if(!expr) return
    const trim = mods.includes('trim'), num = mods.includes('number')
    const get = _compile(expr, 'get'), set = _compile(expr, 'set')
    const tag = el.tagName, type = (el.getAttribute('type') || '').toLowerCase()
    const isBox = tag === 'INPUT' && (type === 'checkbox' || type === 'radio')
    const isRadio = tag === 'INPUT' && type === 'radio'
    const isSelect = tag === 'SELECT'
    const textLike = !isBox && !isSelect
    const ac = new AbortController()
    const apply = () => {
        let v
        if(isRadio){
            if(!el.checked) return
            v = el.value
        } else if(isBox){
            v = el.checked
        } else {
            v = el.value
            if(trim) v = v.trim()
            if(num) v = v !== '' && !Number.isNaN(Number(v)) ? Number(v) : v
        }
        try{ set(scope, v) }catch(err){ console.error('[uigg] model write error:', err) }
    }
    if(textLike){
        let composing = false
        el.addEventListener('compositionstart', () => composing = true, {signal: ac.signal})
        el.addEventListener('compositionend', () => { composing = false; apply() }, {signal: ac.signal})
        el.addEventListener('input', () => { if(!composing) apply() }, {signal: ac.signal})
    } else {
        el.addEventListener('change', apply, {signal: ac.signal})
    }
    _addDispose(() => ac.abort())
    const stop = _effect(() => {
        const v = _read(get, scope)
        if(isRadio){
            const b = String(v ?? '') === el.value
            if(el.checked !== b) el.checked = b
        } else if(isBox){
            const b = !!v
            if(el.checked !== b) el.checked = b
        } else {
            const s = v == null ? '' : String(v)
            if(el.value === s) return
            if(trim || num){
                let cur = el.value
                if(trim) cur = cur.trim()
                if(num) cur = cur !== '' && !Number.isNaN(Number(cur)) ? String(Number(cur)) : cur
                if(cur === s) return
            }
            el.value = s
        }
    })
    _addDispose(stop)
}
function _bindEvent(el, type, mods, expr, elScope){
    const key = 'event:' + expr
    let cached = _exprCache.get(key)
    if(!cached){
        let fn = null, stmt = false
        const tryCompile = (mode, body) => { try{ return new Function('$s', body) }catch{ return null } }
        fn = tryCompile('get', `with($s){ return (${expr}) }`)
        if(!fn){ fn = tryCompile('stmt', `with($s){ ${expr} }`); stmt = true }
        if(!fn){ console.error(`[uigg] invalid event expression "${expr}"`); fn = null }
        cached = { fn, stmt }
        _exprCache.set(key, cached)
    }
    const ac = new AbortController()
    _addDispose(() => ac.abort())
    el.addEventListener(type, e => {
        if(mods.has('stop')) e.stopPropagation()
        if(mods.has('prevent')) e.preventDefault()
        if(!cached.fn) return
        const evScope = _scope(elScope, {$event: e})
        try{
            const v = cached.fn(evScope)
            if(!cached.stmt && typeof v === 'function') v.call(evScope, e)
        }catch(err){ console.error(`[uigg] event "${expr}" error:`, err) }
    }, {signal: ac.signal})
}
function _bindElement(el, scope){
    const tag = el.tagName
    if(_SKIP_TAGS.has(tag)) return
    let elScope
    if(!_scanned.has(el)){
        _scanned.add(el)
        if(tag !== 'LABEL' && tag !== 'OUTPUT' && el.hasAttribute('for')){ _bindEach(el, scope); return }
        if(el.hasAttribute('if')){ _bindIf(el, scope); return }
        elScope = _scope(scope, {$el: el})
        const modelAttr = [...el.attributes].find(a => a.name === 'model' || a.name.startsWith('model.'))
        if(modelAttr){
            el.removeAttribute(modelAttr.name)
            _bindModel(el, elScope, modelAttr.value, modelAttr.name.split('.').slice(1))
        }
        const attrs = [...el.attributes]
        for(const a of attrs){
            if(a.name[0] === ':' && a.name.length > 1){
                const target = a.name.slice(1)
                const expr = a.value
                el.removeAttribute(a.name)
                const fn = _compile(expr, 'get')
                let last, first = true
                const stop = _effect(() => {
                    const v = _read(fn, elScope)
                    if(!first && Object.is(last, v)) return
                    first = false
                    last = v
                    if(v == null || v === false) el.removeAttribute(target)
                    else el.setAttribute(target, v === true ? '' : String(v))
                })
                _addDispose(stop)
            }
        }
        for(const a of attrs){
            if(a.name[0] !== '@' || a.name.length < 2) continue
            const seg = a.name.slice(1).split('.')
            const type = seg.shift()
            const mods = new Set(seg)
            const expr = a.value
            el.removeAttribute(a.name)
            _bindEvent(el, type, mods, expr, elScope)
        }
    } else {
        elScope = _scope(scope, {$el: el})
    }
    if(tag === 'TEXTAREA' || tag === 'SELECT') return
    for(const n of [...el.childNodes]){
        if(n.nodeType === 3) _bindText(n, elScope)
        else if(n.nodeType === 1) _bindElement(n, elScope)
    }
}
function _bindNode(node, scope){
    if(node.nodeType === 1) _bindElement(node, scope)
    else if(node.nodeType === 3) _bindText(node, scope)
}
function bind(root, state){
    root = normalizeRoot(root)
    if(!root) throw new Error('[uigg] bind: root not found')
    if(!_plain(state)) throw new Error('[uigg] bind: state must be a plain object')
    const proxy = reactive(state)
    const scan = n => {
        if(n.nodeType === 1) _bindElement(n, proxy)
        else if(n.nodeType === 3) _bindText(n, proxy)
        else if(n.nodeType === 9 || n.nodeType === 11){ for(const c of [...n.childNodes]) scan(c) }
    }
    scan(root)
    return proxy
}

// ============ Fragment ============
const activateScripts = container => {
    container.querySelectorAll('script').forEach(old => {
        const s = document.createElement('script')
        ;[...old.attributes].forEach(a => a.name !== 'nonce' && s.setAttribute(a.name, a.value))
        if(old.nonce) s.nonce = old.nonce
        if(!s.src) s.textContent = old.textContent
        old.replaceWith(s)
    })
}
function injectFragment(el, html){
    el.innerHTML = html
    activateScripts(el)
    window.Uigg?.mount?.(el)
    langLoad(el)
}

// ============ Router ============
const _decodeHash = s => { try{ return decodeURIComponent(s) } catch{ return s } }
function router(options = {}){
    const el = normalizeRoot(options.el || document.body)
    if(!el || el.nodeType !== 1) throw new Error(`[uigg] router: container not found: ${options.el}`)
    const exts = (Array.isArray(options.ext) ? options.ext : [options.ext || 'html']).map(e => String(e).toLowerCase())
    let ext = exts[0]
    const localHost = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/i.test(location.hostname)
    const cacheOn = options.cache != null ? !!options.cache : !localHost
    const cache = new Map()
    const hooks = options.hooks || {}
    const loadOpt = options.load === undefined ? 'load' : options.load
    const loadStatus = typeof loadOpt === 'string' ? loadOpt : ''
    const timeout = options.timeout || 8000
    const splitExt = name => {
        const m = String(name).match(/^(.*)\.([a-z0-9]+)$/i)
        return m ? { base: m[1], ext: m[2].toLowerCase() } : { base: String(name), ext: '' }
    }
    const keyOf = href => {
        const path = String(href ?? '').trim().replace(/^[./#]+/, '').split('#')[0].split('?')[0]
        const { base, ext: e } = splitExt(path)
        if(!e) return base
        return exts.includes(e) ? base : base + '.' + e
    }
    const parseHash = () => {
        const raw = location.hash.replace(/^#\/?/, '')
        const i = raw.indexOf('?')
        return i < 0
            ? { key: keyOf(_decodeHash(raw)), qs: '' }
            : { key: keyOf(_decodeHash(raw.slice(0, i))), qs: raw.slice(i + 1) }
    }
    const hashOf = (key, qs) => key + (qs ? '?' + qs : '')
    const get = async name => {
        const opt = AbortSignal.timeout ? { signal: AbortSignal.timeout(timeout) } : undefined
        const res = await fetch(name, opt)
        if(!res.ok){
            const err = new Error(name + ' ' + res.status)
            err.status = res.status
            throw err
        }
        return res.text()
    }
    const loadKey = async key => {
        if(splitExt(key).ext) return get(key)
        let last
        for(const e of [ext, ...exts.filter(x => x !== ext)]){
            try{
                const html = await get(key + '.' + e)
                ext = e
                return html
            }catch(err){
                last = err
                if(err.status && err.status !== 404) throw err
            }
        }
        throw last
    }
    const loader = options.loader || ((key, qs) => loadKey(key))
    const defaultKey = options.default ? keyOf(options.default) : ''
    let curKey = '', curQs = '', seq = 0, pendingTarget = null
    const emitRoute = (key, qs, target, from, same) => {document.dispatchEvent(new CustomEvent('uigg:route', { detail: { key, qs, target: target || null, from, same: !!same } }))}
    const render = async (inputKey, qs = '', target = null, force = false) => {
        const key = keyOf(inputKey)
        if(!key) return false
        if(!force && key === curKey && qs === curQs) return false
        const from = curKey
        curKey = key
        curQs = qs
        const hash = hashOf(key, qs)
        const my = ++seq
        if(loadStatus){
            el.replaceChildren()
            state(el, loadStatus)
        }
        try{
            let html = cacheOn ? cache.get(key) : undefined
            if(html === undefined){
                html = await loader(key, qs)
                if(my !== seq) return false
                if(cacheOn) cache.set(key, html)
            }
            if(my !== seq) return false
            const doc = new DOMParser().parseFromString(String(html ?? ''), 'text/html')
            const bodyHTML = doc.body ? doc.body.innerHTML : ''
            try{ options.before?.(key, qs) }
            catch(err){ console.error('[uigg] route before hook error:', err) }
            injectFragment(el, bodyHTML)
            const style = getComputedStyle(el)
            if(el.scrollHeight > el.clientHeight + 1 && /(auto|scroll|overlay)/.test(style.overflowY || '')) el.scrollTop = 0
            else window.scrollTo(0, 0)
            try{ hooks[key]?.(el, new URLSearchParams(qs)) }
            catch(err){ console.error(`[uigg] route hook "${key}" error:`, err) }
            try{
                const t = typeof options.title === 'function'
                    ? options.title(hash, key, qs, doc.title)
                    : (options.title ? options.title + (doc.title || key) : doc.title)
                if(t) document.title = t
            }catch(err){ console.error('[uigg] route title error:', err) }
            if(location.hash.slice(1) !== hash) history.replaceState(null, '', '#' + hash)
            emitRoute(key, qs, target, from)
            return true
        }catch(err){
            if(my !== seq) return false
            el.replaceChildren()
            state(el, 'error', 'Load failed: ' + esc(key))
            curKey = ''
            curQs = ''
            console.error('[uigg] route error:', err)
            return false
        }
    }
    const parseLink = node => {
        const raw = node.getAttribute('link')
        if(raw == null) return null
        const str = String(raw).trim().replace(/^[./#]+/, '')
        if(!str) return null
        const qi = str.indexOf('?')
        const key = keyOf(qi < 0 ? str : str.slice(0, qi))
        if(!key) return null
        return { key, qs: qi < 0 ? '' : str.slice(qi + 1) }
    }
    const onClick = e => {
        if(e.defaultPrevented || e.button !== 0) return
        if(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        const node = e.target?.closest?.('[link]')
        if(!node) return
        if(options.ignore && node.closest(options.ignore)){
            const href = node.getAttribute('href') || ''
            if(href.startsWith('#')) e.preventDefault()
            return
        }
        if(node.matches?.('[download], [target="_blank"]')) return
        const parsed = parseLink(node)
        if(!parsed) return
        e.preventDefault()
        const state = hashOf(parsed.key, parsed.qs)
        if(state === location.hash.slice(1)){
            if(state !== hashOf(curKey, curQs)) render(parsed.key, parsed.qs, node, true)
            else emitRoute(parsed.key, parsed.qs, node, curKey, true)
            return
        }
        pendingTarget = node
        location.hash = state
    }
    const onHash = () => {
        const route = parseHash()
        const target = pendingTarget
        pendingTarget = null
        render(route.key || defaultKey, route.qs, target)
    }
    const go = (key, qs = '') => {
        const k = keyOf(key)
        if(!k) return
        const rawQs = qs == null ? '' : String(qs).replace(/^\?/, '')
        const state = hashOf(k, rawQs)
        if(location.hash.slice(1) === state) render(k, rawQs, null, true)
        else location.hash = state
    }
    const refresh = () => render(curKey || defaultKey, curQs, null, true)
    document.addEventListener('click', onClick)
    window.addEventListener('hashchange', onHash)
    const boot = parseHash()
    render(boot.key || defaultKey, boot.qs)
    return { el, go, refresh, get current(){ return { key: curKey, qs: curQs } } }
}

// ============ Include ============
;(function(){
    if (typeof window === 'undefined') return
    const pending = new Set()
    const ac = new AbortController()
    window.includesReady = new Promise(resolve => {window.includesResolve = resolve})
    const checkAll = () => {if (!pending.size) window.includesResolve()}
    const pickPart = (html, part) => {
        const key = part.trim()
        if (!key) return html
        const doc = new DOMParser().parseFromString(html, 'text/html')
        const nodes = key[0] === '#'
            ? [doc.getElementById(key.slice(1))].filter(Boolean)
            : [...(key[0] === '.' ? doc.getElementsByClassName(key.slice(1)) : doc.getElementsByTagName(key))]
        if (!nodes.length) throw new Error('include part not found: ' + part)
        return nodes.map(node => node.outerHTML).join('')
    }
    const loadInclude = (el) => {
        if (el._uiggInclude) return
        el._uiggInclude = true
        const url = el.getAttribute('src')
        if (!url) return
        const part = el.getAttribute('part')
        const p = fetch(url, {signal: ac.signal})
            .then(r => {if (!r.ok) throw new Error(url + ' ' + r.status); return r.text()})
            .then(html => {
                injectFragment(el, part ? pickPart(html, part) : html)
                el.dispatchEvent(new CustomEvent('uigg:include', {bubbles: true, detail: {src: url, part: part || ''}}))
                el.querySelectorAll('include').forEach(loadInclude)
            })
            .catch(e => {if (e?.name !== 'AbortError') console.error('include error:', url, e)})
            .finally(() => {pending.delete(p); checkAll()})
        pending.add(p)
    }
    const scan = (root = document) => {
        root.querySelectorAll?.('include').forEach(loadInclude)
        if (root.matches?.('include')) loadInclude(root)
    }
    scan(document)
    const observer = new MutationObserver(muts => {muts.forEach(m => m.addedNodes.forEach(n => {if (n.nodeType === 1) scan(n)}))})
    observer.observe(document.documentElement, {childList: true, subtree: true})
    window.addEventListener('pagehide', e => {if (!e.persisted) {observer.disconnect(); ac.abort()}})
    queueMicrotask(() => queueMicrotask(checkAll))
})()

// ============ API ============
const stateMap = {load: 'load', loading: 'load', empty: 'empty', error: 'error', done: 'done'}
const stateTags = ['load', 'empty', 'error', 'done']
const stateTag = status => stateTags.includes(status) ? status : 'done'
const stateItems = box => [...box.querySelectorAll(':scope > load, :scope > empty, :scope > error, :scope > done')]
const stateNormalize = v => v instanceof Node ? [v]
    : Array.isArray(v) ? v.flatMap(stateNormalize)
    : v?.text !== undefined ? [document.createTextNode(v.text)]
    : v?.html !== undefined ? stateNormalize(v.html)
    : typeof v === 'string' ? (_tpl.innerHTML = v, [..._tpl.content.childNodes])
    : v == null ? [] : [document.createTextNode(v)]
function stateContent(item, html){
    if(!item) return
    if(html === undefined) html = item.tagName === 'LOAD' || item.textContent.trim() ? undefined
        : stateMap[item.tagName.toLowerCase()] || ''
    if(html === undefined) return
    item.classList.remove('default')
    item.replaceChildren(...stateNormalize(html))
}
function state(target, status = 'done', html){
    const box = normalizeRoot(target)
    if(!box) return null
    status = stateMap[status] || status
    const tag = stateTag(status)
    let item = box.querySelector?.(`:scope > ${tag}`)
    if(!item){
        item = _(tag)
        box.appendChild(item)
    }
    stateContent(item, html)
    stateItems(box).forEach(el => el.hidden = el !== item)
    initCustomElements(box)
    return box
}
function initState(root = document){
    root = normalizeRoot(root)
    if(!root) return null
    scoped(root, 'empty, error, done').forEach(item => stateContent(item))
    return root
}
const formHooks = []
function formCollect(form){
    const data = {}, fd = new FormData(form), ignored = new Set()
    form.querySelectorAll('[name]').forEach(el => {
        if(formHooks.some(h => h.ignore?.(el))) ignored.add(el.getAttribute('name'))
    })
    const cb = new Set(), file = new Set(), num = new Set()
    form.querySelectorAll('input[name]:enabled').forEach(el => {
        const name = el.name
        if(ignored.has(name)) return
        if(el.type === 'checkbox') cb.add(name)
        else if(el.type === 'file') file.add(name)
        else if(el.type === 'number' || el.type === 'range') num.add(name)
    })
    cb.forEach(name => data[name] = fd.getAll(name).filter(Boolean))
    file.forEach(name => {
        const v = fd.get(name)
        data[name] = v && v.name ? v : null
    })
    const dup = new Set()
    for(const [name, value] of fd.entries()){
        if(ignored.has(name) || cb.has(name) || file.has(name)) continue
        if(Object.hasOwn(data, name)) dup.add(name)
        data[name] = num.has(name) && value !== '' ? Number(value) : value
    }
    dup.forEach(name => data[name] = fd.getAll(name).map(v => num.has(name) && v !== '' ? Number(v) : v))
    form.querySelectorAll('select[name]:enabled').forEach(el => {
        const name = el.name
        if(!ignored.has(name) && !(name in data)) data[name] = el.value
    })
    form.querySelectorAll('[name]').forEach(el => {
        const name = el.getAttribute('name')
        if(ignored.has(name)) return
        let val = typeof el.getData === 'function' ? el.getData() : undefined
        if(val === undefined) for(const h of formHooks){ val = h.get?.(el); if(val !== undefined) break }
        if(val !== undefined) data[name] = val
    })
    return data
}
function formSet(form, data){
    const setNative = (el, val) => {
        if(el.tagName === 'INPUT'){
            if(el.type === 'file'){if(val == null || val === '') el.value = ''; return}
            if(el.type === 'radio'){el.checked = Array.isArray(val) ? val.map(String).includes(el.value || 'on') : (el.value || 'on') === String(val); return}
            if(el.type === 'checkbox'){el.checked = Array.isArray(val) ? val.map(String).includes(el.value || 'on') : typeof val === 'boolean' ? val : val == null ? false : (el.value || 'on') === String(val); return}
            el.value = val
            if(el.type === 'range') rangeUpdate(el)
            return
        }
        if(el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') el.value = val
    }
    Object.entries(data).forEach(([name, val]) => {
        form.querySelectorAll(`[name="${name}"]`).forEach(el => {
            if(el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') setNative(el, val)
            else if(typeof el.setData === 'function') el.setData(val)
        })
    })
}
function formReset(form){
    HTMLFormElement.prototype.reset.call(form)
    form.querySelectorAll('[name], scaler, o').forEach(el => el.reset?.())
    form.querySelectorAll('input[type=range]').forEach(rangeUpdate)
    form.querySelectorAll('item.error').forEach(el => el.classList.remove('error'))
}
function formValidate(form){
    form.querySelectorAll('item.error').forEach(el=>el.classList.remove('error'))
    let allValid=true
    if(!form.checkValidity()){
        allValid=false
        form.querySelectorAll(':invalid').forEach(el=>{
            const item=el.closest('item')
            if(item)item.classList.add('error')
        })
    }
    form.querySelectorAll('.parent[required]').forEach(parent=>{
        const hasActive=parent.querySelector(':scope>o.radio.active,:scope>o.radio-done.active,:scope>o.checkbox.active,:scope>o.checkbox-done.active,:scope>o.checkbox-cancel.active')
        if(!hasActive){allValid=false;const item=parent.closest('item');if(item)item.classList.add('error')}
    })
    return allValid
}
function formController(form){
    if(form._uiggForm)return form._uiggForm
    const getBtns=()=>form.querySelectorAll('.btn-submit,button[type="submit"]')
    const ctrl={
        getData:()=>formCollect(form),
        setData:d=>formSet(form,d),
        reset:()=>formReset(form),
        validate:()=>formValidate(form),
        async submit(fn){
            if(typeof fn!=='function'){HTMLFormElement.prototype.submit.call(form);return}
            if(!formValidate(form)){const first=form.querySelector('item.error input,item.error select,item.error textarea');if(first)first.focus();return false}
            const btns=getBtns()
            btns.forEach(b=>b.disabled=true)
            try{
                return await fn(formCollect(form))
            }finally{
                btns.forEach(b=>b.disabled=false)
            }
        },
        toFormData:()=>{
            const fd=new FormData(), data=formCollect(form)
            const isFile=v=>typeof Blob!=='undefined'&&v instanceof Blob
            for(const [k,v] of Object.entries(data)){
                if(Array.isArray(v)){
                    const key=/\[\]$/.test(k)?k:`${k}[]`
                    v.forEach(i=>{if(i!=null)fd.append(key,i)})
                }
                else if(isFile(v)){fd.append(k,v)}
                else if(v!=null){fd.append(k,v)}
            }
            return fd
        }
    }
    return form._uiggForm=Object.assign(form,ctrl)
}
function initForm(root = document){
    scoped(root, 'form[auto]').forEach(f=>Uigg.form(f))
    if(initForm._bound) return
    initForm._bound = true
    document.addEventListener('click',e=>{
        const el=e.target.nodeType===3?e.target.parentElement:e.target
        const btn=el?.closest('[submit],[reset]')
        if(!btn)return
        const form=btn.closest('form[auto]')
        if(!form)return
        e.preventDefault()
        if(btn.hasAttribute('submit')&&form.onSubmit){
            formController(form).submit(form.onSubmit).catch(err=>console.warn('form submit error:',err))
        }else if(btn.hasAttribute('reset')){
            formController(form).reset()
        }
    })
    document.addEventListener('focusout',e=>{
        const el=e.target
        if(!el.matches('input,textarea')||!el.value)return
        const item=el.closest('item');if(!item)return
        el.validity.valid?item.classList.remove('error'):item.classList.add('error')
    })
}
const _bind = (str, data) => str.replace(/\{\{|\}\}|\{\s*([\w$-]+)\s*\}/g, (m, key) => {
    if(m === '{{') return '{'
    if(m === '}}') return '}'
    const v = data != null && Object.hasOwn(data, key) ? data[key] : ''
    return v == null ? '' : String(v)
})
function _renderNode(node, data){
    if(node.nodeType === 3){ node.nodeValue = _bind(node.nodeValue, data); return }
    if(node.nodeType !== 1) return
    if(node.tagName === 'EACH'){
        const from = node.getAttribute('from')
        const list = from && data != null && Object.hasOwn(data, from) ? data[from] : null
        const as = node.getAttribute('as'), tpl = [...node.childNodes], frag = document.createDocumentFragment()
        ;(Array.isArray(list) ? list : []).forEach(item => {
            const part = document.createDocumentFragment()
            tpl.forEach(n => part.append(n.cloneNode(true)))
            ;[...part.childNodes].forEach(n => _renderNode(n, as ? {[as]: item} : item))
            frag.append(part)
        })
        node.replaceWith(frag)
        return
    }
    for(const a of node.attributes) a.value = _bind(a.value, data)
    if(node.tagName === 'SCRIPT' || node.tagName === 'STYLE' || node.tagName === 'TEMPLATE') return
    ;[...node.childNodes].forEach(n => _renderNode(n, data))
}
const render = (template, data = {}, target) => {
    let frag
    if(typeof template === 'string'){
        const source = template.trim()
        if(source.includes('<') || source.includes('{')){
            _tpl.innerHTML = template
            frag = _tpl.content.cloneNode(true)
        } else {
            let el = null
            try{ el = $(source) }catch{}
            frag = (el?.content || el)?.cloneNode(true)
        }
    } else frag = (template?.content || template)?.cloneNode(true)
    if(!frag) return document.createDocumentFragment()
    if(frag.nodeType !== 11){ const wrap = document.createDocumentFragment(); wrap.append(frag); frag = wrap }
    ;[...frag.childNodes].forEach(n => _renderNode(n, data))
    if(target != null){
        target = normalizeRoot(target)
        target?.replaceChildren(frag)
        return target
    }
    return frag
}
const zoomTpl = `<swiper class="zoom anime-fade-in"><swiper-wrapper><each from="imgs" as="src"><swiper-slide><img contain src="{src}"></swiper-slide></each></swiper-wrapper><swiper-arrow></swiper-arrow><i class="ico ico-close" ignore></i><span>{index} / {total}</span></swiper>`
function zoom(list, i = 0){
    list = (Array.isArray(list) ? list : [list]).filter(Boolean)
    if(!list.length) return
    i = Math.max(0, Math.min(list.length - 1, i))
    const viewer = render(zoomTpl, {imgs: list, index: i + 1, total: list.length}).firstElementChild
    document.body.append(viewer)
    initCustomElements(viewer)
    const cnt = viewer.querySelector('span')
    const close = () => { document.removeEventListener('keydown', onKey); viewer.remove() }
    const onKey = e => {
        if(e.key === 'Escape') close()
        else if(e.key === 'ArrowLeft') viewer.prev()
        else if(e.key === 'ArrowRight') viewer.next()
    }
    viewer.addEventListener('slide', e => cnt.textContent = `${e.detail.idx + 1} / ${list.length}`)
    viewer.slideTo(i, false)
    viewer.querySelector('.ico-close').onclick = close
    document.addEventListener('keydown', onKey)
}
const zoomItems = () => {
    const items = [], seen = new Set()
    const add = (el, src) => {
        if(!src || seen.has(el)) return
        seen.add(el)
        items.push({el, src})
    }
    document.querySelectorAll('[zoom]').forEach(el => {
        if(el.closest('.zoom')) return
        const val = el.getAttribute('zoom').trim()
        if(val){ add(el, val); return }
        if(el.tagName === 'IMG'){ add(el, el.getAttribute('src')); return }
        el.querySelectorAll('img').forEach(img => {
            if(img.closest('[zoom]') === el) add(img, img.getAttribute('src'))
        })
    })
    return items
}
document.addEventListener('click', e => {
    if(e.target.closest?.('.zoom')) return
    const hit = e.target.closest?.('[zoom]')
    if(!hit) return
    const items = zoomItems()
    if(!items.length) return
    e.preventDefault()
    const clicked = e.target.closest?.('img')
    let i = items.findIndex(it => it.el === clicked)
    if(i < 0) i = items.findIndex(it => hit === it.el || hit.contains(it.el))
    zoom(items.map(it => it.src), Math.max(0, i))
})
const moneyFormats = new Map()
const money = (n, digits = 2, compact = false) => {
    if(n == null || n === '') return '--'
    n = Number(n)
    if(!Number.isFinite(n)) return '--'
    digits = Math.max(0, Math.min(20, Number(digits) || 0))
    const key = `${digits}|${compact}`
    let fmt = moneyFormats.get(key)
    if(!fmt) moneyFormats.set(key, fmt = compact ? new Intl.NumberFormat('en-US', {notation: 'compact', maximumFractionDigits: digits}) : new Intl.NumberFormat(undefined, {minimumFractionDigits: digits, maximumFractionDigits: digits}))
    return fmt.format(n)
}
const toDate = v => {
    if(v instanceof Date) return v
    if(v == null || v === '') return new Date(NaN)
    if(typeof v === 'string' && /^\d+$/.test(v)) v = Number(v)
    if(typeof v === 'number') return new Date(Math.abs(v) < 1e11 ? v * 1000 : v)
    return new Date(v)
}
const relativeFmt = new Intl.RelativeTimeFormat(undefined, {numeric: 'auto'})
const date = (v, format = 'YYYY-MM-DD HH:mm') => {
    const d = toDate(v)
    if(!d || Number.isNaN(d.getTime())) return '--'
    if(format === 'relative'){
        const s = (d - Date.now()) / 1000, a = Math.abs(s)
        if(a < 60) return isZH ? '刚刚' : 'now'
        const [u, unit] = [[31536000, 'year'], [2592000, 'month'], [86400, 'day'], [3600, 'hour'], [60, 'minute']].find(([u]) => a >= u)
        return relativeFmt.format(Math.round(s / u), unit)
    }
    const p = n => String(n).padStart(2, '0')
    return format.replace(/YYYY|MM|DD|HH|mm|ss/g, t => ({YYYY: d.getFullYear(), MM: p(d.getMonth() + 1), DD: p(d.getDate()), HH: p(d.getHours()), mm: p(d.getMinutes()), ss: p(d.getSeconds())}[t]))
}
class RequestError extends Error {
    constructor(message, type, extra = {}){
        super(message)
        this.name = 'RequestError'
        this.type = type
        Object.assign(this, extra)
    }
}
const request = async (url, options = {}) => {
    const {timeout = 10000, json, signal, ...init} = options
    const ac = new AbortController()
    let timedOut = false
    const timer = timeout > 0 ? setTimeout(() => {timedOut = true; ac.abort()}, timeout) : 0
    const onAbort = () => ac.abort()
    if(signal){
        if(signal.aborted) ac.abort()
        else signal.addEventListener('abort', onAbort, {once: true})
    }
    try{
        const res = await fetch(url, {...init, signal: ac.signal})
        if(!res.ok){
            const data = await res.text().catch(() => '')
            throw new RequestError(`HTTP ${res.status}${res.statusText ? ' ' + res.statusText : ''}`, 'http', {status: res.status, response: res, data})
        }
        const text = await res.text()
        if(!(json ?? /json/i.test(res.headers.get('content-type') || ''))) return text
        if(!text) return null
        try{ return JSON.parse(text) }
        catch(cause){ throw new RequestError('Invalid JSON', 'parse', {response: res, cause}) }
    }catch(err){
        if(err instanceof RequestError) throw err
        if(err?.name === 'AbortError' || signal?.aborted || timedOut){
            const isTimeout = timedOut && !signal?.aborted
            throw new RequestError(isTimeout ? `Request timeout (${timeout}ms)` : 'Request aborted', isTimeout ? 'timeout' : 'abort', {cause: err})
        }
        throw new RequestError(err?.message || 'Network error', 'network', {cause: err})
    }finally{
        clearTimeout(timer)
        signal?.removeEventListener('abort', onAbort)
    }
}
const poll = (fn, {interval = 3000, backoff = 1.5, max = 30000, immediate = true, signal} = {}) => {
    let delay = interval, timer = 0, stopped = false, running = false
    const stop = () => {stopped = true; clearTimeout(timer); document.removeEventListener('visibilitychange', onVis); signal?.removeEventListener('abort', stop)}
    const schedule = () => {clearTimeout(timer); if(!stopped && !document.hidden) timer = setTimeout(run, delay)}
    const run = async () => {
        if(stopped || running) return
        running = true
        try{
            if(await fn() === false) return stop()
            delay = interval
        }catch{ delay = Math.min(max, delay * backoff) }
        finally{ running = false; schedule() }
    }
    const onVis = () => document.hidden ? clearTimeout(timer) : run()
    document.addEventListener('visibilitychange', onVis)
    signal?.addEventListener('abort', stop, {once: true})
    if(signal?.aborted) stop()
    else immediate ? run() : schedule()
    return stop
}
function alone(elements){
    if(!elements) return
    if(typeof elements === 'string') elements = $$(elements)
    if(!elements.forEach) elements = [elements]
    elements.forEach(function(el){
        let txt = el.textContent || ''
        let aloneEl = txt.split('')
        let html = ''
        for(let i = 0; i < aloneEl.length; i++){html += `<z>${(aloneEl[i] === ' ' ? '&nbsp;' : aloneEl[i])}</z>`}
        el.innerHTML = html
    })
}
function touch(selector, direction, callback, threshold = 100){
    const el = typeof selector === 'string' ? $(selector) : selector
    if(!el || !callback) return
    const prev = el.style.touchAction, ac = new AbortController(), {signal} = ac
    let sx = NaN, sy = NaN; el.style.touchAction = 'pan-y'
    el.addEventListener('pointerdown', e => { sx = e.pageX; sy = e.pageY }, {signal})
    el.addEventListener('pointercancel', () => { sx = sy = NaN }, {signal})
    el.addEventListener('pointerup', e => {
        const dx = e.pageX - sx, dy = e.pageY - sy
        sx = sy = NaN
        const adx = Math.abs(dx), ady = Math.abs(dy), dir = adx > ady ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down')
        if(Math.max(adx, ady) >= threshold && (direction === 'all' || direction === dir)) callback.call(el, dir)
    }, {signal})
    return {off: () => { ac.abort(); el.style.touchAction = prev }}
}

// ============ Components ============
function isStateLoad(el){
    return el.parentElement && el.parentElement !== document.body
}
class Load extends HTMLElement {
    connectedCallback(){
        if(isStateLoad(this) || this._timer) return
        this.hide()
        this._timer = setTimeout(() => {this._timer = null; this.hide()}, 6000)
    }
    hide(){this.style.display = 'none'}
}
class Music extends HTMLElement {
    connectedCallback(){
        this.render()
        this.bind()
    }
    render(){
        if(this._rendered) return
        this._rendered = true
        this.classList.add('ico')
        const audio = this.querySelector('audio')
        if(!audio) return
        audio.id = 'music'
        audio.autoplay = true
        audio.loop = true
        if(this.hasAttribute('pause')) audio.pause()
        this._audio = audio
    }
    bind(){
        if(this._bound || !this._audio) return
        this._bound = true
        this.addEventListener('click', () => {
            const audio = this._audio
            if(audio.paused){
                this.removeAttribute('pause')
                audio.play().catch(() => {})
            } else {
                this.setAttribute('pause', '')
                audio.pause()
            }
        })
    }
}
class Name extends HTMLElement {
    connectedCallback(){this.render()}
    render(){
        if(this._rendered) return
        this._rendered = true
        this.classList.add('anime-fade-in-down')
        const searchInput = this.querySelector('name-search input')
        if(searchInput){
            const icon = _('i', {class:'ico ico-search'})
            searchInput.parentElement?.insertBefore(icon, searchInput)
        }
        this.querySelectorAll('h2, name-logo').forEach(el => {
            const u = _('u')
            el.parentElement?.insertBefore(u, el.nextSibling)
        })
    }
}
class Nav extends HTMLElement {
    connectedCallback(){
        if(!this._rendered){
            this.render()
        } else if(this._space && this._space.parentElement !== this.parentElement){
            this._space.remove()
            this.parentElement?.insertBefore(this._space, this)
        }
    }
    render(){
        if(this._rendered) return
        this._rendered = true
        this.classList.add('anime-fade-in-up')
        const space = _('space')
        this._space = space
        this.parentElement?.insertBefore(space, this)
        if(this.hasAttribute('uigg')){
            const fillColor = this.getAttribute('uigg') || '#fff'
            const svg = _('div')
            svg.innerHTML = `<svg viewBox="0 0 640 80"><path d="M437.5,0c-59.55,0-53.55,69.83-117.5,69.83S262.05,0,202.5,0H10C4.48,0,0,4.48,0,10v70h640V10c0-5.52-4.48-10-10-10h-192.5Z" fill="${fillColor}"/></svg>`
            this.prepend(svg.firstElementChild)
            const lis = this.querySelectorAll('li')
            const num = lis.length
            const midIdx = num === 3 ? 1 : num === 5 ? 2 : lis.length - 1
            if(lis[midIdx]) lis[midIdx].classList.add('midel')
        }
    }
}
class Tab extends HTMLElement {
    connectedCallback(){
        this.render()
        this.bind()
    }
    render(){
        if(this._rendered) return
        this._rendered = true
        this.querySelectorAll('tab-group').forEach(g => g.classList.add('anime-fade-in'))
    }
    bind(){
        if(this._bound) return
        this._bound = true
        this.addEventListener('click', e => {
            const li = e.target.closest?.('li')
            if(!li || li.parentElement?.parentElement !== this) return
            const idx = [...li.parentElement.children].indexOf(li)
            li.classList.add('active')
            li.parentElement.querySelectorAll(':scope > li').forEach(l => l !== li && l.classList.remove('active'))
            this.querySelectorAll(':scope > tab-cont > *').forEach((c, i) => c.classList.toggle('active', i === idx))
        })
    }
}
class Pop extends HTMLElement {
    connectedCallback(){
        this.render()
        this.bind()
    }
    render(){
        if(this._rendered) return
        this._rendered = true
        this.setAttribute('popover', '')
        this.classList.add('anime-fade-in')
        const main = this.querySelector('pop-main')
        if(main){
            const dir = {left:'left', right:'right', top:'down', bottom:'up'}[['left', 'right', 'top', 'bottom'].find(a => this.hasAttribute(a))]
            main.classList.add(dir ? `anime-fade-in-${dir}` : 'anime-zoom-in')
        }
        const closeBtn = this.querySelector('pop-title .close')
        if(closeBtn){
            closeBtn.classList.add('ico')
            closeBtn.parentElement?.insertBefore(_('u'), closeBtn)
        }
    }
    bind(){
        if(this._bound) return
        this._bound = true
        this.addEventListener('click', e => {if(e.target === this || e.target.closest?.('.close')) this.hidePopover()})
    }
}
class Menu extends HTMLElement {
    connectedCallback(){
        this.render()
        this.bind()
        if(!this._resizeHandler){
            this._resizeHandler = () => {
                const menuCont = this._menuCont
                if(!menuCont) return
                menuCont.style.display = isMobileView() ? 'none' : ''
                this.querySelectorAll('menu-group').forEach(g => g.style.display = '')
            }
            window.addEventListener('resize', this._resizeHandler)
        }
    }
    render(){
        if(this._rendered) return
        this._rendered = true
        const xBtn = _('x', {class:'ico'})
        this._xBtn = xBtn
        this.appendChild(xBtn)
        const menuCont = this.querySelector('menu-cont')
        this._menuCont = menuCont
        if(isMobileView() && menuCont) menuCont.style.display = 'none'
        menuCont?.classList.add('anime-fade-in')
        this.querySelectorAll('menu-group').forEach(g => g.classList.add('anime-fade-in'))
    }
    bind(){
        if(this._bound) return
        this._bound = true
        const menuCont = this._menuCont
        this._xBtn.addEventListener('click', () => {
            if(menuCont) menuCont.style.display = menuCont.style.display === 'none' ? 'block' : 'none'
        })
        menuCont?.addEventListener('click', e => {
            const a = e.target.closest('a')
            if(!a || !isMobileView()) return
            const li = a.parentElement
            if(li?.tagName === 'LI' && li.parentElement?.tagName?.toLowerCase() === 'menu-cont'){
                const group = a.nextElementSibling
                if(group?.tagName?.toLowerCase() === 'menu-group'){
                    const isVisible = group.offsetParent !== null
                    menuCont.querySelectorAll(':scope > li > menu-group').forEach(g => g.style.display = 'none')
                    if(!isVisible) group.style.display = 'block'
                    return
                }
                return
            }
            menuCont.style.display = 'none'
        })
    }
}
class Scaler extends HTMLElement {
    connectedCallback(){
        if(this._rendered) return
        this._rendered = true
        const input = this.querySelector('input')
        if(!input) return
        this._input = input
        if(input.type === 'text') input.type = 'number'
        const reduce = _('a', {class:'btn ico ico-reduce'})
        const add = _('a', {class:'btn ico ico-add'})
        input.parentElement?.insertBefore(reduce, input)
        input.parentElement?.insertBefore(add, input.nextSibling)
        input.addEventListener('input', () => {if(!Number(input.value)) input.value = ''})
        this.addEventListener('click', e => {
            const add = e.target.closest?.('.ico-add')
            if(!add && !e.target.closest?.('.ico-reduce')) return
            try{ add ? input.stepUp() : input.stepDown() }
            catch{ input.value = (Number(input.value) || 0) + (add ? 1 : -1) }
        })
    }
    getData(){return this._input?.value ?? ''}
    setData(v){if(this._input) this._input.value = v}
    reset(){if(this._input) this._input.value = this._input.defaultValue}
}
class Choice extends HTMLElement {
    connectedCallback(){
        if(!this._rendered){
            this._rendered = true
            const top = () => this.querySelector(':scope>a')
            this.getData = () => top()?.textContent.trim() || ''
            this.setData = v => {
                const a = top()
                if(!a) return
                this.querySelectorAll('choice-list a').forEach(i => {
                    if(i.textContent.trim() === String(v)) a.innerHTML = i.innerHTML
                })
            }
            this.addEventListener('click', () => this.classList.toggle('active'))
            this.querySelectorAll('choice-list a').forEach(a => a.addEventListener('click', function(){const t=top();if(t)t.innerHTML=this.innerHTML}))
            this._outside = e => {if(!this.contains(e.target)) this.classList.remove('active')}
        }
        document.addEventListener('click', this._outside)
    }
    reset(){
        const a = this.querySelector(':scope>a')
        const first = this.querySelector('choice-list a')
        if(a && first) a.innerHTML = first.innerHTML
    }
}
class Progress extends HTMLElement {
    connectedCallback(){
        this._progress()
        if(!this._progressObserve){
            this._progressObserve = new MutationObserver(() => this._progress())
        }
        this._progressObserve.observe(this, {attributes: true, attributeFilter: ['color', 'value', 'max']})
    }
    getData(){return parseFloat(this.getAttribute('value')) || 0}
    setData(v){this.setAttribute('value', Math.max(0, Math.min(parseFloat(this.getAttribute('max')) || 100, parseFloat(v) || 0)));this._progress()}
    _progress(){
        const color = this.getAttribute('color')
        if(color){
            this.style.color = color
            this.style.setProperty('--progress-color', color)
        }
        if(this.hasAttribute('circle')){
            const max = parseFloat(this.getAttribute('max')) || 100
            const val = parseFloat(this.getAttribute('value')) || 0
            this.style.setProperty('--progress-value', Math.max(0, Math.min(100, val / max * 100)) + '%')
        }
    }
}
class Drop extends HTMLElement {
    connectedCallback(){
        this.render()
        this.bind()
    }
    render(){
        if(this._rendered) return
        this._rendered = true
        const dropList = this.querySelector('drop-list')
        if(!dropList) return
        this._dropList = dropList
        dropList.setAttribute('popover', '')
        linkAnchor(this, dropList)
        dropList.parentElement?.insertBefore(_('i', {class:'ico ico-alone-right'}), dropList)
        const dropCont = _('drop-cont')
        const firstLi = dropList.querySelector('li')
        if(firstLi) dropCont.innerHTML = firstLi.innerHTML
        this._dropCont = dropCont
        this.appendChild(dropCont)
        dropList.classList.add('anime-fade-in')
        dropList.querySelectorAll('li').forEach(li => {
            const subDrop = li.querySelector('drop-list')
            if(subDrop) li.insertBefore(_('i', {class:'ico ico-alone-right'}), subDrop)
        })
    }
    bind(){
        if(this._bound) return
        this._bound = true
        const dropList = this._dropList, dropCont = this._dropCont
        if(!dropList) return
        dropCont.addEventListener('pointerdown', () => {this._dropOpen = dropList.matches(':popover-open')})
        dropCont.addEventListener('click', () => {
            if(this._dropOpen) dropList.hidePopover()
            else dropList.showPopover()
            this._dropOpen = false
        })
        dropList.addEventListener('toggle', () => this.classList.toggle('active', dropList.matches(':popover-open')))
        dropList.querySelectorAll('li').forEach(li => {
            if(li.querySelector('drop-list')) return
            li.addEventListener('click', () => {
                dropCont.innerHTML = li.innerHTML
                dropList.hidePopover()
            })
        })
    }
}
class Rate extends HTMLElement {
    connectedCallback(){
        if(!this.children.length)this.innerHTML = '<i class="ico"></i>'.repeat(5)
        this.onclick = e => {
            if(!this.hasAttribute('edit'))return
            const idx = [...this.children].indexOf(e.target.closest?.('i'))
            if(idx > -1)this.setData(idx + 1)
        }
        this._rate()
    }
    getData(){return parseInt(this.getAttribute('value')) || 0}
    setData(v){
        this.setAttribute('value', Math.max(0, Math.min(this.children.length || 5, parseInt(v) || 0)))
        this._rate()
    }
    _rate(){const v = this.getData();this.querySelectorAll('i').forEach((i,idx) => i.classList.toggle('active', idx < v))}
}
class Hop extends HTMLElement {
    connectedCallback(){
        this.render()
        this.bind()
    }
    render(){
        if(this._rendered) return
        this._rendered = true
        const hopCont = this.querySelector('hop-cont')
        if(!this.querySelector(':scope > a') || !hopCont) return
        this._hopCont = hopCont
        hopCont.setAttribute('popover', '')
        linkAnchor(this, hopCont)
        hopCont.classList.add('anime-fade-in')
    }
    bind(){
        if(this._bound) return
        this._bound = true
        const hopA = this.querySelector(':scope > a')
        const hopCont = this._hopCont
        if(!hopA || !hopCont) return
        hopA.addEventListener('pointerdown', () => {this._hopOpen = hopCont.matches(':popover-open')})
        hopA.addEventListener('click', e => {
            const isOpen = e.detail === 0 ? hopCont.matches(':popover-open') : this._hopOpen
            if(isOpen) hopCont.hidePopover()
            else hopCont.showPopover()
            this._hopOpen = false
        })
        hopCont.addEventListener('click', () => hopCont.hidePopover())
    }
}
class Fold extends HTMLElement {
    connectedCallback(){
        const foldTitles = this.querySelectorAll('fold-title')
        foldTitles.forEach(u => u.querySelector('u')?.parentElement?.appendChild(_('s', {class:'ico ico-alone-bottom'})))
        this.querySelectorAll('fold-cont').forEach(c => c.classList.add('anime-fade-in'))
        if(this.getAttribute('show') === ''){
            this.querySelectorAll('fold-group').forEach(g => g.classList.add('active'))
            foldTitles.forEach(t => t.addEventListener('click', () => {t.closest('fold-group')?.classList.toggle('active')}))
        }else{
            foldTitles.forEach(t => t.addEventListener('click', function(){
                const fg = this.closest('fold-group')
                if(fg?.classList.contains('active')){fg.classList.remove('active')}
                else{
                    this.closest('fold')?.querySelectorAll('fold-group').forEach(g => g.classList.remove('active'))
                    fg?.classList.add('active')
                }
            }))
        }
    }
}
class Crumb extends HTMLElement {
    connectedCallback(){this.render()}
    render(){
        if(this._rendered) return
        this._rendered = true
        this.querySelectorAll('li').forEach((li, idx) => {
            li.prepend(_('i', {class: idx === 0 ? 'ico ico-home' : 'ico ico-alone-right'}))
        })
    }
}
class Notice extends HTMLElement {
    connectedCallback(){this.render()}
    render(){
        if(this._rendered) return
        this._rendered = true
        const href = this.getAttribute('href') || ''
        const children = [...this.children]
        this.innerHTML = `<i class="ico ico-volume"></i><notice-cont><aside></aside></notice-cont>${href ? `<a href="${href}" class="ico ico-more-horizontal"></a>` : ''}`
        this.querySelector('notice-cont aside').append(...children)
    }
}
const parseSwiperView = raw => {
    raw = `${raw ?? ''}`.trim()
    if(!raw) return {base: 1, points: []}
    if(!/[,:;]/.test(raw)) return {base: Math.max(1, parseInt(raw) || 1), points: []}
    const points = []
    raw.split(/[;,]/).forEach(part => { const [bp, view] = part.trim().split(/[:=]/); const min = parseInt(bp), val = parseInt(view); if(min > 0 && val > 0) points.push([min, val]) })
    points.sort((a,b)=>a[0]-b[0])
    return {base: points[0]?.[1] ?? 1, points}
}
class Swiper extends HTMLElement {
    connectedCallback(){
        const w = this._w = this.querySelector('swiper-wrapper')
        if(!w) return
        const s = [...w.children], len = s.length
        if(!len) return
        const vert = this.hasAttribute('vertical')
        const d = vert ? 'Y' : 'X'
        const fade = this.hasAttribute('fade')
        const loop = this.hasAttribute('loop') && len > 1
        const useTranslateLoop = loop && !fade
        const isThumb = this.hasAttribute('thumb')
        const {base, points} = parseSwiperView(this.getAttribute('view'))
        const size = () => vert ? this.offsetHeight : this.offsetWidth
        const getView = () => {
            if(fade) return 1
            const ww = document.documentElement.clientWidth || window.innerWidth || 0
            let cur = base
            for(const [bp, view] of points) if(ww >= bp) cur = view
            return Math.max(1, cur)
        }
        let v = getView(), idx = 0, drag = false, down = false, sX = 0, dX = 0, pp = 0, moved = false, wheelBusy = false, n = 1
        let slides = s
        if(useTranslateLoop){
            n = Math.max(base, ...(points.map(([,view]) => view)), 1)
            for(let i = 0; i < n; i++) w.appendChild(s[i % len].cloneNode(true))
            for(let i = n - 1; i >= 0; i--) w.insertBefore(s[((len - n + i) % len + len) % len].cloneNode(true), w.firstChild)
            slides = [...w.children]
            idx = n
        }
        if(vert && this.offsetHeight < 10) this.style.height = '100vh'
        this.style.setProperty('--swiper-view', v)
        const unit = () => 100 / v
        const wrapIndex = i => ((i % len) + len) % len
        const realOf = i => fade ? wrapIndex(i) : useTranslateLoop ? wrapIndex(i - n) : i
        this._realOf = realOf
        const maxIdx = () => fade ? len - 1 : useTranslateLoop ? slides.length - v : Math.max(0, len - v)
        const clamp = i => Math.max(0, Math.min(maxIdx(), i))
        const dot = this.querySelector('swiper-dot')
        const upDot = i => dot && [...dot.children].forEach((d, j) => d.classList.toggle('active', j === i))
        const renderDot = () => dot && (dot.innerHTML = '<i></i>'.repeat(loop ? len : Math.max(1, len - v + 1)))
        const setThumb = i => {
            if(!isThumb) return
            i = Math.max(0, Math.min(fade || !useTranslateLoop ? len - 1 : slides.length - 1, i))
            const real = this._realIndex = realOf(i)
            this._activeDisplayIndex = i
            upDot(real)
            slides.forEach((sl, j) => sl.classList.toggle('active', j === i))
            return real
        }
        const markView = i => slides.forEach((sl, j) => sl.classList.toggle('view', fade ? j === i : j >= i && j < i + v))
        const go = (i, anim = true, emit = true) => {
            i = fade ? (loop ? wrapIndex(i) : clamp(i)) : (useTranslateLoop ? i : clamp(i))
            if(!fade){
                w.style.transition = anim ? 'transform .3s' : 'none'
                w.style.transform = `translate${d}(${-i * unit()}%)`
            }
            idx = i
            this._realIndex = realOf(i)
            markView(i)
            upDot(this._realIndex)
            if(emit) this.dispatchEvent(new CustomEvent('slide', {detail: {idx: this._realIndex}}))
        }
        const syncView = () => {
            const nv = getView()
            if(nv === v) return
            v = nv
            this.style.setProperty('--swiper-view', v)
            renderDot()
            go(loop ? idx : clamp(idx), false, false)
            if(isThumb && this._activeDisplayIndex >= 0) setThumb(this._activeDisplayIndex)
        }
        const fixLoop = () => {
            if(!useTranslateLoop) return false
            if(idx >= n + len) go(idx - len, false, false)
            else if(idx < n) go(idx + len, false, false)
            else return false
            return true
        }
        this.slideTo = (i, anim = true, emit = true) => {
            if(fade){
                go(i, anim, emit)
                setThumb(idx)
                return
            }
            const display = useTranslateLoop ? wrapIndex(i) + n : i
            let start = idx
            if(display < start) start = display
            else if(display >= start + v) start = display - v + 1
            if(!useTranslateLoop) start = clamp(start)
            go(start, anim, emit)
            setThumb(display)
        }
        const move = dir => {
            if(useTranslateLoop){
                if(fixLoop()) w.offsetWidth
                go(idx + dir)
                return true
            }
            const i = idx + dir
            if(!loop && (i < 0 || i > maxIdx())) return false
            go(i)
            return true
        }
        this.next = () => move(1)
        this.prev = () => move(-1)
        w.addEventListener('transitionend', e => { if(!fade && e.target === w) fixLoop() })
        if(dot){
            renderDot()
            dot.addEventListener('click', e => {
                const i = [...dot.children].indexOf(e.target)
                if(i >= 0) this.slideTo(i)
            })
        }
        const warpTo = t => {
            const off = t - idx
            const shift = off > len / 2 && idx + len <= maxIdx() ? len : off < -len / 2 && idx - len >= 0 ? -len : 0
            if(!shift) return
            idx += shift
            pp -= shift * unit()
            w.style.transition = 'none'
            w.style.transform = `translate${d}(${pp}%)`
            w.offsetWidth
        }
        const endDrag = () => {
            down = false
            if(!drag) return
            drag = false
            const m = size()
            if(fade){
                const i = idx + (dX > 0 ? -1 : 1)
                go(moved && Math.abs(dX) > m / 5 ? i : idx)
                return
            }
            const stepPx = m / v
            const delta = useTranslateLoop ? (pp + idx * unit()) / unit() : dX / stepPx
            const steps = moved && Math.abs(delta) * stepPx > Math.min(stepPx * .3, 300) ? Math.max(1, Math.round(Math.abs(delta))) : 0
            if(moved) this._clickBlockUntil = Date.now() + 120
            if(!steps) return go(idx)
            const dir = delta > 0 ? -1 : 1
            if(!useTranslateLoop) return go(clamp(idx + dir * steps))
            const t = n + wrapIndex(idx - n + dir * Math.min(steps, len - 1))
            warpTo(t)
            go(t)
        }
        this.addEventListener('pointerdown', e => {
            if(e.target.closest?.('[ignore], swiper-arrow, swiper-dot')) return
            down = drag = true
            sX = vert ? e.clientY : e.clientX
            dX = 0
            pp = -idx * unit()
            moved = false
            this._clickBlockUntil = 0
            this.setPointerCapture(e.pointerId)
            if(!fade){ w.style.transition = 'none'; w.style.transform = `translate${d}(${pp}%)` }
            e.preventDefault()
        })
        ;['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => this.addEventListener(t, endDrag))
        this.addEventListener('pointermove', e => {
            dX = (vert ? e.clientY : e.clientX) - sX
            moved = moved || Math.abs(dX) > 3
            if(!drag){if(down && moved) this._clickBlockUntil = Date.now() + 120; return}
            if(fade) return
            const min = -maxIdx() * unit()
            let p = -idx * unit() + dX / size() * 100
            if(loop) p = Math.max(min, Math.min(0, p))
            else if(p > 0) p *= .35
            else if(p < min) p = min + (p - min) * .35
            pp = p
            w.style.transform = `translate${d}(${p}%)`
        })
        this.addEventListener('click', e => {
            if(Date.now() < (this._clickBlockUntil || 0)){e.preventDefault(); e.stopImmediatePropagation(); return}
            if(e.target.closest?.('a')) return
            const sl = e.target.closest?.('swiper-slide[href]')
            if(!sl || !this.contains(sl)) return
            const href = sl.getAttribute('href')
            if(!href) return
            const target = sl.getAttribute('target')
            target ? window.open(href, target) : location.href = href
        }, true)
        if(vert || this.hasAttribute('wheel')) this.addEventListener('wheel', e => {
            e.preventDefault()
            if(wheelBusy) return
            wheelBusy = true
            e.deltaY > 0 ? this.next() : this.prev()
            setTimeout(() => wheelBusy = false, 350)
        }, {passive: false})
        const arr = this.querySelector('swiper-arrow')
        if(arr) arr.innerHTML = '<swiper-prev></swiper-prev><swiper-next></swiper-next>'
        const pv = this.querySelector('swiper-prev'), nx = this.querySelector('swiper-next')
        if(pv){ pv.classList.add('ico', vert ? 'ico-alone-top' : 'ico-alone-left'); pv.addEventListener('click', () => this.prev()) }
        if(nx){ nx.classList.add('ico', vert ? 'ico-alone-bottom' : 'ico-alone-right'); nx.addEventListener('click', () => this.next()) }
        const ap = parseFloat(this.getAttribute('autoplay')) * 1000
        let tid = 0
        const auto = () => this.next() || go(0, false)
        const run = () => tid = setInterval(auto, ap)
        if(ap){
            run()
            this.addEventListener('pointerenter', () => clearInterval(tid))
            this.addEventListener('pointerleave', run)
        }
        if(points.length && !this._viewResizeBound){
            this._viewResizeBound = 1
            window.addEventListener('resize', syncView)
            window.addEventListener('orientationchange', syncView)
        }
        const role = this.hasAttribute('gallery') ? 'gallery' : this.hasAttribute('thumb') ? 'thumb' : ''
        if(role){
            const key = (this.getAttribute(role) ?? '').trim()
            setTimeout(() => {
                const attr = role === 'gallery' ? 'thumb' : 'gallery'
                const other = $$(`swiper[${attr}]`).find(el => el !== this && !el._thumbLinked && (el.getAttribute(attr) ?? '').trim() === key)
                if(!other) return
                const gallery = role === 'gallery' ? this : other
                const thumb = role === 'gallery' ? other : this
                if(gallery._thumbLinked || thumb._thumbLinked) return
                if(typeof gallery.slideTo !== 'function' || typeof thumb.slideTo !== 'function') return
                gallery._thumbLinked = thumb._thumbLinked = true
                gallery.addEventListener('slide', e => thumb.slideTo(e.detail.idx))
                thumb.addEventListener('click', e => {
                    if(Date.now() < (thumb._clickBlockUntil || 0)) return
                    const sl = e.target.closest?.('swiper-slide')
                    if(!sl) return
                    const i = [...thumb._w.children].indexOf(sl)
                    if(i < 0) return
                    gallery.slideTo(thumb._realOf?.(i) ?? i)
                })
                thumb.slideTo(gallery._realIndex ?? 0)
            }, 0)
        }
        if(s.some(sl => sl.hasAttribute('hash'))){
            const sync = () => {
                const h = location.hash.slice(1)
                const i = s.findIndex(sl => sl.getAttribute('hash') === h)
                if(i >= 0) this.slideTo(i)
            }
            window.addEventListener('hashchange', sync)
            sync()
        }
        go(idx, false)
    }
}
function pageRender(el){
    const draw = () => {
        const total = parseInt(el.getAttribute('total')) || 0
        const limit = parseInt(el.getAttribute('limit')) || 10
        const pages = Math.max(1, Math.ceil(total / limit))
        const p = Math.min(pages, Math.max(1, parseInt(el.getAttribute('page')) || 1))
        el.setAttribute('page', p)
        if(pages <= 1){el.innerHTML = ''; return}
        let start = Math.max(1, p - 2)
        let end = Math.min(pages, start + 4)
        if(end - start < 4) start = Math.max(1, end - 4)
        let html = ''
        html += `<a class="ico ico-alone-side-left" data-action="first" ${p<=1?'disabled':''}></a>`
        html += `<a class="ico ico-alone-left" data-action="prev" ${p<=1?'disabled':''}></a>`
        html += '<ul>'
        for(let i = start; i <= end; i++) html += `<a ${i===p?'class="active"':''} data-page="${i}">${i}</a>`
        html += '</ul>'
        html += `<a class="ico ico-alone-right" data-action="next" ${p>=pages?'disabled':''}></a>`
        html += `<a class="ico ico-alone-side-right" data-action="last" ${p>=pages?'disabled':''}></a>`
        html += `<span>${p}/${pages}</span>`
        html += `<input type="text" data-jump>`
        html += `<a class="ico ico-arrow-enter" data-action="go"></a>`
        el.innerHTML = html
    }
    if(!el._pageBound){
        el._pageBound = true
        const param = el.getAttribute('param')
        const go = (pg, push = true) => {
            const total = parseInt(el.getAttribute('total')) || 0
            const limit = parseInt(el.getAttribute('limit')) || 10
            const pages = Math.max(1, Math.ceil(total / limit))
            pg = parseInt(pg) || (parseInt(el.getAttribute('page')) || 1)
            pg = Math.min(pages, Math.max(1, pg))
            el.setAttribute('page', pg)
            if(param && push){
                const url = new URL(location)
                url.searchParams.set(param, pg)
                history.pushState(null, '', url)
            }
            el.dispatchEvent(new CustomEvent('pagechange', {
                detail: {page: pg, limit, total, pages},
                bubbles: true
            }))
            draw()
        }
        el._pageGo = go
        el.jumpTo = (pg, newTotal) => {
            if(newTotal !== undefined) el.setAttribute('total', newTotal)
            go(pg)
        }
        if(param){
            const v = parseInt(new URLSearchParams(location.search).get(param))
            if(!Number.isNaN(v)) el.setAttribute('page', v)
            window.addEventListener('popstate', () => {
                if(!el.isConnected) return
                const p = parseInt(new URLSearchParams(location.search).get(param))
                go(Number.isNaN(p) ? 1 : p, false)
            })
        }
        el.addEventListener('click', e => {
            const target = e.target.closest?.('[data-action], [data-page]')
            if(!target) return
            const pageNum = parseInt(target.dataset.page)
            if(pageNum) return go(pageNum)
            const action = target.dataset.action
            const cur = parseInt(el.getAttribute('page')) || 1
            if(action === 'go'){
                const val = parseInt(el.querySelector('[data-jump]')?.value)
                if(val) go(val)
            }else if(action === 'first') go(1)
            else if(action === 'prev') go(cur - 1)
            else if(action === 'next') go(cur + 1)
            else if(action === 'last') go(Math.max(1, Math.ceil((parseInt(el.getAttribute('total')) || 0) / (parseInt(el.getAttribute('limit')) || 10))))
        })
        el.addEventListener('keydown', e => {
            if(e.key === 'Enter' && e.target.matches?.('[data-jump]')){
                e.stopPropagation()
                const val = parseInt(e.target.value)
                if(val) go(val)
            }
        })
    }
    draw()
}

// ============ Lifecycle ============
const semanticElements = [
    ['load', Load], ['music', Music], ['name', Name], ['nav', Nav],
    ['tab', Tab], ['pop', Pop], ['menu', Menu], ['scaler', Scaler],
    ['choice', Choice], ['progress', Progress], ['drop', Drop],
    ['rate', Rate], ['hop', Hop], ['fold', Fold],
    ['crumb', Crumb], ['notice', Notice], ['swiper', Swiper]
]
function mountElement(el, Cls, tag){
    if(el._uiggElement) return el
    Object.setPrototypeOf(el, Cls.prototype)
    el._uiggElement = tag
    el.connectedCallback?.()
    return el
}
function initCustomElements(root = document){
    root = normalizeRoot(root)
    if(!root) return null
    semanticElements.forEach(([tag, Cls]) => scoped(root, tag).forEach(el => mountElement(el, Cls, tag)))
    return root
}

// ============ Init ============
function initPage(root = document){scoped(root, 'page').forEach(el => pageRender(el))}
let _langData = null
let _langLoad = null
let _langBound = false
function writeLang(data, root = document){
    scoped(root, '[lang]:not(html)').forEach(el => el.innerHTML = langRead(el.getAttribute('lang'), data))
    scoped(root, '[lang-placeholder]').forEach(el => el.placeholder = langRead(el.getAttribute('lang-placeholder'), data))
    scoped(root, '[lang-value]').forEach(el => el.setAttribute('value', langRead(el.getAttribute('lang-value'), data)))
    scoped(root, '[lang-content]').forEach(el => el.setAttribute('content', langRead(el.getAttribute('lang-content'), data)))
}
function langLoad(root = document){
    if(_langData) return writeLang(_langData, root), Promise.resolve()
    if(_langLoad) return _langLoad
    if(scoped(root, '[lang]').length === 0 && scoped(document, '[lang]').length === 0) return Promise.resolve()
    const langType = getCookie('lang') || 'en'
    _langLoad = fetch(`../lang/${langType}.json`).then(async r => {
        if(!r.ok){_langLoad = null; return}
        _langData = await r.json()
        writeLang(_langData, root)
    }).catch(() => {_langLoad = null})
    return _langLoad
}
function initLang(){
    if(!_langBound){
        _langBound = true
        $$('[lang-set]').forEach(el => el.addEventListener('click', function(){
            setCookie('lang', this.getAttribute('lang-set'), '72')
            location.reload()
        }))
    }
    return langLoad()
}
function initFullscreen(root = document){
    scoped(root, '.fullscreen').forEach(el => {
        if(el._uiggFullscreenInit) return
        el._uiggFullscreenInit = true
        el.classList.add('ico')
        el.addEventListener('click', function(){
            if(!document.fullscreenElement){
                document.documentElement.requestFullscreen?.() || document.documentElement.webkitRequestFullscreen?.() || document.documentElement.mozRequestFullScreen?.()
            }else{document.exitFullscreen?.() || document.webkitExitFullscreen?.() || document.mozCancelFullScreen?.()}
        })
    })
    if(initFullscreen._bound) return
    document.addEventListener('fullscreenchange', () => {$$('.fullscreen').forEach(el => el.classList.toggle('active', !!document.fullscreenElement))})
    initFullscreen._bound = true
}
function initAudio(){
    document.addEventListener('click', (e) => {
        const cls = e.target.className
        if(typeof cls === 'string' && cls.includes('audio-')){
            const match = cls.match(/audio-(\w+)/)
            if(!match) return
            const audioName = match[1]
            const audioId = 'audio-' + audioName
            let audio = document.getElementById(audioId)
            if(!audio){
                audio = _('audio')
                audio.id = audioId
                audio.src = `//ui.gg/lib/media/${audioName}.mp3`
                document.body.appendChild(audio)
            }
            audio.play().catch(() => {})
        }
    })
}
function scrollAnim(box, to){
    const from = box.scrollTop, start = performance.now()
    const step = now => {
        const p = Math.min((now - start) / 500, 1)
        box.scrollTop = from + (to - from) * (p < .5 ? 2*p*p : -1 + (4 - 2*p)*p)
        if(p < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
}
function initSmooth(root = document){
    scoped(root, '.smooth').forEach(a => a.onclick = e => {
        const href = a.getAttribute('href')
        if(!href || href[0] !== '#' || !$(href)) return
        e.preventDefault()
        const el = $(href)
        let box = el.parentElement
        while(box && box !== document.body && box.scrollHeight <= box.clientHeight) box = box.parentElement
        if(!box || box === document.body) box = document.scrollingElement
        const top = el.getBoundingClientRect().top - (box === document.scrollingElement ? 0 : box.getBoundingClientRect().top)
        scrollAnim(box, box.scrollTop + top)
    })
}
function initTop(root = document){
    scoped(root, '.top.btn').forEach(el => el.classList.add('ico', 'ico-alone-top'))
    scoped(root, '.top').forEach(btn => btn.onclick = e => {
        e.preventDefault()
        scrollAnim(document.scrollingElement, 0)
    })
}
function initReturn(root = document){scoped(root, '.return').forEach(a => {if(a._uiggReturnInit) return; a._uiggReturnInit = true; a.addEventListener('click', () => history.back(-1))})}
function initPopLinks(root = document){
    scoped(root, 'a[pop]').forEach(a => {
        if(a._uiggPopLinkInit) return
        a._uiggPopLinkInit = true
        a.addEventListener('click', function(){
            const popId = this.getAttribute('pop')
            const pop = $(`pop[pop="${popId}"]`)
            if(pop) pop.showPopover()
        })
    })
}
const toggleClasses = new Set(['checkbox', 'checkbox-done', 'checkbox-cancel', 'favorite', 'star', 'visibility', 'password', 'mic', 'volume', 'muzak', 'phonecard', 'cinema', 'camera', 'aim', 'semaphore', 'suitcase', 'light', 'thumb-up', 'thumb-down', 'devicerotate', 'thumbtack', 'bell', 'place', 'link', 'blur', 'toggle'])
const radioClasses = new Set(['radio', 'radio-done'])
const hasClass = (el, set) => el?.classList && [...el.classList].some(c => set.has(c))
function initToggle(root = document){
    scoped(root, 'o').forEach(el => {
        if(!hasClass(el, toggleClasses)) return
        el.getData = () => el.classList.contains('active')
        el.setData = v => { el.classList.toggle('active', !!v); return el }
        el.reset = () => el.classList.remove('active')
    })
    scoped(root, '.parent[name]').forEach(el => {
        const rs = () => el.querySelectorAll(':scope>o.radio,:scope>o.radio-done')
        const cs = () => el.querySelectorAll(':scope>o.checkbox,:scope>o.checkbox-done,:scope>o.checkbox-cancel')
        const vOf = o => o.getAttribute('data') || o.nextElementSibling?.textContent?.trim() || ''
        el.getData = () => {
            const r = rs()
            if(r.length){
                const a = el.querySelector(':scope>o.radio.active,:scope>o.radio-done.active')
                return a ? vOf(a) : ''
            }
            return [...cs()].filter(o => o.classList.contains('active')).map(vOf)
        }
        el.setData = v => {
            const vs = Array.isArray(v) ? v.map(String) : v == null ? [] : [String(v)]
            const first = vs[0] ?? null
            rs().forEach(o => {const val = vOf(o); o.classList.toggle('active', first !== null && val !== '' && val === first)})
            const set = new Set(vs)
            cs().forEach(o => o.classList.toggle('active', set.has(vOf(o))))
        }
        el.reset = () => el.querySelectorAll('o').forEach(o => o.classList.remove('active'))
    })
    if(initToggle._bound) return
    document.addEventListener('click', e => {
        const o = e.target.closest?.('o')
        if(!o) return
        if(hasClass(o, radioClasses)){
            const parent = o.closest('.parent')
            parent?.querySelectorAll('o.radio, o.radio-done').forEach(r => r.classList.remove('active'))
            o.classList.add('active')
            return
        }
        if(!hasClass(o, toggleClasses)) return
        o.classList.toggle('active')
        if(o.classList.contains('checkbox-all')){
            const active = o.classList.contains('active')
            o.closest('.parent')?.querySelectorAll('o.checkbox, o.checkbox-done, o.checkbox-cancel').forEach(c => c.classList.toggle('active', active))
        } else if(o.classList.contains('password')){
            const input = o.parentElement?.querySelector('input')
            if(input) input.type = input.type === 'password' ? 'text' : 'password'
        }
    }, true)
    initToggle._bound = true
}
function initAutoTextarea(root = document){
    scoped(root, 'textarea.auto').forEach(ta => {
        if(ta._uiggAutoTextareaInit) return
        ta._uiggAutoTextareaInit = true
        ta.addEventListener('input', () => {ta.style.height = ta.scrollHeight + 'px' })
    })
}
function Images(im){
    if(im._uiggImagesInit) return im
    im._uiggImagesInit = true
    const multi = im.hasAttribute('multiple')
    const accept = (im.getAttribute('accept') || '.jpg,.jpeg,.png,.webp,.gif')
        .split(',').map(v => v.trim()).filter(Boolean)
        .map(v => v.includes('/') || v.startsWith('.') ? v : `.${v}`).join(',')
    const inp = _('input', {type: 'file', multiple: multi, accept, style: 'display:none'})
    im.appendChild(inp)
    im._defaultHTML = [...im.querySelectorAll('li')].map(li => li.cloneNode(true))
    let replacing = null
    let btn = im.querySelector('add')
    if(!btn){ btn = _('add'); im.appendChild(btn) }
    const syncAdd = () => { if(!multi) btn.style.display = im.querySelector('li') ? 'none' : '' }
    const removeItem = li => {
        if(!li) return
        if(li._url) URL.revokeObjectURL(li._url)
        li.remove()
    }
    const clear = () => im.querySelectorAll('li').forEach(removeItem)
    const createItem = item => {
        const isBlob = typeof Blob !== 'undefined' && item instanceof Blob
        const src = isBlob ? URL.createObjectURL(item) : String(item || '')
        if(!src) return
        const li = _('li', _('img', {src, cover: ''}), _('n'))
        if(isBlob){ li._file = item; li._url = src }
        return li
    }
    const addItem = item => { const li = createItem(item); if(li) btn.before(li) }
    const open = li => { replacing = li || null; inp.click() }
    btn.addEventListener('click', () => open())
    inp.addEventListener('change', () => {
        const files = [...inp.files]
        if(replacing){
            const li = files[0] && createItem(files[0])
            if(li){ replacing.before(li); removeItem(replacing) }
        }else{
            if(!multi) clear()
            files.forEach(addItem)
        }
        replacing = null
        syncAdd()
        inp.value = ''
    })
    im.addEventListener('click', e => {
        if(e.target.matches('li img')) return open(e.target.closest('li'))
        if(!e.target.matches('n')) return
        removeItem(e.target.closest('li'))
        syncAdd()
    })
    im.getData = () => {
        const data = [...im.querySelectorAll('li')].map(li => li._file || li.querySelector('img')?.getAttribute('src') || li.querySelector('img')?.src).filter(Boolean)
        return multi ? data : data[0] || null
    }
    im.setData = v => {
        clear()
        const arr = (Array.isArray(v) ? v : v == null || v === '' ? [] : [v]).filter(Boolean)
        ;(multi ? arr : arr.slice(0, 1)).forEach(addItem)
        syncAdd()
    }
    im.reset = () => {
        clear()
        im._defaultHTML.forEach(li => btn.before(li.cloneNode(true)))
        syncAdd()
    }
    syncAdd()
    return im
}
function initImages(root = document){scoped(root, 'images').forEach(Images)}
function initRandom(root = document){
    scoped(root, '[uigg="bg"], [uigg="img"], [uigg="product"], [uigg="avatar"]').forEach(el => {
        const url = `//ui.gg/lib/images/${el.getAttribute('uigg')}/${randIdx()}.jpg`
        const bg = window.getComputedStyle(el).backgroundImage
        if(bg === 'none' && el.tagName !== 'IMG'){el.style.backgroundImage = `url(${url})`}
        else if(!el.getAttribute('src') && el.tagName === 'IMG'){el.setAttribute('src', url)}
    })
    scoped(root, '[uigg="color"]').forEach(el => {el.style.backgroundColor = `rgb(${randCol()}, ${randCol()}, ${randCol()})`})
    scoped(root, '[uigg="pattern"]').forEach(el => {el.style.backgroundImage = `url(//ui.gg/lib/images/pattern/${randIdx()}.svg)`})
    const txt = scoped(root, '[uigg="txt"]'), title = scoped(root, '[uigg="title"]')
    if(txt.length || title.length){
        const sentences = Array.from({length: 10}, () => randomSentence())
        txt.forEach(el => {if(!el.getAttribute('lang') && !el.innerHTML) el.innerHTML += sentences.join(' ')})
        title.forEach(el => {if(!el.getAttribute('lang') && !el.innerHTML) el.innerHTML += sentences[Math.floor(Math.random() * sentences.length)]})
    }
    const emot = scoped(root, '[uigg="emot"]')[0]
    if(emot){emot.innerHTML = Array.from({length: 100}, (_, i) => `<img src="//ui.gg/lib/emot/${i+1}.svg" class="emot" />`).join('')}
}
function initClue(root = document){
    scoped(root, '[clue]').forEach(el => {
        let clue = el.getAttribute('clue')
        if(!clue || clue === 'null') clue = el.getAttribute('title') || ''
        if(clue){el.setAttribute('clue', clue); el.removeAttribute('title')}
    })
}
function initStack(root = document){
    scoped(root, '.table[stack]').forEach(t => {
        const write = () => {
            const heads = [...(t.tHead?.rows[0]?.cells || [])].map(c => c.textContent.trim())
            if(!heads.length) return
            t.querySelectorAll('tbody tr').forEach(tr => [...tr.cells].forEach((c, i) => heads[i] != null && c.setAttribute('label', heads[i])))
        }
        write()
        if(!t._uiggStackObserve){
            t._uiggStackObserve = new MutationObserver(write)
            t._uiggStackObserve.observe(t, {childList: true, subtree: true})
        }
    })
}
function initCopy(root = document){
    scoped(root, '[copy-btn]').forEach(btn => {
        if(btn._uiggCopyInit) return
        btn._uiggCopyInit = true
        btn.addEventListener('click', function(){
        const copyNum = this.getAttribute('copy-btn')
        const copyEl = copyNum ? $(`[copy-val="${copyNum}"]`) : $('[copy-val]')
        if(!copyEl) return
        const copyVal = copyEl.tagName === 'INPUT' ? copyEl.value : copyEl.textContent
        navigator.clipboard.writeText(copyVal).then(() => tip(_t('uigg-copyright', copyRight)),err => tip(_t('uigg-copyerr', copyErr) + err))
        })
    })
    if(!initCopy._selectBound && scoped(root, '[copy-select]').length){
        document.addEventListener('mouseup', copySelectedText)
        initCopy._selectBound = true
    }
}
function initNotifyClose(){
    document.addEventListener('click', (e) => {
        if(e.target.matches?.('notify x')){
            const li = e.target.parentElement
            if(li) notifyRemove(li)
        }
    })
}
function initDrag(root = document){
    scoped(root, '[drag]').forEach(ct => {
        if(ct._uiggDragInit) return
        ct._uiggDragInit = true
        let el = null, ph = null, sx = 0, sy = 0, ox = 0, oy = 0, css = ''
        const hdl = ct.getAttribute('drag')
        if(hdl) ct.querySelectorAll(hdl).forEach(h => h.style.cursor = 'move')
        ct.addEventListener('pointerdown', e => {
            if(e.target.closest?.('[ignore]')) return
            const li = e.target.closest('li')
            if(!li || !ct.contains(li) || (hdl && !e.target.closest(hdl))) return
            el = li; sx = e.clientX; sy = e.clientY; css = li.style.cssText
            ct.setPointerCapture(e.pointerId)
            e.preventDefault()
        })
        ct.addEventListener('pointermove', e => {
            if(!el || (!ph && Math.abs(e.clientX - sx) < 5 && Math.abs(e.clientY - sy) < 5)) return
            if(!ph){
                const r = el.getBoundingClientRect()
                ox = e.clientX - r.left; oy = e.clientY - r.top
                ph = _('li', {class:'drag-hole', style:{width:r.width+'px', height:r.height+'px'}})
                el.after(ph); el.classList.add('drag-float'); el.style.width = ph.style.width
            }
            Object.assign(el.style, {position:'fixed', zIndex:9999, pointerEvents:'none', left:(e.clientX-ox)+'px', top:(e.clientY-oy)+'px'})
            const li = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('li')
            if(li?.parentNode === ct && li !== ph && li !== el){
                const r = li.getBoundingClientRect(), ref = e.clientY < r.top + r.height / 2 ? li : li.nextElementSibling
                if(ref !== ph && ph.nextElementSibling !== ref) ref ? ref.before(ph) : ct.append(ph)
            }
        })
        const end = () => {
            if(!el) return
            if(ph) ph.replaceWith(el)
            el.style.cssText = css; el.classList.remove('drag-float')
            if(ph) ct.dispatchEvent(new CustomEvent('sort', {bubbles: true}))
            el = ph = null
        }
        ;['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => ct.addEventListener(t, end))
    })
}
function initRange(root = document){
    scoped(root, 'input[type="range"]').forEach(el => {
        if(el._uiggRangeInit) return
        el._uiggRangeInit = true
        el.addEventListener('input', () => rangeUpdate(el))
        rangeUpdate(el)
    })
}
function rangeUpdate(el){
    const min=parseFloat(el.min)||0
    const max=parseFloat(el.max)||100
    const pct=((parseFloat(el.value)-min)/(max-min))*100
    el.style.setProperty('--value',pct+'%')
}

// ============ Manager ============
const ready = (fn) => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn()
const Uigg = {
    inited: false,
    mount(root = document){
        root = normalizeRoot(root)
        if(!root) return null
        initCustomElements(root); initState(root); initPage(root); initFullscreen(root); initSmooth(root); initReturn(root); initTop(root); initPopLinks(root); initToggle(root); initAutoTextarea(root); initImages(root); initRandom(root); initClue(root); initStack(root); initCopy(root); initRange(root); initDrag(root); initForm(root)
        return root
    },
    init(root = document){
        const mounted = this.mount(root)
        if(!this.inited){
            initLang(); initAudio(); initNotifyClose()
            this.inited = true
        }
        return mounted
    },
    tip, alert: alertFn, confirm: confirmFn, prompt: promptFn, notify, notifyRemove, mobile, touch, alone, state, render, request, poll, zoom, money, date, setCookie, getCookie, storage, isMobileView, $, $$, _, esc, ready, initCopy, form: formController, formHooks, images: initImages, Images, lang: (key) => _langData ? (langRead(key, _langData) || key) : key, langReady: () => _langLoad || Promise.resolve(), langLoad: (root) => langLoad(root), bind, router,
}

// ============ Boot ============
initLang()
ready(() => Uigg.init())
const mount = root => Uigg.mount(root), lang = Uigg.lang, langReady = Uigg.langReady
const globals = {$, $$, _, esc, mount, state, render, request, poll, zoom, money, date, tip, notify, touch, alone, lang, langReady, langLoad, form: formController, images: initImages, Images, mobile, setCookie, getCookie, storage, ready, initLang, initStack, bind, router}
if(typeof window !== 'undefined') Object.assign(window, {Uigg}, globals)
export {Uigg, Load, Music, Name, Nav, Tab, Pop, Menu, Scaler, Choice, Progress, Drop, Rate, Hop, Fold, Crumb, Notice, Swiper}
export {$, $$, _, esc, Images, state, render, request, poll, zoom, money, date, tip, notify, touch, alone, mount, lang, langReady, mobile, setCookie, getCookie, storage, ready, bind, router, formController as form, initImages as images, initCustomElements, initPage, initLang, langLoad, initFullscreen, initAudio, initSmooth, initReturn, initTop, initPopLinks, initToggle, initAutoTextarea, initImages, initRandom, initClue, initStack, initCopy, initNotifyClose, initRange, initDrag, initForm}
export default Uigg
