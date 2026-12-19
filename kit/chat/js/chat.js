ready(() => {
    const { $, $$, _, bind, escapeHTML } = Uigg
    $$('chat-cont,chat-tip').forEach(el => el.classList.add('anime-fade-in'))
    const chatMsg = $('chat-message')
    const chatControlAside = $('chat-control aside')
    const chatCont = $('chat-cont')
    const chatNew = () => { if(chatMsg) chatMsg.scrollTop = chatMsg.scrollHeight }
    chatNew()
    const focusEnd = el => {
        if(!el) return
        const range = document.createRange()
        range.selectNodeContents(el)
        range.collapse(false)
        const sel = window.getSelection()
        sel.removeAllRanges()
        sel.addRange(range)
        el.focus()
    }
    let savedRange = null
    let draggedEmot = null
    const saveCaret = () => {
        const sel = window.getSelection()
        if(sel && sel.rangeCount > 0){
            const r = sel.getRangeAt(0)
            if(chatControlAside && chatControlAside.contains(r.commonAncestorContainer)) savedRange = r.cloneRange()
        }
    }
    const doSend = () => {
        const messageVal = chatControlAside?.innerHTML || ''
        if(messageVal === '') return
        const time = new Date().toLocaleTimeString()
        const msgLi = _('li', {class: 'mine'})
        msgLi.innerHTML = `<em class="avatar" style="background-image: "></em><cite>${time}</cite><aside>${messageVal}</aside>`
        chatMsg?.appendChild(msgLi)
        chatControlAside.innerHTML = ''
        chatNew()
    }
    bind('chat', {
        tipOpen: false,
        send () { doSend() },
        onKey (e) {
            if(e.key === 'Enter' && !e.ctrlKey){ e.preventDefault(); doSend() }
            if(e.key === 'Enter' && e.ctrlKey){ e.preventDefault(); document.execCommand('insertLineBreak') }
        },
        openChat (e) {
            if(!e.target.closest?.('li')) return
            if(chatCont) chatCont.style.display = 'flex'
            chatNew()
        },
        closeChat () { if(chatCont) chatCont.style.display = 'none' },
        saveCaret,
        pickEmot (e) {
            const img = e.target.closest?.('img')
            if(!img) return
            this.tipOpen = false
            if(!chatControlAside) return
            const clone = img.cloneNode(true)
            if(savedRange && chatControlAside.contains(savedRange.commonAncestorContainer)){
                savedRange.collapse(true)
                savedRange.insertNode(clone)
                savedRange.setStartAfter(clone)
                savedRange.collapse(true)
                const sel = window.getSelection()
                sel.removeAllRanges()
                sel.addRange(savedRange)
                savedRange = savedRange.cloneRange()
            } else {
                chatControlAside.appendChild(clone)
                focusEnd(chatControlAside)
            }
            chatControlAside.focus()
        },
        dragStart (e) {
            const img = e.target.closest?.('img')
            if(img && chatControlAside?.contains(img)){
                draggedEmot = img
                e.dataTransfer.effectAllowed = 'move'
                e.dataTransfer.setData('text/plain', '')
            }
        },
        dragOver (e) {
            if(!draggedEmot) return
            e.preventDefault()
            e.dataTransfer.dropEffect = 'move'
        },
        onDrop (e) {
            if(!draggedEmot || !chatControlAside) return
            e.preventDefault()
            const dropped = draggedEmot
            draggedEmot = null
            let range = null
            if(document.caretRangeFromPoint){
                range = document.caretRangeFromPoint(e.clientX, e.clientY)
            } else if(document.caretPositionFromPoint){
                const p = document.caretPositionFromPoint(e.clientX, e.clientY)
                if(p){ range = document.createRange(); range.setStart(p.offsetNode, p.offset); range.collapse(true) }
            }
            if(range){
                range.insertNode(dropped)
                range.setStartAfter(dropped)
                range.collapse(true)
                const sel = window.getSelection()
                sel.removeAllRanges()
                sel.addRange(range)
                savedRange = range.cloneRange()
            } else {
                chatControlAside.appendChild(dropped)
            }
            chatControlAside.focus()
        },
        dragEnd () { draggedEmot = null },
        placeCaret (e) {
            const img = e.target.closest?.('img')
            if(!img) return
            const sel = window.getSelection()
            if(!sel || !sel.rangeCount || sel.getRangeAt(0).collapsed) return
            const rect = img.getBoundingClientRect()
            const after = (e.clientX - rect.left) > rect.width / 2
            const range = document.createRange()
            after ? range.setStartAfter(img) : range.setStartBefore(img)
            range.collapse(true)
            sel.removeAllRanges()
            sel.addRange(range)
            savedRange = range.cloneRange()
        },
        pickFile (e) {
            const file = e.target.files?.[0]
            if(!file || !chatControlAside) return
            const fileName = file.name
            const fileFormat = fileName.substring(fileName.lastIndexOf('.')).toLowerCase()
            const fileUrl = URL.createObjectURL(file)
            if(/\.(png|jpg|jpeg|webp|gif)$/.test(fileFormat)) chatControlAside.innerHTML += `<img src="${fileUrl}">`
            else if(/\.(mp4|webm)$/.test(fileFormat)) chatControlAside.innerHTML += `<video src="${fileUrl}" controls></video>`
            else if(/\.(mp3|ogg|wav|midi)$/.test(fileFormat)) chatControlAside.innerHTML += `<audio src="${fileUrl}" controls></audio>`
            else chatControlAside.innerHTML += `<a download href="${fileUrl}"><i class="ico ico-file"></i>${escapeHTML(fileName)}</a>`
            focusEnd(chatControlAside)
        }
    })
    document.addEventListener('click', e => {
        const img = e.target.closest?.('chat aside img:not(.emot)')
        if(!img) return
        const imgs = $$('chat aside img:not(.emot)').filter(el => el.getAttribute('src'))
        if(!imgs.length) return
        e.preventDefault()
        Uigg.zoom(imgs.map(el => el.getAttribute('src')), imgs.indexOf(img))
    })
})
