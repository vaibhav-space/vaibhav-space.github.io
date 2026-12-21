// Orthographic projection keeps the printed labels and the case on the same
// planes. Use the projected faces for hit testing, including during rotation.
function createStack() {
  const canvas = document.querySelector('#hardware')
  const pen = canvas.getContext('2d')
  if (!pen || !pen.roundRect || !window.Path2D) return
  const layers = [...document.querySelectorAll('.layer')]
  const machine = canvas.closest('figure')
  const track = machine.closest('.stack-track')
  const caption = machine.querySelector('.stack-caption span')
  const meter = machine.querySelector('.stack-meter')
  const examples = layers.map((layer) => layer.querySelector('.example'))
  const names = layers.map((layer) => layer.querySelector('h3').textContent)
  const ink = '#161616'
  const ivory = '#ffffff'
  const accent = '#ff503c'
  const tau = 2 * Math.PI
  const width = 342,
    depth = 208,
    height = 46
  const spin = 0.54,
    pitch = 0.4
  let angle = spin,
    elevation = pitch,
    selected = 0,
    hovered = -1
  let extension = layers.map((_, i) => (i === selected ? 1 : 0))
  let animation,
    drag,
    visibleFaces = []

  function shape(fill, stroke = ink, weight = 2.2) {
    if (fill) {
      pen.fillStyle = fill
      pen.fill()
    }
    if (stroke) {
      pen.strokeStyle = stroke
      pen.lineWidth = weight
      pen.stroke()
    }
  }
  function box(x, y, w, h, fill, stroke = ink, weight = 2.2, radius = 0) {
    pen.beginPath()
    pen.roundRect(x, y, w, h, radius)
    shape(fill, stroke, weight)
  }
  function dot(x, y, r, fill, stroke = null, weight = 1.6) {
    pen.beginPath()
    pen.arc(x, y, r, 0, tau)
    shape(fill, stroke, weight)
  }
  function line(points, color = ink, weight = 1.8) {
    pen.beginPath()
    for (const pt of points) pen.lineTo(...pt)
    shape(null, color, weight)
  }

  function screw(x, y) {
    dot(x, y, 4.6, ivory, ink, 1.8)
    line(
      [
        [x - 2, y + 2],
        [x + 2, y - 2],
      ],
      ink,
      1.6,
    )
  }
  function word(text, x, y, size = 18, color = ink) {
    pen.fillStyle = color
    pen.font = 'bold ' + size + 'px ui-monospace, Menlo, monospace'
    pen.fillText(text, x, y)
  }
  function face(i, size, side, active) {
    const base = active ? (side ? '#d83321' : accent) : side ? '#ccc9c0' : '#f3f3f0'
    box(0, 0, size, height, base, ink, 2.8)
    line(
      [
        [2, 3],
        [size - 2, 3],
      ],
      active ? '#ffb7ae' : ivory,
      2,
    )
    line(
      [
        [1, height - 3],
        [size - 1, height - 3],
      ],
      ink,
      1.15,
    )
    const name = layers[i].dataset.label
    if (side) {
      for (let x = 16; x <= size - 16; x += 7)
        line(
          [
            [x, 14],
            [x - 4, 31],
          ],
          ink,
          2.7,
        )
      box(41, 8, size - 82, 30, base, ink, 1.7, 4)
      const font = 16
      word(name, (size - name.length * font * 0.602) / 2, 29, font)
      return
    }
    screw(13, 22)
    screw(size - 13, 22)
    box(30, 10, 35, 25, ink, null, 0, 4)
    word('0' + (i + 1), 37, 28, 17, ivory)
    word(name, 79, 29, 19)
    for (let x = 226; x < 276; x += 7)
      line(
        [
          [x, 15],
          [x - 5, 30],
        ],
        ink,
        2.7,
      )
    dot(291, 23, 5, active ? ivory : '#747471', ink, 1.8)
    dot(307, 23, 5, active ? ink : '#747471', ink, 1.8)
    if (i === hovered && !active)
      line(
        [
          [80, 34],
          [80 + 11 * name.length, 34],
        ],
        accent,
        3.3,
      )
  }

  // Circuit traces, pins and the portfolio's smiling sun, printed on the lid.
  function lid(i, active) {
    const color = active ? '#ff705e' : '#ffffff'
    box(0, 0, width, depth, color, ink, 3)
    for (const x of [13, width - 13]) for (const y of [13, depth - 13]) screw(x, y)
    if (i > 0) {
      for (let x = 30; x < width - 24; x += 12)
        line(
          [
            [x, depth - 28],
            [x - 8, depth - 13],
          ],
          ink,
          1.4,
        )
      return
    }
    pen.save()
    pen.translate(width / 2, depth / 2)
    for (const dir of [1, -1]) {
      pen.save()
      pen.scale(dir, 1)
      for (let j = 0; j < 9; j++) {
        const y = (j - 4) * 10
        const endY = y * 1.8
        const endX = 140 - (j % 3) * 14
        line(
          [
            [46, y],
            [72 + (j % 2) * 12, y],
            [72 + (j % 2) * 12 + Math.abs(y) * 0.8, endY],
            [endX, endY],
          ],
          ink,
          1.7,
        )
        dot(endX, endY, 3.3, ivory, ink, 1.5)
        box(49, y - 2.5, 12, 5, ink, null)
        box(y - 2.5, 49 * dir - 6, 5, 12, ink, null)
      }
      pen.restore()
    }
    box(-50, -46, 104, 104, ink, null, 0, 12)
    box(-52, -52, 104, 104, ivory, ink, 3.4, 12)
    pen.beginPath()
    for (let n = 0; n < 30; n++) {
      const a = (tau * n) / 30
      const r = n % 2 ? 25 : 43
      pen.lineTo(Math.cos(a) * r, Math.sin(a) * r)
    }
    pen.closePath()
    shape(accent, ink, 1.8)
    for (const x of [-7, 7])
      line(
        [
          [x, -9],
          [x, -4],
        ],
        ink,
        4.6,
      )
    pen.beginPath()
    pen.arc(0, -2, 14, 0.36, Math.PI - 0.36)
    shape(null, ink, 3.3)
    pen.restore()
  }

  function render() {
    const cos = Math.cos(angle),
      sin = Math.sin(angle)
    const rise = Math.sin(elevation),
      vertical = Math.cos(elevation)
    const project = (x, y, z) => [
      285 + x * cos - z * sin,
      252 + (x * sin + z * cos) * rise + y * vertical,
    ]
    pen.setTransform(2, 0, 0, 2, 0, 0)
    pen.clearRect(0, 0, 570, 540)
    pen.lineJoin = 'round'
    pen.lineCap = 'round'
    visibleFaces = []
    function plane(index, origin, across, down, w, h, paint) {
      const [x, y] = origin
      const dx = across[0] - x,
        dy = across[1] - y
      const ex = down[0] - x,
        ey = down[1] - y
      if (dx * ey - dy * ex < 2) return
      const path = new Path2D()
      path.moveTo(x, y)
      path.lineTo(...across)
      path.lineTo(x + dx + ex, y + dy + ey)
      path.lineTo(...down)
      path.closePath()
      visibleFaces.push({ path, index })
      pen.save()
      pen.transform(dx / w, dy / w, ex / h, ey / h, x, y)
      paint()
      pen.restore()
      pen.strokeStyle = ink
      pen.lineWidth = 2.4
      pen.stroke(path)
    }

    const corners = [
      [-width / 2, -depth / 2],
      [width / 2, -depth / 2],
      [width / 2, depth / 2],
      [-width / 2, depth / 2],
    ]
    const shadow = corners.map(([x, z]) => project(x, 179, z))
    pen.beginPath()
    shadow.forEach(([x, y]) => pen.lineTo(x + 9, y + 5))
    shape('#1616161a', null)
    for (let i = layers.length - 1; i >= 0; i--) {
      const top = (i - 2) * (height + 18) - height / 2
      const pull = extension[i] * 39
      const point = (k, off = 0) => {
        const [x, z] = corners[k]
        return project(x + pull * (cos + 0.33 * sin), top + off, z + pull * (0.33 * cos - sin))
      }
      const active = i === selected
      if (i > 0) {
        pen.beginPath()
        for (const [x, z] of corners) pen.lineTo(...project(x * 0.95, top - 4, z * 0.95))
        shape('#16161640', null)
      }
      for (let edge = 0; edge < 4; edge++) {
        const next = (edge + 1) % 4
        const side = edge % 2 === 1
        const length = side ? depth : width
        plane(i, point(next), point(edge), point(next, height), length, height, () =>
          face(i, length, side, active),
        )
      }
      plane(i, point(0), point(1), point(3), width, depth, () => lid(i, active))
    }
  }

  function move(nextAngle = angle, nextPitch = elevation) {
    cancelAnimationFrame(animation)
    const start = performance.now(),
      initial = angle,
      initialPitch = elevation,
      first = extension.slice()
    function step(now) {
      const fraction = motion.matches ? 1 : Math.min(1, Math.max(0, (now - start) / 280))
      const t = 1 - (1 - fraction) ** 3
      angle = initial + (nextAngle - initial) * t
      elevation = initialPitch + (nextPitch - initialPitch) * t
      extension = first.map((v, i) => v + ((i === selected ? 1 : 0) - v) * t)
      render()
      if (fraction < 1) animation = requestAnimationFrame(step)
    }
    step(start)
  }

  const buttons = layers.map((layer, i) => {
    const title = layer.querySelector('h3')
    const button = document.createElement('button')
    button.type = 'button'
    meter.append(document.createElement('i'))
    const number = document.createElement('span')
    number.textContent = '0' + (i + 1)
    number.setAttribute('aria-hidden', 'true')
    button.append(number, title.textContent)
    title.replaceChildren(button)
    button.addEventListener('click', () => {
      select(i)
    })
    layer.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return
      hovered = i
      render()
    })
    layer.addEventListener('pointerleave', () => {
      hovered = -1
      render()
    })
    return button
  })
  function select(i, automatic = false) {
    selected = i
    buttons.forEach((button, index) => {
      button.setAttribute('aria-pressed', String(i === index))
      meter.children[index].classList.toggle('current', i === index)
    })
    caption.textContent = names[i]
    // Scrolling only changes the selected layer. Reserve rotation for deliberate input.
    if (automatic || motion.matches) {
      cancelAnimationFrame(animation)
      extension = layers.map((_, index) => Number(i === index))
      render()
    } else move()
  }

  function hit(event) {
    const rect = canvas.getBoundingClientRect()
    const x = ((event.clientX - rect.left) * canvas.width) / rect.width
    const y = ((event.clientY - rect.top) * canvas.height) / rect.height
    for (let i = visibleFaces.length - 1; i >= 0; i--) {
      const face = visibleFaces[i]
      if (pen.isPointInPath(face.path, x, y)) return face.index
    }
    return -1
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' || !e.isPrimary || e.button !== 0) return
    cancelAnimationFrame(animation)
    drag = { x: e.clientX, y: e.clientY, angle, elevation, id: e.pointerId, moved: false }
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return
    if (!drag) {
      const current = hit(e)
      if (hovered !== current) {
        hovered = current
        render()
      }
      return
    }
    if (e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 6) return
    drag.moved = true
    angle = drag.angle - (dx * tau) / canvas.clientWidth
    elevation = Math.max(0.21, Math.min(0.57, drag.elevation + dy * 0.003))
    render()
  })
  // Native scrolling cancels the touch pointer before pointerup.
  canvas.addEventListener('pointerup', (e) => {
    const tap = e.pointerType === 'touch' && e.isPrimary
    if (!tap && (!drag || drag.id !== e.pointerId)) return
    const picked = hit(e)
    if ((tap || !drag.moved) && picked !== -1) {
      select(picked)
    } else if (!tap) move()
    drag = null
  })
  canvas.addEventListener('pointerleave', () => {
    hovered = -1
    render()
  })
  canvas.addEventListener('pointercancel', () => {
    if (!drag) return
    drag = null
    move()
  })
  machine.querySelectorAll('[data-spin]').forEach((button) =>
    button.addEventListener('click', () => {
      move(angle + (Number(button.dataset.spin) * tau) / 8, pitch)
    }),
  )
  machine.hidden = false
  // Observe only while the stack is on screen. A new selection costs one
  // canvas draw, with no canvas work between rows or above/below the section.
  let frame = 0
  let lastStep = -1
  function updateLayer() {
    frame = 0
    if (drag || motion.matches) return
    const inset = phone.matches ? machine.offsetHeight : 0
    const focus = inset + (innerHeight - inset) * 0.43
    let step = 0,
      closest = Infinity
    layers.forEach((el, index) => {
      const rect = el.getBoundingClientRect()
      const distance = Math.abs(rect.top + rect.height / 2 - focus)
      if (distance < closest) {
        closest = distance
        step = index
      }
    })
    if (step === lastStep) return
    lastStep = step
    if (step !== selected && !examples[selected].contains(document.activeElement)) select(step, true)
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(updateLayer)
  }
  function watch(active) {
    if (active && !motion.matches) {
      window.addEventListener('scroll', schedule, { passive: true })
      window.addEventListener('resize', schedule)
      schedule()
    } else {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
      frame = 0
    }
  }
  const observer = window.IntersectionObserver
    ? new IntersectionObserver((entries) => watch(entries[entries.length - 1].isIntersecting))
    : null
  function configure() {
    observer?.disconnect()
    watch(false)
    track.classList.toggle('flow', !!observer && !motion.matches)
    lastStep = -1
    select(selected, true)
    if (!motion.matches) observer?.observe(track)
  }
  motion.addEventListener('change', configure)
  configure()
}
createStack()
