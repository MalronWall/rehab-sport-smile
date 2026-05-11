export const initNavToggle = () => {
  const navToggle = document.querySelector('.nav-toggle')
  const mainNav = document.querySelector('.main-nav')

  if (!navToggle || !mainNav) return

  navToggle.addEventListener('click', (e) => {
    e.stopPropagation()

    const isExpanded = navToggle.getAttribute('aria-expanded') === 'true'

    navToggle.setAttribute('aria-expanded', String(!isExpanded))
    mainNav.classList.toggle('is-open')
  })

  mainNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.setAttribute('aria-expanded', 'false')
      mainNav.classList.remove('is-open')
    })
  })

  document.addEventListener('click', (e) => {
    const isClickInsideMenu = mainNav.contains(e.target)
    const isClickOnButton = navToggle.contains(e.target)

    if (!isClickInsideMenu && !isClickOnButton) {
      navToggle.setAttribute('aria-expanded', 'false')
      mainNav.classList.remove('is-open')
    }
  })
}
