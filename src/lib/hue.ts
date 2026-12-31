/**
 * The average color of an image, as a hue and saturation. Stronger colors count more.
 *
 * Hue is an angle, so averaging the numbers doesn't work: 350 and 10 are both red, but their middle, 180, isn't.
 * Each pixel is treated as an arrow pointing at its hue instead, and the sum of the arrows points at the average.
 */
export async function hueOf(src: string) {
  const img = new Image()
  // Without this the browser won't let the page read the pixels of a picture from another site
  img.crossOrigin = 'anonymous'
  img.src = src
  await img.decode()
  const canvas = document.createElement('canvas')
  // Shrinking it to 24 x 24 does most of the averaging, and leaves only 576 pixels to go through
  canvas.width = canvas.height = 24
  const g = canvas.getContext('2d')!
  g.drawImage(img, 0, 0, 24, 24)
  const d = g.getImageData(0, 0, 24, 24).data
  // x and y add up the arrows. sum is how colorful the picture is overall.
  let x = 0, y = 0, sum = 0
  for (let i = 0; i < d.length; i += 4) {
    const [r, gr, b] = [d[i], d[i + 1], d[i + 2]]
    const max = Math.max(r, gr, b), k = max - Math.min(r, gr, b)
    if (!k) continue // grays have no hue
    // The usual formula for hue. Which of red, green or blue is strongest picks the third of the circle.
    const h = ((max === r ? (gr - b) / k : max === gr ? 2 + (b - r) / k : 4 + (r - gr) / k) * Math.PI) / 3
    x += Math.cos(h) * k
    y += Math.sin(h) * k
    sum += k
  }
  // Covers are mostly dull once averaged, so strength is raised by 1.7, then capped to keep text easy to read
  return { h: Math.round(((Math.atan2(y, x) * 180) / Math.PI + 360) % 360), s: Math.round(Math.min(70, (sum / 576) * 1.7)) }
}
