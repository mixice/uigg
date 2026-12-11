ready(() => {
    const { $, $$ } = Uigg
    const clause = $('.clause')
    const sider = $('.sider')
    if (!clause) return

    const cache = new Map()
    // fragments may be .html or .php; probe the entry page's ext first
    const CANDS = ['html', 'php', 'htm']
    const DEFAULT_KEY = 'home'
    const TIMEOUT = 8000
    // caching hides local edits
    const CACHE_ON = !/^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/i.test(location.hostname)
    let EXT = guessExt()
    let current = ''
    let currentQs = ''
    let pending = null
    let seq = 0

    // index.php -> php, index.html or a directory -> html
    function guessExt () {
        const hit = (location.pathname.match(/\.([a-z0-9]+)$/i) || [])[1]
        const ext = hit && hit.toLowerCase()
        return CANDS.includes(ext) ? ext : CANDS[0]
    }

    // url from the address bar must never reach innerHTML as markup
    const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')

    const splitExt = name => {
        const m = String(name).match(/^(.*)\.([a-z0-9]+)$/)
        return m ? { base: m[1], ext: m[2].toLowerCase() } : { base: String(name), ext: '' }
    }
    // 'home' / 'home.html' / '../admin/home.php?x=1' -> 'home'
    const keyOf = href => {
        const path = String(href).trim().replace(/^[./]+/, '').split('#')[0].split('?')[0]
        const { base, ext } = splitExt(path)
        if (!ext) return base
        return CANDS.includes(ext) ? base : base + '.' + ext
    }
    // '#search?q=abc' -> { key:'search', qs:'q=abc' }; the keyword has to survive reload and back/forward
    const parseHash = () => {
        const raw = location.hash.replace(/^#\/?/, '')
        const i = raw.indexOf('?')
        // qs stays encoded so '&' inside a keyword cannot split into extra params
        return i < 0
            ? { key: keyOf(decodeURIComponent(raw)), qs: '' }
            : { key: keyOf(decodeURIComponent(raw.slice(0, i))), qs: raw.slice(i + 1) }
    }
    const hashOf = (key, qs) => key + (qs ? '?' + qs : '')

    const get = async name => {
        const opt = AbortSignal.timeout ? { signal: AbortSignal.timeout(TIMEOUT) } : undefined
        const res = await fetch(name, opt)
        if (!res.ok) {
            const err = new Error(name + ' ' + res.status)
            err.status = res.status
            throw err
        }
        return res.text()
    }

    // only a 404 moves the probe along; the winner sticks for the session
    const load = async key => {
        if (splitExt(key).ext) return get(key)
        let last
        for (const ext of [EXT, ...CANDS.filter(c => c !== EXT)]) {
            try {
                const html = await get(key + '.' + ext)
                EXT = ext
                return html
            } catch (e) {
                last = e
                if (e.status && e.status !== 404) throw e
            }
        }
        throw last
    }

    // tinymce never releases an instance by itself
    const killEditors = () => {
        const tm = window.tinymce
        if (!tm || !tm.get) return
        tm.get().forEach(ed => {
            const el = ed.targetElm || ed.getElement()
            if (el && clause.contains(el)) ed.remove()
        })
    }

    // several rows may share one page, so highlight the clicked one
    const setActive = (url, target) => {
        const links = $$('.sider a')
        const hit = (target && links.includes(target))
            ? target
            : links.find(a => {
                const v = a.getAttribute('link')
                return v && keyOf(v) === url
            })
        $$('.sider fold-group').forEach(g => g.classList.remove('active'))
        links.forEach(a => a.classList.toggle('active', a === hit))
        if (!hit) return
        hit.closest('fold-group')?.classList.add('active')
        const cont = hit.closest('fold-cont')
        if (cont) cont.style.display = 'block'
    }

    // one place for "no rows": drop the stale state, then mount beside the host, never inside it
    const setEmpty = (host, html) => {
        const stale = host.nextElementSibling
        if (stale && stale.matches('empty')) stale.remove()
        if (html) host.insertAdjacentHTML('afterend', `<empty><div>${html}</div></empty>`)
    }

    // fragment hooks: a fragment ships markup only, its behaviour lives here
    const hooks = {
        // no endpoint yet, so the keyword filters the sider entries; replace the body with a fetch later
        search (root, params) {
            const q = (params.get('q') || '').trim()
            const low = q.toLowerCase()
            const kw = root.querySelector('.title b')
            if (kw) kw.textContent = q || 'all'
            const list = root.querySelector('.list')
            if (!list) return
            const seen = new Set()
            const hits = []
            $$('.sider a[link]').forEach(a => {
                const key = keyOf(a.getAttribute('link'))
                if (!key || seen.has(key)) return
                const text = a.textContent.trim()
                if (low && !text.toLowerCase().includes(low) && !key.includes(low)) return
                seen.add(key)
                hits.push({ key, text })
            })
            // an empty state sits beside the list, never inside it: the list holds rows only
            const rows = hits.map(h => `<li><a link="${esc(h.key)}">${esc(h.text)}</a></li>`).join('')
            list.innerHTML = rows
            setEmpty(list, rows ? '' : '<i class="ico ico-emot-pain"></i>no result')
        },
        // rows are static for now; once a fetch feeds them, the page must hide with an empty table
        table (root) {
            const table = root.querySelector('table.table')
            if (!table) return
            const rows = table.tBodies[0] ? table.tBodies[0].rows.length : 0
            setEmpty(table, rows ? '' : '<i class="ico ico-emot-pain"></i>no result')
            const page = root.querySelector('page')
            if (page) page.hidden = !rows
        }
    }

    const render = async (url, qs = '', force = false) => {
        url = keyOf(url)
        if (!url || (!force && url === current && qs === currentQs)) return
        current = url
        currentQs = qs
        const state = hashOf(url, qs)
        // a stale response must not land on top of a newer page
        const my = ++seq
        clause.classList.add('loading')
        try {
            let html = CACHE_ON ? cache.get(url) : undefined
            if (html === undefined) {
                html = await load(url)
                if (my !== seq) return
                if (CACHE_ON) cache.set(url, html)
            }
            if (my !== seq) return
            // fragments only: a full page is a build error, not something to unwrap
            if (/<html[\s>]|<!doctype/i.test(html)) throw new Error(url + ' returned a full page, output the fragment only')
            killEditors()
            clause.innerHTML = html
            clause.scrollTop = 0
            Uigg.mount(clause)
            if (hooks[url]) hooks[url](clause, new URLSearchParams(qs))
            setActive(url, pending)
            pending = null
            document.title = 'Admin - ' + state
            // #/step.html?x=1 -> #step?x=1
            if (location.hash.slice(1) !== state) history.replaceState(null, '', '#' + state)
        } catch (e) {
            if (my !== seq) return
            clause.innerHTML = `<div class="content"><div class="item"><empty><div><i class="ico ico-emot-pain"></i>load failed</div></empty></div></div>`
            Uigg.mount(clause)
            current = ''
            currentQs = ''
            pending = null
            console.error('clause error:', e)
        } finally {
            if (my === seq) clause.classList.remove('loading')
        }
    }

    // search: the keyword rides in the hash, so the fragment only has to read the route
    const searchBox = $('.sider-search')
    const searchInput = searchBox && searchBox.querySelector('input')
    const goSearch = () => {
        const q = searchInput ? searchInput.value.trim() : ''
        const qs = q ? 'q=' + encodeURIComponent(q) : ''
        if (hashOf('search', qs) === location.hash.slice(1)) render('search', qs, true)
        else location.hash = hashOf('search', qs)
        if (Uigg.isMobileView()) sider.style.display = 'none'
    }
    if (searchBox) {
        // the button carries link="search", so the keyword must be attached before the router sees it
        searchBox.addEventListener('click', e => {
            if (!e.target.closest('button')) return
            e.preventDefault()
            e.stopPropagation()
            goSearch()
        })
        if (searchInput) searchInput.addEventListener('keydown', e => {
            if (e.key !== 'Enter') return
            e.preventDefault()
            goSearch()
        })
    }

    // link="home" on any element routes; #logout just emits an event
    document.addEventListener('click', e => {
        const el = e.target.closest && e.target.closest('[link], #logout')
        if (!el) return
        // a drop trigger only mirrors the first item's label, it must open the list instead of routing;
        // only items inside drop-list are routable
        if (el.closest('drop-cont')) return
        if (el.id === 'logout' || el.hasAttribute('data-logout')) {
            e.preventDefault()
            document.dispatchEvent(new CustomEvent('admin:logout'))
            return
        }
        const key = keyOf(el.getAttribute('link'))
        if (!key) return
        e.preventDefault()
        if (key === current) {
            setActive(key, el)
            return
        }
        pending = el
        // hash drives render, so back/forward works for free
        location.hash = key
        if (Uigg.isMobileView()) sider.style.display = 'none'
    })

    $$('.sider-toggle').forEach(el => {
        el.addEventListener('click', () => {
            sider.style.display = sider.offsetParent ? 'none' : 'block'
        })
    })

    window.addEventListener('hashchange', () => {
        const route = parseHash()
        render(route.key, route.qs)
    })

    const boot = parseHash()
    render(boot.key || DEFAULT_KEY, boot.qs)
})
