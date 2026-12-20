// All three examples run locally. Leave their full, readable state in the HTML.
function openSourceDemos() {
  const router = document.querySelector('.routing')
  const replay = router.querySelector('.again')
  const film = document.querySelector('.film')
  const review = document.querySelector('.critique')
  const scrubber = film.querySelector('input')
  const frames = [...film.querySelectorAll('.strip button')]
  const shots = [
    ['00:04', '“Start with this much coffee.”', '18 g', 'A bag of coffee beans'],
    ['00:12', '“Slowly pour in the water.”', '300 ml', 'A kettle pours into a filter'],
    ['00:27', '“Let it brew for this long.”', '3 min', 'Steam rises from a mug'],
  ]
  const caption = film.querySelector('figcaption')
  const fields = caption.querySelectorAll('.sample-tag,strong,b,.extracted')
  function selectShot(index) {
    frames.forEach((el, i) => el.setAttribute('aria-pressed', String(index === i)))
    scrubber.value = index
    const [time, quote, quantity, scene] = shots[index]
    const title = time + ' · Coffee tutorial'
    scrubber.setAttribute('aria-valuetext', time + ', ' + quantity)
    ;[title, quote, quantity, scene].forEach((value, i) => (fields[i].textContent = value))
    animate(frames[index].querySelector('svg'), pop, 0, 340)
  }
  function animate(el, frames, delay, duration = 370, fill = 'backwards') {
    if (!motion.matches)
      el.animate(frames, { delay, duration, easing: 'cubic-bezier(.25,.65,.3,1)', fill })
  }
  const pop = [
    { transform: 'scale(.78) rotate(-5deg)', opacity: 0.48 },
    { transform: 'scale(1.07) rotate(2deg)' },
    { transform: 'none', opacity: 1 },
  ]
  const write = [
    { strokeDashoffset: 1, strokeDasharray: 1 },
    { strokeDashoffset: 0, strokeDasharray: 1 },
  ]
  const arrive = [
    { opacity: 0.28, transform: 'translateY(8px)' },
    { opacity: 1, transform: 'none' },
  ]
  function cancel(el) {
    el.getAnimations({ subtree: true }).forEach((a) => a.cancel())
  }
  function route() {
    cancel(router)
    router.querySelectorAll('.lane').forEach((lane, i) => {
      const delay = i * 1900
      animate(lane.querySelector('.ask'), arrive, delay)
      router.querySelectorAll('.wires g.' + (i ? 'second' : 'first')).forEach((group) => {
        group
          .querySelectorAll('path')
          .forEach((path, j) => animate(path, write, delay + [180, 640, 1070][j], 380))
      })
      animate(
        router.querySelector('.gateway svg'),
        [
          { transform: 'scale(1)' },
          { transform: 'scale(1.12) rotate(-4deg)' },
          { transform: 'scale(1)' },
        ],
        delay + 445,
        370,
        'none',
      )
      animate(lane.querySelector('.ai-model'), pop, delay + 915)
      animate(lane.querySelector('.check'), [{ opacity: 0.28 }, { opacity: 1 }], delay + 1290)
      animate(lane.querySelector('.check path'), write, delay + 1370, 260)
      animate(lane.querySelector('.answer b'), arrive, delay + 1530)
    })
    router
      .querySelectorAll('.costs i')
      .forEach((bar, i) =>
        animate(bar, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 3700 + i * 150, 510),
      )
    animate(router.querySelector('.saving strong'), pop, 4090)
  }
  function playOnEntry(el, play) {
    if (!window.IntersectionObserver) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.38) return
        observer.disconnect()
        if (!motion.matches) play()
      },
      { threshold: 0.38 },
    )
    observer.observe(el)
  }
  replay.hidden = motion.matches
  replay.addEventListener('click', route)
  motion.addEventListener('change', () => {
    replay.hidden = motion.matches
    if (motion.matches) [router, film].forEach(cancel)
  })
  playOnEntry(router, route)
  checkoutStream(review)
  film.querySelector('.timeline').hidden = false
  scrubber.setAttribute('aria-valuetext', '00:04, 18 g')
  frames.forEach((el, i) => {
    el.disabled = false
    el.addEventListener('click', () => selectShot(i))
  })
  scrubber.addEventListener('input', () => selectShot(scrubber.valueAsNumber))
  playOnEntry(film, () => frames.forEach((el, i) => animate(el.querySelector('svg'), pop, i * 130)))
}
// Keep the real text in place for layout and assistive technology. Only the
// temporary, decorative line streams. No requests go to a model or payment API.
function checkoutStream(figure) {
  if (!window.IntersectionObserver) return
  const button = figure.querySelector('.review-control')
  const list = figure.querySelector('ol')
  const rows = [...list.children]
  const line = document.createElement('span')
  line.className = 'review-stream'
  line.setAttribute('aria-hidden', 'true')
  let timer

  function control(label) {
    button.textContent = label
    button.setAttribute('aria-label', button.textContent + ' checkout walkthrough')
  }
  function finish() {
    clearTimeout(timer)
    line.remove()
    rows.forEach((row) => delete row.dataset.stage)
    list.style.removeProperty('--review-progress')
    control('Replay')
  }
  function prepare() {
    finish()
    control('Play')
    rows.forEach((row) => (row.dataset.stage = 'queued'))
    list.style.setProperty('--review-progress', '0%')
  }
  function start(index) {
    const row = rows[index]
    const output = row.querySelector('span')
    const words = output.textContent.split(' ')
    output.after(line)
    line.textContent = ''
    list.style.setProperty('--review-progress', (index / (rows.length - 1)) * 100 + '%')
    control('Skip')

    function type() {
      row.dataset.stage = 'typing'
      line.textContent += (line.textContent ? ' ' : '') + words.shift()
      if (words.length) {
        timer = setTimeout(type, 135)
      } else {
        timer = setTimeout(() => {
          line.remove()
          delete row.dataset.stage
          if (index + 1 < rows.length) start(index + 1)
          else finish()
        }, 420)
      }
    }
    if (row.dataset.status) {
      row.dataset.stage = 'waiting'
      line.textContent = row.dataset.status
      timer = setTimeout(() => {
        line.textContent = ''
        type()
      }, 1050)
    } else type()
  }

  // A partial scroll back should leave the finished example readable. Only
  // reset after the whole figure leaves the viewport.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (motion.matches) return
        if (!entry.isIntersecting) {
          prepare()
        } else if (
          rows[0].dataset.stage === 'queued' &&
          (entry.intersectionRatio >= 0.5 || entry.intersectionRect.height >= innerHeight * 0.5)
        ) {
          start(0)
        }
      }
    },
    { threshold: [0, 0.15, 0.3, 0.5] },
  )
  function configure() {
    observer.disconnect()
    finish()
    button.hidden = motion.matches
    if (!motion.matches) {
      prepare()
      observer.observe(figure)
    }
  }
  button.addEventListener('click', () => {
    if (line.isConnected) finish()
    else {
      prepare()
      start(0)
    }
  })
  motion.addEventListener('change', configure)
  configure()
}

openSourceDemos()
