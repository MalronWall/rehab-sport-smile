initNavToggle()
const smoothScrollTo = initSmoothScroll()
initScrollTop(smoothScrollTo)
initCurrentYear()

const initVisualViewportInsets = () => {
  const viewport = window.visualViewport
  const root = document.documentElement

  if (!viewport) return

  let updateFrame

  const updateInsets = () => {
    window.cancelAnimationFrame(updateFrame)
    updateFrame = window.requestAnimationFrame(() => {
      const layoutHeight = root.clientHeight
      const topInset = Math.max(0, viewport.offsetTop)
      const bottomInset = Math.max(0, layoutHeight - viewport.height - viewport.offsetTop)

      root.style.setProperty('--visual-viewport-top', `${topInset}px`)
      root.style.setProperty('--visual-viewport-bottom', `${bottomInset}px`)
    })
  }

  viewport.addEventListener('resize', updateInsets, { passive: true })
  viewport.addEventListener('scroll', updateInsets, { passive: true })
  window.addEventListener('orientationchange', updateInsets, { passive: true })
  updateInsets()
}

initVisualViewportInsets()

const initPainPointsCarousel = () => {
  const carousel = document.querySelector('.quote-grid')
  const tabletViewport = window.matchMedia('(max-width: 1080px)')
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)')

  if (!carousel) return

  let autoScrollTimer
  let normalizationTimer
  let animationFrame
  let isActive = false

  const originalCards = [...carousel.querySelectorAll('.quote-card')]
  const createClone = (card, position) => {
    const clone = card.cloneNode(true)
    clone.classList.add('quote-card-clone')
    clone.dataset.clonePosition = position
    clone.setAttribute('aria-hidden', 'true')
    return clone
  }

  originalCards.forEach((card) => {
    carousel.insertBefore(createClone(card, 'before'), originalCards[0])
    carousel.append(createClone(card, 'after'))
  })

  const getPosition = (card) => (
    card.getBoundingClientRect().left
    - carousel.getBoundingClientRect().left
    + carousel.scrollLeft
  )

  const getCenteredPosition = (card) => (
    getPosition(card) - (carousel.clientWidth - card.clientWidth) / 2
  )

  const jumpTo = (left) => {
    carousel.classList.add('quote-grid-jumping')
    carousel.scrollLeft = left
    carousel.getBoundingClientRect()
    window.requestAnimationFrame(() => carousel.classList.remove('quote-grid-jumping'))
  }

  const stopAnimation = () => {
    window.cancelAnimationFrame(animationFrame)
    carousel.classList.remove('quote-grid-animating')
  }

  const animateTo = (targetLeft, duration = 650) => {
    stopAnimation()

    const startLeft = carousel.scrollLeft
    const distance = targetLeft - startLeft
    const startTime = performance.now()

    if (Math.abs(distance) < 1) return

    carousel.classList.add('quote-grid-animating')

    const step = (currentTime) => {
      const progress = Math.min((currentTime - startTime) / duration, 1)
      const easedProgress = 1 - Math.pow(1 - progress, 3)
      carousel.scrollLeft = startLeft + distance * easedProgress

      if (progress < 1) {
        animationFrame = window.requestAnimationFrame(step)
      } else {
        carousel.scrollLeft = targetLeft
        carousel.classList.remove('quote-grid-animating')
      }
    }

    animationFrame = window.requestAnimationFrame(step)
  }

  const normalizePosition = () => {
    if (!isActive) return

    const firstOriginalPosition = getCenteredPosition(originalCards[0])
    const firstAfterClone = carousel.querySelector('[data-clone-position="after"]')
    const nextSetPosition = getCenteredPosition(firstAfterClone)
    const setWidth = nextSetPosition - firstOriginalPosition

    if (setWidth <= 0) return

    if (carousel.scrollLeft >= nextSetPosition - 2) {
      jumpTo(carousel.scrollLeft - setWidth)
    } else if (carousel.scrollLeft < firstOriginalPosition - 2) {
      jumpTo(carousel.scrollLeft + setWidth)
    }
  }

  const stopAutoScroll = () => {
    window.clearTimeout(autoScrollTimer)
  }

  const scheduleAutoScroll = (delay = 3500) => {
    stopAutoScroll()

    if (!isActive || document.hidden) return

    autoScrollTimer = window.setTimeout(() => {
      const cards = [...carousel.querySelectorAll('.quote-card')]
      const currentPosition = carousel.scrollLeft
      const cardPositions = cards.map(getCenteredPosition)
      const nextPosition = cardPositions.find((position) => position > currentPosition + 8)

      animateTo(nextPosition ?? cardPositions[0])

      scheduleAutoScroll()
    }, delay)
  }

  const pauseAfterInteraction = () => {
    stopAnimation()
    scheduleAutoScroll(4000)
  }

  const activateCarousel = () => {
    if (isActive) return
    isActive = true

    window.requestAnimationFrame(() => {
      jumpTo(getCenteredPosition(originalCards[0]))
      scheduleAutoScroll()
    })
  }

  const deactivateCarousel = () => {
    isActive = false
    stopAutoScroll()
    stopAnimation()
    window.clearTimeout(normalizationTimer)
    carousel.classList.remove('quote-grid-jumping')
    carousel.scrollLeft = 0
  }

  carousel.addEventListener('pointerdown', pauseAfterInteraction, { passive: true })
  carousel.addEventListener('touchstart', pauseAfterInteraction, { passive: true })
  carousel.addEventListener('wheel', pauseAfterInteraction, { passive: true })
  carousel.addEventListener('scroll', () => {
    window.clearTimeout(normalizationTimer)
    normalizationTimer = window.setTimeout(normalizePosition, 120)
  }, { passive: true })

  if (canHover.matches) {
    carousel.addEventListener('mouseenter', stopAutoScroll)
    carousel.addEventListener('mouseleave', () => scheduleAutoScroll(1500))
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAutoScroll()
    else scheduleAutoScroll(1500)
  })

  tabletViewport.addEventListener('change', (event) => {
    if (event.matches) activateCarousel()
    else deactivateCarousel()
  })
  if (tabletViewport.matches) activateCarousel()
}

