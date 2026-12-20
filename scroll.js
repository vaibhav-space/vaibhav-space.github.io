// Measure layout only when it changes. offsetTop ignores the transforms we paint.
const scrollScene = (() => {
  const scenes = []
  let frame,
    dirty = true,
    viewport,
    bottom

  function paint() {
    frame = 0
    if (dirty) {
      viewport = innerHeight
      bottom = Math.max(0, document.documentElement.scrollHeight - viewport)
      for (const scene of scenes) {
        const el = scene.el
        scene.height = el.offsetHeight
        scene.top = 0
        for (let parent = el; parent; parent = parent.offsetParent) scene.top += parent.offsetTop
        // A pinned scene can define its travel in document coordinates.
        const range =
          typeof scene.start === 'function'
            ? scene.start(scene.top, viewport)
            : [scene.top - scene.start * viewport, scene.top - scene.end * viewport]
        scene.from = range[0]
        scene.to = Math.min(bottom, range[1])
        scene.last = null
      }
      dirty = false
    }
    const y = Math.min(bottom, Math.max(0, scrollY))
    for (const scene of scenes) {
      if (!scene.height) continue
      const { from: start, to: end } = scene
      const t = motion.matches || y >= end ? 1 : Math.max(0, (y - start) / (end - start))
      if (t === scene.last) continue
      scene.last = t
      scene.draw(t)
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint)
  }
  function measure() {
    dirty = true
    schedule()
  }
  const observer = new ResizeObserver(measure)
  observer.observe(document.body)
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', measure)
  window.addEventListener('pageshow', measure)
  motion.addEventListener('change', measure)
  document.fonts.ready.then(measure)
  return (el, draw, start = 1.02, end = 0.68) => {
    scenes.push({ el, draw, start, end })
    observer.observe(el)
    measure()
  }
})()

function animatePortfolio() {
  const one = (selector) => document.querySelector(selector)
  const all = (selector) => document.querySelectorAll(selector)
  const phase = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)))
  const smooth = (t) => t * t * (3 - 2 * t)
  const set = (el, key, value) => el.style.setProperty('--' + key, value.toFixed(4))

  // Fly the drawing along the actual ink path, banking with its tangent.
  function fly(svg, t, takeoff) {
    const path = svg.querySelector('path')
    const plane = svg.querySelector('use')
    const length = path.getTotalLength()
    const distance = t * length
    const { x, y } = path.getPointAtLength(distance)
    const a = path.getPointAtLength(Math.max(distance - 6, 0))
    const b = path.getPointAtLength(Math.min(distance + 6, length))
    const turn = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
    const size = takeoff ? 0.83 + 0.24 * Math.sin(Math.PI * t) : 1.18
    plane.setAttribute(
      'transform',
      'translate(' + x + ' ' + y + ') rotate(' + turn + ') scale(' + size + ')',
    )
    // Leave a short gap at the tail, then draw the trail one dash at a time.
    const dashes = Math.max(0, Math.floor((distance - 24 * size) / 15))
    path.style.strokeDasharray = '6 9 '.repeat(dashes) + '0 ' + length
    svg.style.opacity = phase(t, 0, 0.08)
  }

  const intro = one('.intro')
  const takeoff = one('.takeoff')
  const studio = one('.studio')
  const work = one('#work')
  scrollScene(
    work,
    () => {
      const start = Math.max(0, work.offsetTop - innerHeight * 0.92)
      const t = motion.matches ? 0 : phase(scrollY, start, work.offsetTop - 40)
      fly(takeoff, smooth(t), true)
      set(studio, 'lift', t)
    },
    1,
    0,
  )
  scrollScene(intro, (t) => set(intro, 'drift', motion.matches ? 0 : t), 0, -0.55)
  const flourish = one('.flourish path')
  const ink = flourish.getTotalLength()
  scrollScene(
    work,
    (t) => {
      flourish.style.strokeDasharray = ink
      flourish.style.strokeDashoffset = ink * (1 - smooth(t))
    },
    1.03,
    0.68,
  )

  all('summary').forEach((el, i) => {
    el.style.setProperty('--turn', [-24, 52, -68, 32, -38][i] + 'deg')
    scrollScene(
      el,
      (t) => {
        const p = phase(t, 0, 0.9)
        const recoil = Math.sin(p * Math.PI) * p * 0.46
        set(el, 'burst', Math.sin(Math.PI * phase(t, 0.32, 0.96)))
        set(el, 'entry', (1 - p) ** 2 - recoil)
        set(el, 'copy', (1 - phase(t, 0.05, 0.9)) ** 2)
        set(el, 'detail', (1 - phase(t, 0.24, 1)) ** 2)
        set(el, 'rule-progress', smooth(phase(t, 0, 0.72)))
      },
      1.025,
      0.61,
    )
  })

  for (const el of all('.sketch, .portrait')) {
    const pieces = el.querySelectorAll('li, .field span, .attempts span')
    scrollScene(
      el,
      (t) => {
        set(el, 'paper-offset', (1 - t) ** 2)
        set(el, 'tape', smooth(phase(t, 0.55, 1)))
        pieces.forEach((piece, i) => {
          const delay = (0.36 * i) / pieces.length
          set(piece, 'step', (1 - phase(t, delay, delay + 0.62)) ** 2)
        })
      },
      1.03,
      0.52,
    )
  }
  for (const el of all(
    '.layer, .about-copy > p, .section > h2, #source-title, #stack-title, #about-title, footer h2',
  )) {
    scrollScene(el, (t) => {
      set(el, 'enter', (1 - t) ** 2)
      set(el, 'line', smooth(phase(t, 0, 0.8)))
    })
  }
  const question = one('.frontend-question')
  scrollScene(
    question,
    (t) => {
      set(question, 'approach', (1 - phase(t, 0, 0.44)) ** 2)
      set(question, 'press', Math.sin(Math.PI * phase(t, 0.34, 0.55)))
      set(question, 'underline', smooth(phase(t, 0.38, 0.76)))
      set(question, 'written', smooth(phase(t, 0.65, 1)))
    },
    1,
    0.4,
  )

  for (const el of all('mark')) {
    const [start, end] = el.closest('#frontend') ? [0.99, 0.81] : [0.71, 0.45]
    scrollScene(el, (t) => set(el, 'highlight', smooth(t)), start, end)
  }
  scrollScene(one('footer'), (t) => fly(one('.landing'), smooth(t), false), 0.98, 0.24)
}
animatePortfolio()
