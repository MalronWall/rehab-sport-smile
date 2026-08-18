const initSmoothScroll = () => {
  const header = document.querySelector('.site-header')
  const root = document.documentElement
  const initialInlineScrollBehavior = root.style.scrollBehavior
  let animationFrameId = null

  const easeInOutCubic = progress => (
    progress < 0.5
      ? 4 * progress ** 3
      : 1 - ((-2 * progress + 2) ** 3) / 2
  )

  const scrollToPosition = (requestedY, onComplete) => {
    if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId)
    }

    const startY = window.scrollY
    const maxY = Math.max(0, root.scrollHeight - window.innerHeight)
    const targetY = Math.max(0, Math.min(requestedY, maxY))
    const distance = targetY - startY

    if (Math.abs(distance) < 1) {
      onComplete?.()
      return
    }

    const duration = Math.min(900, Math.max(500, Math.abs(distance) * 0.35))
    const startTime = performance.now()

    root.style.scrollBehavior = 'auto'

    const animate = currentTime => {
      const progress = Math.min((currentTime - startTime) / duration, 1)
      const nextY = startY + distance * easeInOutCubic(progress)

      window.scrollTo(0, nextY)

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate)
        return
      }

      animationFrameId = null
      root.style.scrollBehavior = initialInlineScrollBehavior
      onComplete?.()
    }

    animationFrameId = requestAnimationFrame(animate)
  }

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', event => {
      const hash = link.getAttribute('href')

      if (!hash || hash === '#') return

      const targetId = decodeURIComponent(hash.slice(1))
      const target = document.getElementById(targetId)

      if (!target) return

      event.preventDefault()

      const viewportTop = window.visualViewport?.offsetTop ?? 0
      const headerOffset = targetId === 'top' ? 0 : (header?.offsetHeight ?? 0) + viewportTop
      const targetY = target.getBoundingClientRect().top + window.scrollY - headerOffset

      scrollToPosition(targetY, () => {
        try {
          history.pushState(null, '', hash)
        } catch {
          // The scroll remains functional when file:// history updates are restricted.
        }
      })
    })
  })

  return scrollToPosition
}
