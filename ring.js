// An illustrative solitaire, modeled here in millimetres. Project the same mesh
// from each angle so the setting, band and facets stay aligned.
function makeRing() {
  const faces = []
  const tau = Math.PI * 2
  function loop(n, point) {
    return Array.from({ length: n }, (_, i) => point((tau * i) / n))
  }
  function join(a, b, material) {
    a.forEach((v, i) => {
      const next = (i + 1) % a.length
      faces.push({ points: [v, a[next], b[next], b[i]], material })
    })
  }

  const band = (radius, z) => loop(72, (a) => [radius * Math.cos(a), radius * Math.sin(a), z])
  const profile = [
    [9, -1],
    [9.45, -1.23],
    [10.25, -1.23],
    [10.62, -0.8],
    [10.62, 0.8],
    [10.25, 1.23],
    [9.45, 1.23],
    [9, 1],
  ].map(([r, z]) => band(r, z))
  profile.forEach((edge, i) => join(edge, profile[(i + 1) % profile.length], 'gold'))

  const crown = (r, y, offset = 0) =>
    loop(12, (a) => [r * Math.cos(a + offset), y, r * Math.sin(a + offset)])
  const rim = crown(4.6, 13)
  const top = crown(2.7, 15.3, Math.PI / 12)
  const base = crown(2.05, 10)
  join(base, rim, 'crystal')
  rim.forEach((p, i) => {
    const next = (i + 1) % rim.length
    faces.push({ points: [p, top[i], rim[next]], material: 'crystal' })
    faces.push({ points: [top[i], top[next], rim[next]], material: 'crystal' })
  })
  faces.push({ points: top, material: 'crystal' })
  for (let i = 0; i < 4; i++) {
    const a = (tau * (i + 0.5)) / 4
    const prong = (r, y, w) =>
      loop(8, (t) => [Math.cos(a) * r + w * Math.cos(t), y, Math.sin(a) * r + w * Math.sin(t)])
    const tip = prong(4.5, 13.35, 0.44)
    join(prong(1.6, 9.8, 0.52), tip, 'gold')
    join(tip, prong(4.2, 13.85, 0.21), 'gold')
  }
  return faces
}

function enableRing() {
  const section = document.querySelector('#production')
  const canvas = section.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const angle = section.querySelector('input')
  const mesh = makeRing()
  const tilt = 0.36
  function draw(degrees) {
    const yaw = (degrees * Math.PI) / 180
    const project = ([x, y, z]) => {
      const depth = x * Math.sin(yaw) + z * Math.cos(yaw)
      return [
        x * Math.cos(yaw) - z * Math.sin(yaw),
        y * Math.cos(tilt) - depth * Math.sin(tilt),
        y * Math.sin(tilt) + depth * Math.cos(tilt),
      ]
    }
    const faces = mesh
      .map((face) => {
        const points = face.points.map(project)
        return {
          points,
          material: face.material,
          depth: points.reduce((sum, p) => sum + p[2], 0) / points.length,
        }
      })
      .sort((a, b) => a.depth - b.depth)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.save()
    ctx.translate(360, 256)
    ctx.scale(15, -15)
    ctx.beginPath()
    ctx.ellipse(0, -10.8, 8.7, 0.65, 0, 0, Math.PI * 2)
    ctx.fillStyle = '#41250f24'
    ctx.fill()
    ctx.lineJoin = 'round'
    for (const { points, material } of faces) {
      const [a, b, c] = points
      const u = b.map((v, i) => v - a[i]),
        v = c.map((n, i) => n - a[i])
      const x = u[1] * v[2] - u[2] * v[1],
        y = u[2] * v[0] - u[0] * v[2],
        z = u[0] * v[1] - u[1] * v[0]
      const light = Math.abs(-0.48 * x + 0.78 * y + 0.4 * z) / (Math.hypot(x, y, z) || 1)
      const gold = material === 'gold'
      ctx.fillStyle = gold
        ? 'hsl(20 98% ' + (31 + light * 34 + (light > 0.87 ? 21 : 0)) + '%)'
        : 'hsl(39 30% ' + (68 + 30 * light) + '%)'
      ctx.strokeStyle = gold ? '#471a07b0' : '#1e1c19'
      ctx.lineWidth = gold ? 0.085 : 0.17
      ctx.beginPath()
      for (const [x, y] of points) ctx.lineTo(x, y)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }
    ctx.restore()
  }
  let manual = false
  function setAngle(degrees) {
    angle.value = String(degrees)
    draw(angle.valueAsNumber)
  }
  canvas.closest('figure').hidden = false
  canvas.hidden = false
  angle.parentElement.hidden = false
  angle.addEventListener('input', () => {
    manual = true
    draw(angle.valueAsNumber)
  })
  let origin
  canvas.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') return
    manual = true
    origin = { x: event.clientX, angle: angle.valueAsNumber }
    canvas.setPointerCapture(event.pointerId)
  })
  canvas.addEventListener('pointermove', (event) => {
    if (!origin || !canvas.hasPointerCapture(event.pointerId)) return
    setAngle((origin.angle + (360 * (event.clientX - origin.x)) / canvas.clientWidth + 3600) % 360)
  })
  draw(angle.valueAsNumber)
  scrollScene(
    canvas,
    (t) => {
      if (!manual && section.open) setAngle(motion.matches ? 35 : 35 + 180 * t)
    },
    0.97,
    0.45,
  )
}
enableRing()
