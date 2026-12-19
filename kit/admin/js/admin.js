ready(() => {
    const { $, $$, bind, escapeHTML } = Uigg
    const clause = $('.clause')
    const sider = $('.sider')
    if (!clause) return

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
                return v && !v.includes('?') && v === url
            })
        $$('.sider fold-group').forEach(g => g.classList.remove('active'))
        links.forEach(a => a.classList.toggle('active', a === hit))
        if (!hit) return
        hit.closest('fold-group')?.classList.add('active')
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
                const key = a.getAttribute('link').split('?')[0]
                if (!key || seen.has(key)) return
                const text = a.textContent.trim()
                if (low && !text.toLowerCase().includes(low) && !key.includes(low)) return
                seen.add(key)
                hits.push({ key, text })
            })
            // an empty state sits beside the list, never inside it: the list holds rows only
            const rows = hits.map(h => `<li><a link="${escapeHTML(h.key)}" href="#${escapeHTML(h.key)}">${escapeHTML(h.text)}</a></li>`).join('')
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

    const router = Uigg.router({
        el: clause,
        default: 'home',
        ext: ['html', 'php', 'htm'],
        ignore: 'drop-cont',
        title: s => 'Admin - ' + s,
        before: killEditors,
        hooks
    })

    // highlight + mobile sider close follow every route, whether clicked or driven by hash
    document.addEventListener('uigg:route', e => {
        setActive(e.detail.key, e.detail.target)
        if (e.detail.target && Uigg.isMobileView()) sider.style.display = 'none'
    })

    // search: the keyword rides in the hash, so the fragment only has to read the route
    const searchBox = $('.sider-search')
    if (searchBox) bind(searchBox, {
        keyword: '',
        search () {
            const q = this.keyword.trim()
            router.go('search', q ? 'q=' + encodeURIComponent(q) : '')
            if (Uigg.isMobileView() && sider) sider.style.display = 'none'
        },
        onKey (e) {
            if (e.key !== 'Enter') return
            e.preventDefault()
            this.search()
        }
    })

    // #logout just emits an event; [link] clicks are handled by the router
    document.addEventListener('click', e => {
        const el = e.target.closest && e.target.closest('#logout, [data-logout]')
        if (!el) return
        e.preventDefault()
        document.dispatchEvent(new CustomEvent('admin:logout'))
    })

    $$('.sider-toggle').forEach(el => {
        el.addEventListener('click', () => {
            sider.style.display = sider.offsetParent ? 'none' : 'block'
        })
    })
})
