const initScrollTop = scrollToPosition => {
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
    scrollToPosition(0)
  })

  window.addEventListener('scroll', toggleScrollTopButton, { passive: true })
  toggleScrollTopButton()
}
