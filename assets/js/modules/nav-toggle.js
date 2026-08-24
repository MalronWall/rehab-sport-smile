const initNavToggle = () => {
  const navToggle = document.querySelector('.nav-toggle')
  const mainNav = document.querySelector('.main-nav')

  if (!navToggle || !mainNav) return

  const isOpen = () => mainNav.classList.contains('is-open')

  const setOpen = (shouldOpen, { restoreFocus = false } = {}) => {
    navToggle.setAttribute('aria-expanded', String(shouldOpen))
    navToggle.setAttribute('aria-label', shouldOpen ? 'Fermer le sommaire' : 'Ouvrir le sommaire')
    mainNav.classList.toggle('is-open', shouldOpen)
    mainNav.toggleAttribute('inert', !shouldOpen)

    if (restoreFocus) navToggle.focus()
  }

  setOpen(false)

  navToggle.addEventListener('click', (event) => {
    event.stopPropagation()
    setOpen(!isOpen())
  })

  mainNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      setOpen(false)
    })
  })

  document.addEventListener('click', (event) => {
    const isClickInsideMenu = mainNav.contains(event.target)
    const isClickOnButton = navToggle.contains(event.target)

    if (isOpen() && !isClickInsideMenu && !isClickOnButton) {
      setOpen(false)
    }
  })

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false, { restoreFocus: true })
    }
  })
}
