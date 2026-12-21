const menu = document.querySelector('#menu')
const nav = document.querySelector('#navigation')
const phone = matchMedia('(max-width: 760px)')

function showMenu(open) {
  menu.hidden = !phone.matches
  menu.setAttribute('aria-expanded', String(open))
  nav.hidden = phone.matches && !open
}

showMenu(false)
phone.addEventListener('change', () => showMenu(false))
menu.addEventListener('click', () => {
  showMenu(nav.hidden)
  if (!nav.hidden) nav.querySelector('a').focus({ preventScroll: true })
})
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target)) showMenu(false)
})
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && phone.matches && !nav.hidden) {
    showMenu(false)
    menu.focus()
  }
})
// Wait for pointer clicks to finish before collapsing the header under the pointer.
document.addEventListener('keyup', (event) => {
  if (event.key === 'Tab' && !event.target.closest('header')) showMenu(false)
})

const stories = [...document.querySelectorAll('details')]
const expand = document.querySelector('#expand')
const allOpen = () => stories.every((story) => story.open)
expand.hidden = false
expand.addEventListener('click', () => {
  const open = !allOpen()
  stories.forEach((story) => {
    story.open = open
  })
})
stories.forEach((story) =>
  story.addEventListener('toggle', () => {
    expand.textContent = allOpen() ? 'Collapse all' : 'Expand all'
    expand.classList.toggle('expanded', allOpen())
  }),
)

const card = document.querySelector('#contact-card')
card.querySelector('.contact-links').append(document.querySelector('.email').cloneNode(true))
document.querySelector('#talk').addEventListener('click', (event) => {
  if (!card.showModal || event.metaKey || event.ctrlKey || event.shiftKey) return
  event.preventDefault()
  card.showModal()
})
card.querySelector('.close').addEventListener('click', () => card.close())
card.addEventListener('click', (event) => {
  if (event.target !== card) return
  const box = card.getBoundingClientRect()
  if (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  )
    card.close()
})

for (const copy of document.querySelectorAll('.copy')) {
  const address = copy.previousElementSibling
  const status = copy.nextElementSibling
  let timer
  copy.hidden = false
  copy.addEventListener('click', async () => {
    clearTimeout(timer)
    try {
      await navigator.clipboard.writeText(address.textContent)
      status.textContent = 'Copied!'
    } catch {
      const selection = window.getSelection()
      selection.selectAllChildren(address)
      status.textContent = 'Select and copy the email'
    }
    timer = setTimeout(() => {
      status.textContent = ''
    }, 2400)
  })
}

// Keep the two measured cutoffs discrete. There are no interpolated results.
const motion = matchMedia('(prefers-reduced-motion: reduce)')
function choose(group, render) {
  const controls = document.querySelector(group + ' .switch')
  const choices = [...controls.querySelectorAll('button')]
  controls.hidden = false
  function select(active) {
    for (const button of choices) button.setAttribute('aria-pressed', String(button === active))
    render(active.dataset)
  }
  for (const button of choices) button.addEventListener('click', () => select(button))
  select(choices[0])
}

const field = document.querySelector('.field')
for (let i = 0; i < 10; i++) field.append(document.createElement('span'))
choose('.cutoff', ({ score }) => {
  const strict = score === '0.90'
  field.classList.toggle('strict', strict)
  document.querySelector('.cutoff p').textContent = strict
    ? 'At 0.90, just 1.8% of pairs from different categories passed the cutoff.'
    : 'At 0.80, about 30% of pairs from different categories passed the cutoff.'
})
const attempts = document.querySelector('.attempts')
attempts.hidden = false
choose('.policy', ({ call }) => {
  const write = call === 'write'
  attempts.classList.toggle('stop', write)
  document.querySelector('.policy p').textContent = write
    ? 'Stop. The order may already exist. Check its status before trying again.'
    : 'Wait 250 ms and retry. If it times out again, wait 500 ms for one last try.'
})

const compare = document.querySelector('.replay')
const bars = document.querySelectorAll('.timing span')
let timer
function resetComparison() {
  clearTimeout(timer)
  compare.hidden = motion.matches
  compare.textContent = 'Compare in real time'
  bars.forEach((bar) => bar.getAnimations().forEach((animation) => animation.cancel()))
}
compare.addEventListener('click', () => {
  if (motion.matches) return
  resetComparison()
  compare.textContent = 'Restart comparison'
  bars.forEach((bar, index) =>
    bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
      duration: index === 0 ? 2500 : 200,
      easing: 'linear',
    }),
  )
  timer = setTimeout(() => {
    compare.textContent = 'Compare again'
  }, 2500)
})
motion.addEventListener('change', resetComparison)
resetComparison()

choose('.sale', ({ stock }) => {
  const low = stock === 'low'
  document.querySelector('.sale').classList.toggle('low', low)
  document.querySelector('.sale p').textContent = low
    ? 'Orders have drawn down stock. Reduce the ad budget for these rings.'
    : 'Stock is healthy. Keep promoting rings that meet the margin target.'
})

// The hero and stack link directly to individual stories, including on a fresh visit.
function openStory(hash) {
  const story = stories.find((item) => '#' + item.id === hash)
  if (!story) return
  story.open = true
  story.querySelector('summary').focus({ preventScroll: true })
  story.scrollIntoView({ block: 'start' })
}
window.addEventListener('hashchange', () => openStory(location.hash))
document.querySelector('main').addEventListener('click', (event) => {
  const link = event.target.closest('a')
  if (link && link.hash === location.hash) openStory(link.hash)
})
if (location.hash) openStory(location.hash)

// Illustrative routes only. No customer queries or live catalog calls.
const retrieval = document.querySelector('.retrieval')
const examplesByRoute = {
  design: [
    'A gold ring like a blooming flower',
    'No exact or text match. Both searches run in parallel and return one combined list.',
  ],
  sku: ['RNG-1042', 'The SKU matches one product. Search stops here without generating an embedding.'],
  fields: [
    '18K yellow gold',
    'No SKU matches. MongoDB finds the metal in the indexed product fields, so search stops here.',
  ],
}
choose('.retrieval', ({ route }) => {
  const [query, result] = examplesByRoute[route]
  retrieval.dataset.route = route
  retrieval.querySelector('.query').textContent = '“' + query + '”'
  retrieval.querySelector('p').textContent = result
})
