'use strict'

;(() => {
  const storageKey = 'gacha-yokocho-v1'
  const refillAmount = 3000
  const yen = amount => `${amount.toLocaleString('ko-KR')}엔`
  const toyKey = (theme, index) => `${theme.id}-${index}`
  const totalToys = themes.reduce((total, theme) => total + theme.toys.length, 0)
  const node = (tag, className, text) => {
    const element = document.createElement(tag)
    if (className) element.className = className
    if (text !== undefined) element.textContent = text
    return element
  }
  const clone = id => document.getElementById(id).content.cloneNode(true)

  function loadGame() {
    const game = { balance: refillAmount, collection: {}, pending: {} }
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey))?.state
      if (Number.isSafeInteger(saved?.balance) && saved.balance >= 0) game.balance = saved.balance
      for (const theme of themes) {
        const pending = saved?.pending?.[theme.id]
        if (Number.isInteger(pending) && pending >= 0 && pending < theme.toys.length) game.pending[theme.id] = pending
        theme.toys.forEach((_, index) => {
          const key = toyKey(theme, index)
          const count = saved?.collection?.[key]
          if (Number.isSafeInteger(count) && count > 0) game.collection[key] = count
        })
      }
    } catch {
      // The shop is playable even if storage is unavailable.
    }
    return game
  }

  const game = loadGame()
  const shop = document.querySelector('.shop')
  const dialog = shop.querySelector('.overlay')
  const content = dialog.querySelector('.dialog-content')
  const wallet = shop.querySelector('.wallet')
  const collectionButton = shop.querySelector('.collection-button')
  const machineButtons = new Map()
  let cleanup
  let toast

  function saveGame() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ state: game, version: 0 }))
    } catch {
      // Keep the current game in memory when storage is unavailable.
    }
    updateShop()
  }

  function refill() {
    game.balance += refillAmount
    saveGame()
    playSound('coin')
  }

  function updateShop() {
    wallet.querySelector('span').textContent = yen(game.balance)
    wallet.setAttribute('aria-label', `보유 금액 ${yen(game.balance)}`)
    collectionButton.querySelector('b').textContent = `${Object.keys(game.collection).length}/${totalToys}`
    for (const [id, button] of machineButtons) {
      button.querySelector('.pending-tag').hidden = game.pending[id] === undefined
    }
  }

  function applyPalette(element, theme) {
    element.style.setProperty('--paint', theme.color)
    element.style.setProperty('--pale', theme.pale)
    element.style.setProperty('--ink', theme.ink)
  }

  function toy(theme, index) {
    const image = node('img')
    image.src = `./assets/miniatures/${toyKey(theme, index)}.webp`
    image.alt = ''
    image.draggable = false
    return image
  }

  function machine(theme) {
    const element = clone('machine-template').firstElementChild
    applyPalette(element, theme)
    element.querySelector('strong').textContent = theme.ko
    element.querySelector('.price').textContent = yen(theme.price)
    element.querySelector('.showcase').append(...theme.preview.map(index => toy(theme, index)))
    return element
  }

  function openOverlay(title) {
    content.replaceChildren()
    content.className = 'dialog-content'
    dialog.setAttribute('aria-label', title)
    dialog.showModal()
    dialog.scrollTop = 0
  }

  function closeOverlay() {
    cleanup?.()
    cleanup = undefined
    dialog.close()
    content.replaceChildren()
  }

  function showCollection() {
    openOverlay('컬렉션')
    const collection = node('div', 'collection')
    const count = Object.keys(game.collection).length
    const title = node('h2', '', 'MY COLLECTION ')
    title.append(node('span', '', `${count}/${totalToys}`))
    collection.append(title)

    for (const theme of themes) {
      const section = node('section')
      applyPalette(section, theme)
      const owned = theme.toys.filter((_, index) => game.collection[toyKey(theme, index)]).length
      const heading = node('h3', '', `${theme.ko} `)
      heading.append(node('span', '', `${owned}/${theme.toys.length}`))
      const grid = node('div', 'collector-grid')

      theme.toys.forEach((name, index) => {
        const quantity = game.collection[toyKey(theme, index)] || 0
        const item = node('div', quantity ? 'owned' : 'locked')
        item.setAttribute('aria-label', quantity ? `${name}, ${quantity}개` : '미획득')
        item.append(toy(theme, index), node('span', '', quantity ? name : '???'))
        if (index === 5) item.append(node('small', '', 'SECRET'))
        if (quantity) item.append(node('b', '', `×${quantity}`))
        grid.append(item)
      })
      section.append(heading, grid)
      collection.append(section)
    }
    content.append(collection)
  }

  function play(theme) {
    openOverlay(theme.ko)
    content.classList.add('play')
    applyPalette(content, theme)
    let credit = 0
    let timer
    let stage = 'pay'
    cleanup = () => window.clearTimeout(timer)

    function showMachine(focusSlot = false) {
      stage = 'pay'
      credit = 0
      content.replaceChildren(clone('play-template'))
      content.querySelector('h2').textContent = theme.ko
      const machineElement = machine(theme)
      const slot = node('button', 'slot')
      slot.setAttribute('aria-label', '투입구에 100엔 넣기')
      slot.append(node('i'))
      machineElement.querySelector('.slot').replaceWith(slot)

      const dial = node('button', 'dial')
      const grip = node('i')
      dial.append(grip)
      dial.setAttribute('aria-label', '손잡이 돌리기')
      machineElement.querySelector('.dial').replaceWith(dial)
      content.querySelector('.play-machine').append(machineElement)

      const lineup = content.querySelector('.lineup-grid')
      theme.toys.forEach((name, index) => {
        const item = node('div')
        item.append(toy(theme, index), node('span', '', name), node('small', '', index === 5 ? '시크릿 · 5%' : '19%'))
        lineup.append(item)
      })

      const instructions = content.querySelector('.instructions')
      const playWallet = content.querySelector('.play-wallet span')
      const topUp = node('button', 'action', `무료로 ${yen(refillAmount)} 충전`)
      let motion = null

      function updateControls() {
        const funds = game.balance - credit
        playWallet.textContent = yen(funds)
        slot.disabled = stage !== 'pay' || funds < 100
        dial.disabled = stage !== 'turn'
        dial.classList.toggle('ready', stage === 'turn')
        if (stage === 'pay') {
          const hint = node('p', 'coin-hint', `오른쪽 동전 투입구를 누르면 ${yen(100)}이 들어가요.`)
          instructions.replaceChildren(node('p', '', `${yen(credit)} / ${yen(theme.price)}`), funds < 100 ? topUp : hint)
        } else {
          instructions.textContent = stage === 'turn' ? '손잡이를 잡고 둥글게 돌려보세요!' : '캡슐이 내려오는 중…'
        }
      }

      topUp.addEventListener('click', () => {
        refill()
        updateControls()
        slot.focus()
      })

      slot.addEventListener('click', () => {
        if (stage !== 'pay' || game.balance - credit < 100) return
        credit += 100
        const coin = node('span', 'flying-coin', '¥')
        coin.setAttribute('aria-hidden', 'true')
        slot.querySelector('.flying-coin')?.remove()
        slot.append(coin)
        coin.addEventListener('animationend', () => coin.remove(), { once: true })
        playSound('coin')
        if (credit === theme.price) stage = 'turn'
        updateControls()
        if (stage === 'turn') dial.focus({ preventScroll: true })
        else if (slot.disabled) topUp.focus({ preventScroll: true })
      })

      function turn() {
        if (stage !== 'turn' || game.pending[theme.id] !== undefined || game.balance < theme.price) return
        const roll = Math.random()
        game.balance -= theme.price
        game.pending[theme.id] = roll >= .95 ? 5 : Math.min(4, Math.floor(roll / .19))
        saveGame()
        stage = 'drop'
        credit = 0
        grip.style.transform = `rotate(${motion?.total < 0 ? -360 : 360}deg)`
        motion = null
        updateControls()
        const capsule = node('span', 'capsule capsule-drop')
        capsule.setAttribute('aria-hidden', 'true')
        capsule.append(clone('capsule-shell-template'))
        machineElement.querySelector('.chute').append(capsule)
        playSound('turn')
        timer = window.setTimeout(() => {
          playSound('drop')
          showCapsule()
        }, 830)
      }

      dial.addEventListener('click', event => { if (event.detail === 0) turn() })
      dial.addEventListener('pointerdown', event => {
        if (stage !== 'turn' || motion || event.button !== 0) return
        const bounds = dial.getBoundingClientRect()
        const x = bounds.left + bounds.width / 2
        const y = bounds.top + bounds.height / 2
        const last = Math.atan2(event.clientY - y, event.clientX - x)
        motion = { id: event.pointerId, x, y, last, total: 0 }
        dial.setPointerCapture(event.pointerId)
      })
      dial.addEventListener('pointermove', event => {
        if (motion?.id !== event.pointerId) return
        const next = Math.atan2(event.clientY - motion.y, event.clientX - motion.x)
        const delta = next - motion.last
        motion.last = next
        motion.total += Math.atan2(Math.sin(delta), Math.cos(delta)) * 180 / Math.PI
        grip.style.transform = `rotate(${motion.total}deg)`
        if (Math.abs(motion.total) >= 145) turn()
      })
      function stopDrag(event) {
        if (motion?.id !== event.pointerId) return
        motion = null
        grip.style.transform = ''
      }
      for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        dial.addEventListener(eventName, stopDrag)
      }

      updateControls()
      if (focusSlot) (slot.disabled ? topUp : slot).focus({ preventScroll: true })
    }

    function showCapsule() {
      stage = 'capsule'
      content.replaceChildren(clone('capsule-template'))
      dialog.scrollTop = 0
      const panel = content.querySelector('.capsule-reveal')
      const capsule = panel.querySelector('.capsule-large')
      const caption = panel.querySelector('p')
      const replay = panel.querySelector('.reward-replay')
      capsule.append(clone('capsule-shell-template'))
      capsule.focus({ preventScroll: true })
      replay.addEventListener('click', () => showMachine(true))
      capsule.addEventListener('click', async () => {
        const index = game.pending[theme.id]
        if (stage !== 'capsule' || index === undefined) return
        stage = 'opening'
        const key = toyKey(theme, index)
        const count = game.collection[key] || 0
        game.collection[key] = count + 1
        delete game.pending[theme.id]
        saveGame()
        const image = toy(theme, index)
        capsule.querySelector('.capsule-toy').append(image)
        capsule.disabled = true
        caption.textContent = '캡슐을 여는 중…'
        await image.decode().catch(() => {})
        if (!panel.isConnected) return
        panel.classList.toggle('secret', index === 5)
        capsule.classList.add('opening')
        playSound(index === 5 ? 'secret' : 'open')
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        timer = window.setTimeout(() => {
          stage = 'result'
          const tags = panel.querySelector('.reward-tags')
          tags.replaceChildren()
          if (count === 0) tags.append(node('span', 'tag', 'NEW'))
          if (index === 5) tags.append(node('span', 'tag secret-tag', '시크릿'))
          caption.hidden = true
          const heading = panel.querySelector('.reward-name')
          heading.textContent = theme.toys[index]
          heading.hidden = false
          replay.hidden = false
          heading.focus({ preventScroll: true })
        }, reducedMotion ? 80 : 1050)
      })
    }

    if (game.pending[theme.id] === undefined) showMachine()
    else showCapsule()
  }

  const grid = shop.querySelector('.machine-grid')
  for (const theme of themes) {
    const button = node('button', 'machine-button')
    button.setAttribute('aria-label', `${theme.ko}, ${yen(theme.price)}`)
    button.append(machine(theme), node('span', 'pending-tag', '캡슐 열기'))
    button.addEventListener('click', () => play(theme))
    grid.append(button)
    machineButtons.set(theme.id, button)
  }
  collectionButton.addEventListener('click', showCollection)
  shop.querySelector('.refill').addEventListener('click', () => {
    refill()
    toast?.remove()
    toast = node('div', 'toast', `+${yen(refillAmount)} 충전!`)
    toast.setAttribute('role', 'status')
    shop.append(toast)
    toast.addEventListener('animationend', event => event.currentTarget.remove(), { once: true })
  })
  dialog.querySelector('.close').addEventListener('click', closeOverlay)
  dialog.addEventListener('cancel', event => {
    event.preventDefault()
    closeOverlay()
  })
  updateShop()
})()