initPainPointsCarousel()

const initFaqAccordion = () => {
  const faqItems = [...document.querySelectorAll('.faq-item')]

  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return

      faqItems.forEach((otherItem) => {
        if (otherItem !== item) otherItem.open = false
      })
    })
  })
}

initFaqAccordion()

const escapeHtml = (value) => value
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;')

const initContactForm = async () => {
  const form = document.querySelector('#contact-form')

  if (!form) return

  const status = form.querySelector('.form-status')
  const submitButton = form.querySelector('.contact-submit')
  const emailInput = form.querySelector('#contact-email')
  const phoneInput = form.querySelector('#contact-phone')
  const coordinateError = form.querySelector('#contact-coordinate-error')
  let recipientEmail = ''
  let contactName = 'la kinésithérapeute'

  const validateCoordinates = () => {
    const hasCoordinate = emailInput.value.trim() || phoneInput.value.trim()
    const message = hasCoordinate
      ? ''
      : 'Renseigne une adresse email, un numéro de téléphone, ou les deux.'

    emailInput.setCustomValidity(message)
    phoneInput.setCustomValidity(message)
    coordinateError.textContent = message
    return Boolean(hasCoordinate)
  }

  emailInput.addEventListener('input', validateCoordinates)
  phoneInput.addEventListener('input', validateCoordinates)

  try {
    const configResponse = await fetch(form.dataset.contactConfig, {
      headers: { Accept: 'application/json' },
    })

    if (!configResponse.ok) throw new Error('Contact configuration unavailable')

    const alexia = await configResponse.json()
    recipientEmail = alexia.email?.trim() || ''
    contactName = alexia.name?.trim() || contactName

    if (!recipientEmail) throw new Error('Recipient email is missing')

    document.querySelectorAll('[data-alexia-field]').forEach((element) => {
      const value = alexia[element.dataset.alexiaField]
      if (typeof value === 'string' && value.trim()) element.textContent = value.trim()
    })

    const schema = document.querySelector('#alexia-schema')
    if (schema) {
      schema.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: contactName,
        jobTitle: alexia.profession,
        url: window.location.origin,
        description: alexia.specialty,
        email: recipientEmail,
        telephone: alexia.phone || undefined,
        sameAs: alexia.instagram?.url ? [alexia.instagram.url] : [],
      })
    }

    form.action = `https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`
  } catch (error) {
    submitButton.disabled = true
    status.textContent = 'Le formulaire est momentanément indisponible. Les coordonnées de contact sont en cours de mise à jour.'
    return
  }

  const getMessageContent = () => {
    const data = new FormData(form)

    return [
      `Prénom : ${data.get('Prénom')?.toString().trim() || ''}`,
      `Nom : ${data.get('Nom')?.toString().trim() || ''}`,
      `Âge : ${data.get('Âge')?.toString().trim() || ''}`,
      `Adresse email : ${data.get('Adresse email')?.toString().trim() || 'Non renseignée'}`,
      `Numéro de téléphone : ${data.get('Numéro de téléphone')?.toString().trim() || 'Non renseigné'}`,
      '',
      'Pourquoi avez-vous besoin d’aide aujourd’hui ?',
      data.get('Besoin')?.toString().trim() || '',
    ].join('\n')
  }

  const buildMailto = (message) => {
    const subject = encodeURIComponent('Demande de contact Rehab Sport Smile')
    return `mailto:${recipientEmail}?subject=${subject}&body=${encodeURIComponent(message)}`
  }

  const showFallback = () => {
    const message = getMessageContent()

    form.innerHTML = `
      <div class="contact-fallback">
        <h3>Votre demande est prête à être envoyée</h3>
        <p>
          L’envoi direct n’a pas abouti pour le moment. Vous pouvez contacter ${escapeHtml(contactName)} par email
          avec le lien ci-dessous. Votre message reste affiché pour que vous puissiez le copier.
        </p>
        <a class="button button-primary" href="${buildMailto(message)}">Envoyer par email</a>
        <a href="mailto:${encodeURIComponent(recipientEmail)}">${escapeHtml(recipientEmail)}</a>
        <div class="contact-fallback-message">${escapeHtml(message)}</div>
      </div>
    `
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    validateCoordinates()

    if (!form.checkValidity()) {
      form.reportValidity()
      return
    }

    submitButton.disabled = true
    status.textContent = 'Envoi en cours…'

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      })

      if (!response.ok) throw new Error('Contact form submission failed')

      form.reset()
      validateCoordinates()
      coordinateError.textContent = ''
      emailInput.setCustomValidity('')
      phoneInput.setCustomValidity('')
      status.textContent = `Merci, votre message a bien été envoyé. ${contactName} reviendra vers vous prochainement.`
    } catch (error) {
      showFallback()
    } finally {
      if (form.querySelector('.contact-submit')) submitButton.disabled = false
    }
  })
}

initContactForm()
