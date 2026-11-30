'use strict'

;(() => {
  const menu = [
    { id: 'teriyaki', name: '데리야끼', price: 500, color: '#935838' },
    { id: 'spicy', name: '매운맛', price: 550, color: '#d76654' },
    { id: 'mentai', name: '명란마요', price: 600, color: '#f2ada3' },
  ]
  const pieceCount = 6
  const turnsPerPiece = 3
  const storageKey = 'toy-takoyaki-sales-v1'
  const yen = amount => `${amount.toLocaleString('ko-KR')}엔`
  const randomOrder = () => Math.floor(Math.random() * menu.length)

  const steps = {
    pour: { title: '반죽 붓기', hint: '빈 홈을 누르거나 쓸어 반죽 깔때기로 채워요.', tool: 'kettle', toolName: '스테인리스 반죽 깔때기', piece: 0, next: 'fill' },
    fill: { title: '문어 넣기', hint: '반죽마다 문어 한 조각씩 넣어요.', tool: 'octopus', toolName: '손질한 문어', piece: 1, next: 'first-heat' },
    'first-heat': { title: '아랫면 굽기', hint: '가장자리가 익을 때까지 기다려요.', duration: 2500, next: 'flip' },
    flip: { title: '세 번씩 돌리기', hint: '한 알을 세 번 눌러 동그랗게 굴려요.', tool: 'pick', toolName: '타코야끼 꼬치', piece: 2, next: 'finish-heat' },
    'finish-heat': { title: '노릇하게 마무리', hint: '뒤집은 쪽도 익혀요.', duration: 2100, next: 'box' },
    box: { title: '종이 나룻배에 담기', hint: '다 익은 타코야끼를 눌러 하나씩 옮겨요.', tool: 'tray', toolName: '종이 나룻배', piece: 4, next: 'choose-sauce' },
    'choose-sauce': { title: '양념통 고르기', hint: '손님 주문에 맞는 소스 양념통을 골라요.', tray: true },
    sauce: { title: '붓으로 소스 바르기', hint: '타코야끼 위를 눌러 소스를 바르거나, 붓으로 쓸어요.', tool: 'brush', toolName: '소스 붓', tray: true, piece: 5, next: 'bonito' },
    bonito: { title: '가쓰오부시 뿌리기', hint: '나룻배를 눌러 집게로 골고루 듬뿍 뿌려요.', tool: 'flakes', toolName: '가쓰오부시 집게', action: '가쓰오부시 듬뿍 뿌리기', tray: true },
    seasoning: { title: '가쓰오부시 뿌리기', hint: '집게로 여섯 알 위에 푸짐하게 얹는 중…', tool: 'flakes', toolName: '가쓰오부시 집게', tray: true },
    serve: { title: '서빙하기', hint: '주문하신 타코야끼가 완성됐어요.', action: '손님에게 건네기', tray: true },
    pay: { title: '계산하기', hint: '손님이 내민 돈을 눌러 받아요.', tray: true },
    next: { title: '계산 완료!', hint: '잘 먹겠습니다!', action: '다음 손님 받기', tray: true },
  }
  const visitors = ['유이', '하루', '나기', '루카', '마리', '소라']
  const sound = journeyAudio(document.querySelector('.sound'), null)
  const guest = document.querySelector('.guest')

  const octopusArtwork = `<svg viewBox="0 0 32 32" aria-hidden="true" stroke="#874b63" stroke-width="1.2" stroke-linejoin="round">
      <path d="m7 9 15-3 5 8-3 11-15 2-5-9Z" fill="#a95e78"/>
      <path d="m7 9 15-3 5 8-15 4-8-6Z" fill="#fff0df"/>
      <path d="m12 18 15-4-3 11-15 2Z" fill="#c27c91"/>
      <path d="m9 11 10-2 4 4-10 2Z" fill="#f7d7c9" stroke="none"/>
      <ellipse cx="17" cy="22" rx="2.7" ry="1.8" fill="#ffe2d8"/>
      <ellipse cx="23" cy="20" rx="2" ry="1.5" fill="#ffe2d8"/>
    </svg>`

  const batterArtwork = `<svg viewBox="0 0 100 110" aria-hidden="true" stroke="#68757b" stroke-width="2" stroke-linejoin="round">
    <defs><linearGradient id="steel-batter"><stop stop-color="#76868e"/><stop offset=".28" stop-color="#f7fafb"/><stop offset=".52" stop-color="#a4b2b9"/><stop offset=".76" stop-color="#e8eef0"/><stop offset="1" stop-color="#6b7a83"/></linearGradient></defs>
    <path d="M72 19h15q10 0 10 12v23q0 9-14 9" fill="none" stroke="#69777e" stroke-width="7"/>
    <path d="M13 22h66L58 76H39Z" fill="url(#steel-batter)"/>
    <path d="M39 76h19l-5 18H45Z" fill="url(#steel-batter)"/>
    <ellipse cx="46" cy="22" rx="33" ry="9" fill="#d7e0e3"/>
    <ellipse cx="46" cy="23" rx="28" ry="5" fill="#ffedbd" stroke="#aaa18a"/>
    <path d="M49 4v17m-9-17h18" fill="none" stroke="#57666c" stroke-width="4" stroke-linecap="round"/>
    <path d="M49 94v13" stroke="#ffe9b1" stroke-width="5" stroke-linecap="round"/>
    <path d="m28 36 13 31" stroke="#fff" opacity=".65"/>
  </svg>`

  const tongsArtwork = `<svg viewBox="0 0 110 100" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
    <path d="M82 10q18-4 11 13L47 70 36 62 80 16" fill="#d7e0e4" stroke="#6a7881" stroke-width="3"/>
    <path d="m85 17-48 42m51-38L48 66" fill="none" stroke="#fff" stroke-width="2"/>
    <path d="m36 57-13 8 5 12 17-7m-1-5-8 15 12 3 9-15" fill="#a2afb7" stroke="#64727b" stroke-width="2"/>
    <g stroke="#c79770" stroke-width="1"><path d="m16 70 19-7 9 11-22 7Z" fill="#f5d7b1"/><path d="m31 76 20-7 6 12-17 6Z" fill="#e8bc96"/><path d="m19 81 20-5-4 13-17 2Z" fill="#ffe3c3"/><path d="m35 66 17-5-4 15-13 2Z" fill="#f7ddbd"/></g>
  </svg>`

  const toolMotions = {
    kettle: { frames: ['translate(-50%,-160%)', 'translate(-50%,-92%)', 'translate(-50%,-160%)'], duration: 410 },
    octopus: { frames: ['translate(-56%,-145%) scale(.86) rotate(-18deg)', 'translate(-54%,-86%) scale(.74) rotate(12deg)', 'translate(-50%,-50%) scale(.39) rotate(0deg)'], duration: 370 },
    pick: { frames: ['translate(-6%,-135%) rotate(-9deg)', 'translate(-15%,-78%) rotate(9deg)', 'translate(-29%,-125%) rotate(18deg)'], duration: 310 },
    brush: { frames: ['translate(-12%,-96%) rotate(0deg)', 'translate(-60%,-56%) rotate(7deg)', 'translate(-112%,-62%) rotate(-20deg)'], duration: 340 },
    flakes: { frames: ['translate(-80%,-140%) rotate(-12deg)', 'translate(-50%,-65%) rotate(8deg)', 'translate(-25%,-130%) rotate(-8deg)'], duration: 480 },
  }

  const board = document.querySelector('#board')
  const gesture = document.querySelector('#gesture')
  const restingTool = document.querySelector('#resting-tool')
  const packingTray = document.querySelector('#packing-tray')
  const sprinkleArea = document.querySelector('#sprinkle-area')
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const menuPanel = document.querySelector('#menu')
  const saucePanel = document.querySelector('#sauce-selection')
  const action = document.querySelector('#action')
  const title = document.querySelector('#step-title')
  const hint = document.querySelector('#step-hint')
  const count = document.querySelector('#meter')
  const notice = document.querySelector('#notice')
  const waitMeter = document.querySelector('#wait-meter')
  const receiptName = document.querySelector('#order-menu')
  const receiptDetails = document.querySelector('#order-details')

  function restoreSales() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey))
      if (Number.isSafeInteger(saved?.sales) && saved.sales >= 0 &&
          Number.isSafeInteger(saved.served) && saved.served >= 0) return saved
    } catch {
      // The register still works during the current visit.
    }
    return { sales: 0, served: 0 }
  }

  const register = restoreSales()
  let orderIndex = randomOrder()
  let guestIndex = register.served % visitors.length
  let stage = 'pour'
  let selectedSauce = null
  let heldPointer = null
  const pieces = Array(pieceCount).fill(0)
  const turns = Array(pieceCount).fill(0)

  const menuButtons = menu.map(item => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'menu-choice'
    button.style.setProperty('--flavor', item.color)
    button.innerHTML = `<span class="menu-dot" aria-hidden="true"></span><span class="menu-name"><strong>${item.name}</strong><small>${yen(item.price)}</small></span>`
    menuPanel.append(button)
    return button
  })

  const sauceButtons = menu.map(item => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'sauce-choice'
    button.style.setProperty('--flavor', item.color)
    button.setAttribute('aria-label', `${item.name} 양념통 선택`)
    button.innerHTML = `<span class="sauce-bottle" aria-hidden="true"><i></i></span><span>${item.name}</span>`
    saucePanel.append(button)
    return button
  })

  const template = document.querySelector('#piece-template')
  const pieceButtons = pieces.map((_, index) => {
    const button = template.content.firstElementChild.cloneNode(true)
    button.dataset.index = index
    button.querySelector('.filling').innerHTML = octopusArtwork
    button.querySelector('.flakes').innerHTML = Array.from({ length: 22 }, (_, flake) => {
      const x = 3 + (flake * 29) % 78
      const y = 5 + (flake * 37) % 79
      return `<i style="--x:${x}%;--y:${y}%;--angle:${(flake * 47) % 170 - 85}deg;--delay:${flake * -73}ms"></i>`
    }).join('')
    board.append(button)
    return button
  })
  const packedBalls = pieces.map(() => {
    const ball = document.createElement('i')
    ball.className = 'packed-ball'
    packingTray.append(ball)
    return ball
  })

  function toolGraphic(kind) {
    if (kind === 'octopus') return octopusArtwork
    if (kind === 'kettle') return batterArtwork
    if (kind === 'flakes') return tongsArtwork
    if (kind === 'tray') return '<img src="./assets/boat.svg" alt="" draggable="false">'
    return kind ? `<img src="./assets/${kind}.webp" alt="" draggable="false">` : ''
  }

  function moveTool(kind, target) {
    if (reduceMotion.matches) return
    const area = gesture.getBoundingClientRect()
    const cell = target.getBoundingClientRect()
    gesture.querySelectorAll('svg, img').forEach(graphic => graphic.remove())
    gesture.insertAdjacentHTML('beforeend', toolGraphic(kind))
    const graphic = gesture.lastElementChild
    graphic.style.left = `${cell.left + cell.width / 2 - area.left}px`
    graphic.style.top = `${cell.top + cell.height / 2 - area.top}px`
    const { frames, duration } = toolMotions[kind]
    const motion = graphic.animate(frames.map((transform, index) => ({ transform, opacity: index === 1 ? 1 : .1 })), {
      duration,
      easing: 'ease-out',
    })
    motion.onfinish = () => graphic.remove()
  }

  function animateTurn(button) {
    if (reduceMotion.matches) return
    const ball = button.querySelector('.ball')
    ball.getAnimations().forEach(animation => animation.cancel())
    ball.animate([
      { transform: 'rotate(0deg) scaleX(1)' },
      { transform: 'translateY(-12%) rotate(62deg) scaleX(.79)' },
      { transform: 'rotate(120deg) scaleX(1)' },
    ], { duration: 310, easing: 'ease-out' })
  }

  function updateRegister() {
    document.querySelector('#sales').textContent = yen(register.sales)
    document.querySelector('#served').textContent = `${register.served}명`
  }

  function saveRegister() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(register))
    } catch {
      // The total stays available while this page is open.
    }
    updateRegister()
  }

  function updatePieces() {
    const step = steps[stage]
    let done = 0
    pieces.forEach((state, index) => {
      const button = pieceButtons[index]
      button.dataset.state = state
      button.dataset.turns = turns[index]
      button.disabled = state !== step.piece
      const turnText = `${turns[index]} / ${turnsPerPiece}`
      button.querySelector('.turn-count').textContent = turnText
      const description = stage === 'flip' ? `${step.title}, ${turnText}` : button.disabled ? '대기' : step.title
      button.setAttribute('aria-label', `${index + 1}번 타코야끼, ${description}`)
      packedBalls[index].dataset.packed = String(state >= 5)
      if (state > step.piece) done++
    })
    count.hidden = step.piece === undefined
    if (stage === 'flip') count.textContent = `${turns.reduce((sum, turn) => sum + turn, 0)} / ${pieceCount * turnsPerPiece}`
    else if (!count.hidden) count.textContent = `${done} / ${pieceCount}`
  }

  function updateMenu() {
    menuButtons.forEach((button, index) => {
      button.disabled = true
      button.dataset.ordered = String(index === orderIndex)
      button.dataset.selected = String(index === selectedSauce)
    })
    saucePanel.hidden = stage !== 'choose-sauce'
    sauceButtons.forEach((button, index) => {
      button.disabled = stage !== 'choose-sauce'
      button.setAttribute('aria-pressed', String(index === selectedSauce))
    })
  }

  function render() {
    const step = steps[stage]
    const order = menu[orderIndex]
    title.textContent = step.title
    hint.textContent = step.hint
    notice.textContent = ''
    receiptName.textContent = order.name
    document.querySelector('#ticket-label').textContent = `${visitors[guestIndex]}의 주문`
    guest.dataset.guest = guestIndex
    guest.dataset.happy = String(stage === 'pay' || stage === 'next')
    receiptDetails.textContent = `6알 · ${yen(order.price)}`
    board.dataset.mode = step.tray ? 'tray' : 'pan'
    board.dataset.stage = stage
    board.dataset.heating = String(Boolean(step.duration))
    board.dataset.served = String(stage === 'pay' || stage === 'next')
    board.dataset.flavor = selectedSauce === null ? '' : menu[selectedSauce].id
    board.setAttribute('aria-label', step.tray ? '타코야끼 종이 나룻배' : '검은 타코야끼 팬')
    packingTray.hidden = stage !== 'box'
    sprinkleArea.hidden = stage !== 'bonito'
    updatePieces()
    updateMenu()

    waitMeter.hidden = !step.duration
    if (step.duration) {
      waitMeter.style.setProperty('--wait', `${step.duration}ms`)
      waitMeter.replaceChildren(document.createElement('i'))
    }

    const actionName = stage === 'pay' ? `${yen(order.price)} 받기` : step.action
    action.hidden = !actionName
    action.dataset.action = stage
    if (stage === 'pay') action.innerHTML = `<span class="bill-icon" aria-hidden="true">¥</span><span>${actionName}</span>`
    else action.textContent = actionName || ''

    const counterTool = stage === 'bonito' ? 'flakes' : step.tool
    restingTool.hidden = !toolMotions[counterTool]
    if (!restingTool.hidden) restingTool.innerHTML = toolGraphic(counterTool)
  }

  function enter(nextStage) {
    stage = nextStage
    if (stage === 'box') pieces.fill(4)
    render()
    const step = steps[stage]
    if (step.duration) {
      sound.play('sizzle')
      window.setTimeout(() => {
        sound.play('ready')
        enter(step.next)
      }, step.duration)
    }
  }

  function workOn(button, keyboard) {
    const index = Number(button.dataset.index)
    const step = steps[stage]
    if (step.piece === undefined || pieces[index] !== step.piece) return
    sound.play(({pour:'bill', fill:'click', flip:'step', box:'paper', sauce:'sauce'})[stage])
    if (toolMotions[step.tool]) moveTool(step.tool, button)
    if (stage === 'flip') {
      turns[index]++
      animateTurn(button)
      if (turns[index] < turnsPerPiece) {
        updatePieces()
        return
      }
    }
    pieces[index]++
    if (pieces.every(state => state > step.piece)) enter(step.next)
    else updatePieces()
    if (keyboard) {
      if (stage === 'choose-sauce') sauceButtons[orderIndex].focus()
      else if (stage === 'bonito') sprinkleArea.focus({ preventScroll: true })
      else if (!action.hidden) action.focus()
      else pieceButtons.find(piece => !piece.disabled)?.focus()
    }
  }

  function sprinkle() {
    if (stage !== 'bonito') return
    sound.play('paper')
    enter('seasoning')
    gesture.replaceChildren()
    if (!reduceMotion.matches) {
      for (let index = 0; index < 72; index++) {
        const flake = document.createElement('i')
        flake.className = 'season-particle'
        const area = gesture.getBoundingClientRect()
        const cell = pieceButtons[index % pieceCount].getBoundingClientRect()
        flake.style.left = `${cell.left - area.left + cell.width * (.15 + ((index * 13) % 70) / 100)}px`
        flake.style.top = `${cell.top - area.top + cell.height * (.15 + ((index * 17) % 60) / 100)}px`
        flake.style.animationDelay = `${Math.floor(index / pieceCount) * 28 + (index % pieceCount) * 220}ms`
        gesture.append(flake)
      }
    }
    pieceButtons.forEach((button, index) => window.setTimeout(() => {
      if (!reduceMotion.matches) moveTool('flakes', button)
      pieces[index] = 7
      updatePieces()
    }, reduceMotion.matches ? 0 : index * 220 + 160))
    window.setTimeout(() => {
      gesture.replaceChildren()
      enter('serve')
      action.focus({ preventScroll: true })
    }, reduceMotion.matches ? 80 : 1900)
  }
  sprinkleArea.addEventListener('click', sprinkle)

  sauceButtons.forEach((button, index) => button.addEventListener('click', () => {
    if (stage !== 'choose-sauce') return
    if (index !== orderIndex) {
      notice.textContent = `손님 주문은 ${menu[orderIndex].name}예요.`
      return
    }
    selectedSauce = index
    sound.play('shop')
    enter('sauce')
    pieceButtons[0].focus({ preventScroll: true })
  }))

  action.addEventListener('click', () => {
    if (stage === 'bonito') {
      sprinkle()
    } else if (stage === 'serve') {
      sound.play('shop')
      enter('pay')
      action.focus({ preventScroll: true })
    } else if (stage === 'pay') {
      register.sales += menu[orderIndex].price
      register.served++
      saveRegister()
      sound.play('coin')
      enter('next')
    } else if (stage === 'next') {
      orderIndex = (orderIndex + 1 + Math.floor(Math.random() * (menu.length - 1))) % menu.length
      guestIndex = (guestIndex + 1) % visitors.length
      if (!reduceMotion.matches) guest.animate([{opacity:.2,translate:'-15% 2%'},{opacity:1,translate:'0 0'}],{duration:340})
      selectedSauce = null
      pieces.fill(0)
      turns.fill(0)
      enter('pour')
      pieceButtons[0].focus({ preventScroll: true })
    }
  })

  pieceButtons.forEach(button => button.addEventListener('click', event => {
    if (event.detail === 0) workOn(button, true)
  }))

  board.addEventListener('pointerdown', event => {
    const button = event.target.closest('.piece')
    if (heldPointer !== null || event.button !== 0 || !button || button.disabled) return
    heldPointer = { id: event.pointerId, stage }
    board.setPointerCapture(event.pointerId)
    workOn(button, false)
  })

  board.addEventListener('pointermove', event => {
    if (heldPointer?.id !== event.pointerId || heldPointer.stage !== stage || stage === 'flip') return
    const button = document.elementFromPoint(event.clientX, event.clientY)?.closest('.piece')
    if (button && board.contains(button)) workOn(button, false)
  })

  function releasePointer(event) {
    if (heldPointer?.id === event.pointerId) heldPointer = null
  }

  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    board.addEventListener(event, releasePointer)
  }

  updateRegister()
  render()
})()
