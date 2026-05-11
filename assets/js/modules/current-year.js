export const initCurrentYear = () => {
  const yearElement = document.getElementById('year')

  if (!yearElement) return

  yearElement.textContent = new Date().getFullYear()
}
