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
    pour: { title: '반죽 붓기', hint: '빈 홈을 누르거나 쓸어 주전자로 반죽을 부어요.', tool: 'kettle', toolName: '반죽 주전자', piece: 0, next: 'fill' },
    fill: { title: '문어 넣기', hint: '반죽마다 문어 한 조각씩 넣어요.', tool: 'octopus', toolName: '손질한 문어', piece: 1, next: 'first-heat' },
    'first-heat': { title: '아랫면 굽기', hint: '가장자리가 익을 때까지 기다려요.', duration: 2500, next: 'flip' },
    flip: { title: '세 번씩 돌리기', hint: '한 알을 세 번 눌러 동그랗게 굴려요.', tool: 'pick', toolName: '타코야끼 꼬치', piece: 2, next: 'finish-heat' },
    'finish-heat': { title: '노릇하게 마무리', hint: '뒤집은 쪽도 익혀요.', duration: 2100, next: 'box' },
    box: { title: '종이 나룻배에 담기', hint: '다 익은 타코야끼를 눌러 하나씩 옮겨요.', tool: 'tray', toolName: '종이 나룻배', piece: 4, next: 'choose-sauce' },
    'choose-sauce': { title: '소스 고르기', hint: '손님 주문과 같은 메뉴를 눌러요.', tool: 'brush', toolName: '소스 붓', tray: true },
    sauce: { title: '붓으로 소스 바르기', hint: '타코야끼 위를 눌러 소스를 바르거나, 붓으로 쓸어요.', tool: 'brush', toolName: '소스 붓', tray: true, piece: 5, next: 'bonito' },
    bonito: { title: '가쓰오부시 뿌리기', hint: '종이 나룻배를 눌러 한 판에 뿌려요.', action: '한 판에 뿌리기', tray: true },
    seasoning: { title: '가쓰오부시 뿌리기', hint: '여섯 알에 골고루 뿌리는 중…', tool: 'flakes', toolName: '가쓰오부시', tray: true },
    serve: { title: '서빙하기', hint: '주문하신 타코야끼가 완성됐어요.', action: '손님에게 건네기', tray: true },
    pay: { title: '계산하기', hint: '손님이 내민 돈을 눌러 받아요.', tray: true },
    next: { title: '계산 완료!', hint: '잘 먹겠습니다!', action: '다음 손님 받기', tray: true },
  }
  const visitors = ['유이', '하루', '나기', '루카', '마리', '소라']
  const sound = journeyAudio(document.querySelector('.sound'), null)
  const guest = document.querySelector('.guest')

  const octopusArtwork = `<svg viewBox="0 0 24 24" aria-hidden="true" stroke="#634840" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M3 10c2-3 5-3 8 0 3 3 3 6 6 6 2 0 3-2 3-4 0-2-2-3-3-2-1 1-2 0-1-1 1-2 4-2 5 0 3 3 1 9-2 11-4 3-8 0-11-2l-4-4c-2-1-2-3-1-4Z" fill="#9f5d83"/>
      <path d="M10 10c3 3 4 7 8 7 2 0 3-2 4-4" fill="none" stroke="#dda1af" stroke-width="1.2"/>
      <ellipse cx="6" cy="11.6" rx="3" ry="3.4" transform="rotate(-30 6 11.6)" fill="#ffe2d1" stroke="#793f60"/>
      <path d="M4.6 10.6q1.1-.8 2 .5" fill="none" stroke="#e3a894" stroke-width="1"/>
      <ellipse cx="9.9" cy="17.2" rx="1.85" ry="1.3" transform="rotate(38 9.9 17.2)" fill="#ffd0c5" stroke="#74435d" stroke-width=".85"/>
      <ellipse cx="13.7" cy="19.3" rx="1.65" ry="1.12" fill="#ffd0c5" stroke="#74435d" stroke-width=".85"/>
      <ellipse cx="17.3" cy="19.6" rx="1.35" ry=".95" fill="#ffd0c5" stroke="#74435d" stroke-width=".8"/>
    </svg>`

  const toolMotions = {
    kettle: { frames: ['translate(-15%,-125%) rotate(0deg)', 'translate(-12%,-75%) rotate(-28deg)', 'translate(-15%,-125%) rotate(1deg)'], duration: 410 },
    octopus: { frames: ['translate(-56%,-145%) scale(.86) rotate(-18deg)', 'translate(-54%,-86%) scale(.74) rotate(12deg)', 'translate(-50%,-50%) scale(.39) rotate(0deg)'], duration: 370 },
    pick: { frames: ['translate(-6%,-135%) rotate(-9deg)', 'translate(-15%,-78%) rotate(9deg)', 'translate(-29%,-125%) rotate(18deg)'], duration: 310 },
    brush: { frames: ['translate(-12%,-96%) rotate(0deg)', 'translate(-60%,-56%) rotate(7deg)', 'translate(-112%,-62%) rotate(-20deg)'], duration: 340 },
    flakes: { frames: ['translate(-135%,-120%) rotate(-17deg)', 'translate(-45%,-116%) rotate(-28deg)', 'translate(65%,-113%) rotate(-12deg)'], duration: 660 },
  }

  const board = document.querySelector('#board')
  const gesture = document.querySelector('#gesture')
  const restingTool = document.querySelector('#resting-tool')
  const packingTray = document.querySelector('#packing-tray')
  const sprinkleArea = document.querySelector('#sprinkle-area')
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const menuPanel = document.querySelector('#menu')
  const action = document.querySelector('#action')
  const title = document.querySelector('#step-title')
  const hint = document.querySelector('#step-hint')
  const count = document.querySelector('#meter')
  const tool = document.querySelector('#tool')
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

  const template = document.querySelector('#piece-template')
  const pieceButtons = pieces.map((_, index) => {
    const button = template.content.firstElementChild.cloneNode(true)
    button.dataset.index = index
    button.querySelector('.filling').innerHTML = octopusArtwork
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
    return kind ? `<img src="./assets/${kind}.webp" alt="" draggable="false">` : ''
  }

  function moveTool(kind, target) {
    if (reduceMotion.matches) return
    const area = gesture.getBoundingClientRect()
    const cell = target.getBoundingClientRect()
    gesture.innerHTML = toolGraphic(kind)
    const graphic = gesture.firstElementChild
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
      button.disabled = stage !== 'choose-sauce'
      button.dataset.ordered = String(index === orderIndex)
      button.dataset.selected = String(index === selectedSauce)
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

    tool.hidden = !step.tool
    if (step.tool) {
      tool.innerHTML = `${toolGraphic(step.tool)}<span>${step.toolName}</span>`
    }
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
      if (stage === 'choose-sauce') menuButtons[orderIndex].focus()
      else if (stage === 'bonito') sprinkleArea.focus({ preventScroll: true })
      else if (!action.hidden) action.focus()
      else pieceButtons.find(piece => !piece.disabled)?.focus()
    }
  }

  function sprinkle() {
    if (stage !== 'bonito') return
    pieces.fill(7)
    sound.play('paper')
    enter('seasoning')
    gesture.replaceChildren()
    if (!reduceMotion.matches) {
      moveTool('flakes', board)
      for (let index = 0; index < 15; index++) {
        const flake = document.createElement('i')
        flake.className = 'season-particle'
        flake.style.left = `${8 + (index * 53) % 83}%`
        flake.style.top = `${23 + (index * 19) % 47}%`
        flake.style.animationDelay = `${(index % 5) * 22}ms`
        gesture.append(flake)
      }
    }
    window.setTimeout(() => {
      gesture.replaceChildren()
      enter('serve')
      action.focus({ preventScroll: true })
    }, reduceMotion.matches ? 80 : 720)
  }
  sprinkleArea.addEventListener('click', sprinkle)

  menuButtons.forEach((button, index) => button.addEventListener('click', () => {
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
