export const initScrollTop = () => {
  const scrollTopButton = document.querySelector('.scroll-top')

  if (!scrollTopButton) return

  const toggleScrollTopButton = () => {
    if (window.scrollY > 300) {
      scrollTopButton.classList.add('is-visible')
    } else {
      scrollTopButton.classList.remove('is-visible')
    }
  }

  scrollTopButton.addEventListener('click', () => {
    document.documentElement.style.scrollBehavior = 'smooth'
    document.body.style.scrollBehavior = 'smooth'

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  })

  window.addEventListener('scroll', toggleScrollTopButton, { passive: true })
  toggleScrollTopButton()
}
