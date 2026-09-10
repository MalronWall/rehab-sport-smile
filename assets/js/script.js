initNavToggle()
const smoothScrollTo = initSmoothScroll()
initScrollTop(smoothScrollTo)
initCurrentYear()

const initAdaptiveHeroTitle = () => {
  const title = document.querySelector('.hero h1')

  if (!title) return

  const maxLines = 3
  const minimumSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) * 0.8
  let resizeFrame

  const getLineCount = () => {
    const lineHeight = Number.parseFloat(getComputedStyle(title).lineHeight)
    return Math.round(title.getBoundingClientRect().height / lineHeight)
  }

  const fitTitle = () => {
    title.style.removeProperty('font-size')

    const originalSize = Number.parseFloat(getComputedStyle(title).fontSize)

    if (getLineCount() <= maxLines) return

    title.style.fontSize = `${minimumSize}px`

    if (getLineCount() > maxLines) return

    let smallestFittingSize = minimumSize
    let largestOverflowingSize = originalSize

    while (largestOverflowingSize - smallestFittingSize > 0.1) {
      const candidateSize = (smallestFittingSize + largestOverflowingSize) / 2
      title.style.fontSize = `${candidateSize}px`

      if (getLineCount() <= maxLines) smallestFittingSize = candidateSize
      else largestOverflowingSize = candidateSize
    }

    title.style.fontSize = `${smallestFittingSize}px`
  }

  const queueFit = () => {
    window.cancelAnimationFrame(resizeFrame)
    resizeFrame = window.requestAnimationFrame(fitTitle)
  }

  window.addEventListener('resize', queueFit, { passive: true })
  document.fonts?.ready.then(queueFit)
  fitTitle()
}

initAdaptiveHeroTitle()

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

const initBookingCalendars = () => {
  const booking = document.querySelector('#booking-calendar')

  if (!booking) return

  const tabs = [...booking.querySelectorAll('[data-booking-tab]')]
  const panels = [...booking.querySelectorAll('[data-booking-panel]')]

  if (!tabs.length || !panels.length) return

  const calendars = {
    'appel-gratuit': {
      namespace: 'appel-gratuit',
      selector: '#my-cal-inline-appel-gratuit',
      calLink: 'rehabsportsmile/appel-gratuit',
    },
    bilan: {
      namespace: 'bilan',
      selector: '#my-cal-inline-bilan',
      calLink: 'rehabsportsmile/bilan',
    },
  }
  const initializedCalendars = new Set()

  const bootstrapCal = (context, scriptUrl, initCommand) => {
    const enqueue = (api, args) => api.q.push(args)
    const document = context.document

    context.Cal = context.Cal || function () {
      const cal = context.Cal
      const args = arguments

      if (!cal.loaded) {
        cal.ns = {}
        cal.q = cal.q || []

        const script = document.createElement('script')
        script.src = scriptUrl
        script.async = true
        document.head.appendChild(script)
        cal.loaded = true
      }

      if (args[0] === initCommand) {
        const api = function () {
          enqueue(api, arguments)
        }
        const namespace = args[1]

        api.q = api.q || []

        if (typeof namespace === 'string') {
          cal.ns[namespace] = cal.ns[namespace] || api
          enqueue(cal.ns[namespace], args)
          enqueue(cal, ['initNamespace', namespace])
        } else {
          enqueue(cal, args)
        }

        return
      }

      enqueue(cal, args)
    }
  }

  bootstrapCal(window, 'https://app.cal.com/embed/embed.js', 'init')

  const Cal = window.Cal
  Cal.config = Cal.config || {}
  Cal.config.forwardQueryParams = true

  const mountCalendar = (key) => {
    const config = calendars[key]

    if (!config || initializedCalendars.has(key) || !document.querySelector(config.selector)) return

    Cal('init', config.namespace, { origin: 'https://app.cal.com' })
    const calendarApi = Cal.ns[config.namespace]

    if (typeof calendarApi !== 'function') return

    initializedCalendars.add(key)

    calendarApi('inline', {
      elementOrSelector: config.selector,
      config: {
        layout: 'month_view',
        useSlotsViewOnSmallScreen: 'true',
        theme: 'light',
      },
      calLink: config.calLink,
    })

    calendarApi('ui', {
      theme: 'light',
      hideEventTypeDetails: false,
      layout: 'month_view',
    })
  }

  const activateCalendar = (key, { moveFocus = false } = {}) => {
    const activeTab = tabs.find((tab) => tab.dataset.bookingTab === key)
    const activePanel = panels.find((panel) => panel.dataset.bookingPanel === key)

    if (!activeTab || !activePanel) return

    tabs.forEach((tab) => {
      const isActive = tab === activeTab
      tab.setAttribute('aria-selected', String(isActive))
      tab.tabIndex = isActive ? 0 : -1
    })

    panels.forEach((panel) => {
      const isActive = panel === activePanel
      panel.setAttribute('aria-hidden', String(!isActive))
      panel.toggleAttribute('inert', !isActive)
    })

    if (moveFocus) activeTab.focus()
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateCalendar(tab.dataset.bookingTab))

    tab.addEventListener('keydown', (event) => {
      let nextIndex

      if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length
      else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length
      else if (event.key === 'Home') nextIndex = 0
      else if (event.key === 'End') nextIndex = tabs.length - 1
      else return

      event.preventDefault()
      activateCalendar(tabs[nextIndex].dataset.bookingTab, { moveFocus: true })
    })
  })

  const selectedTab = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') || tabs[0]
  activateCalendar(selectedTab.dataset.bookingTab)

  const mountAllCalendars = () => {
    window.requestAnimationFrame(() => {
      Object.keys(calendars).forEach(mountCalendar)
    })
  }

  if (document.readyState === 'complete') mountAllCalendars()
  else window.addEventListener('load', mountAllCalendars, { once: true })
}

initBookingCalendars()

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
      'De quoi aurais-tu besoin aujourd’hui ?',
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
        <h3>Ta demande est prête à être envoyée</h3>
        <p>
          L’envoi direct n’a pas abouti pour le moment. Tu peux contacter ${escapeHtml(contactName)} par email
          avec le lien ci-dessous. Ton message reste affiché pour que tu puisses le copier.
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
      status.textContent = `Merci, ton message a bien été envoyé. ${contactName} te répondra prochainement.`
    } catch (error) {
      showFallback()
    } finally {
      if (form.querySelector('.contact-submit')) submitButton.disabled = false
    }
  })
}

initContactForm()
