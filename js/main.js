/* ==========================================================================
   MUSELY STUDIO — INTERACTIVE BEHAVIOUR & PRINT CONFIGURATOR
   Loads after js/data.js. Pure vanilla JS, zero external dependencies.
   ========================================================================== */

;(function () {
  'use strict'

  /* ------------------------------------------------------------------------
     1. WHATSAPP LINK BUILDER
     ------------------------------------------------------------------------ */
  function getWhatsAppNumber() {
    if (typeof SITE !== 'undefined' && SITE.whatsappNumber) {
      return String(SITE.whatsappNumber).replace(/[^\d]/g, '')
    }
    return '447507135583'
  }

  function buildWhatsAppUrl(message) {
    const number = getWhatsAppNumber()
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
  }

  function hydrateStaticWhatsAppLinks() {
    const nodes = document.querySelectorAll('[data-whatsapp-message]')
    nodes.forEach((el) => {
      const msg = el.getAttribute('data-whatsapp-message') || ''
      el.setAttribute('href', buildWhatsAppUrl(msg))
    })
  }

  /* ------------------------------------------------------------------------
     2. MOBILE HAMBURGER MENU
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    const toggleBtn = document.getElementById('nav-toggle')
    const nav = document.getElementById('site-nav')
    if (!toggleBtn || !nav) return

    function closeMenu() {
      toggleBtn.setAttribute('aria-expanded', 'false')
      nav.classList.remove('is-open')
    }

    toggleBtn.addEventListener('click', () => {
      const isExpanded = toggleBtn.getAttribute('aria-expanded') === 'true'
      toggleBtn.setAttribute('aria-expanded', String(!isExpanded))
      nav.classList.toggle('is-open', !isExpanded)
    })

    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) {
        closeMenu()
      }
    })

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMenu()
        toggleBtn.focus()
      }
    })
  }

  /* ------------------------------------------------------------------------
     3. SCROLL SPY (INTERSECTION OBSERVER) FOR HEADER NAV LINKS
     ------------------------------------------------------------------------ */
  function initScrollSpy() {
    const navLinks = Array.from(document.querySelectorAll('.site-nav__link'))
    if (!navLinks.length || !('IntersectionObserver' in window)) return

    const sectionMap = new Map()
    navLinks.forEach((link) => {
      const hash = link.getAttribute('href')
      if (hash && hash.startsWith('#')) {
        const target = document.querySelector(hash)
        if (target) {
          sectionMap.set(target, link)
        }
      }
    })

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navLinks.forEach((lnk) => lnk.classList.remove('is-active'))
            const activeLink = sectionMap.get(entry.target)
            if (activeLink) {
              activeLink.classList.add('is-active')
            }
          }
        })
      },
      {
        rootMargin: '-35% 0px -50% 0px',
        threshold: 0,
      },
    )

    sectionMap.forEach((_, sectionEl) => observer.observe(sectionEl))
  }

  /* ------------------------------------------------------------------------
     4. OPTION PARSER & PRICING ENGINE
     ------------------------------------------------------------------------ */
  const SMALL_FORMAT_TIERS = [
    { qty: 25, factor: 1.0 },
    { qty: 50, factor: 0.8 },
    { qty: 100, factor: 0.62 },
    { qty: 250, factor: 0.48 },
    { qty: 350, factor: 0.43 },
    { qty: 500, factor: 0.38 },
    { qty: 1000, factor: 0.31 },
  ]

  const LARGE_FORMAT_TIERS = [
    { qty: 1, factor: 1.0 },
    { qty: 2, factor: 0.87 },
    { qty: 3, factor: 0.82 },
    { qty: 4, factor: 0.78 },
    { qty: 5, factor: 0.75 },
  ]

  function parseOptionString(raw) {
    const parts = String(raw).split('|')
    const label = parts[0].trim()
    const multiplier = parts[1] ? parseFloat(parts[1]) : 1
    return {
      label,
      multiplier: Number.isFinite(multiplier) ? multiplier : 1,
    }
  }

  function getQuantityOptions(product) {
    const tiers = product.isLargeFormat
      ? LARGE_FORMAT_TIERS
      : SMALL_FORMAT_TIERS
    const options = tiers.map((t) => ({
      label: String(t.qty),
      value: t.qty,
      factor: t.factor,
      isCustom: false,
    }))
    options.push({
      label: 'Custom Quantity',
      value: null,
      factor: null,
      isCustom: true,
    })
    return options
  }

  function calculateTotalPrice(product, quantity, combinedMultiplier) {
    // 1. If product defines exact supplier 1-working-day tierPrices (e.g. { 1: 50.57, 2: 87.68 })
    if (product.tierPrices && typeof product.tierPrices === 'object') {
      const knownQtys = Object.keys(product.tierPrices)
        .map(Number)
        .filter((n) => Number.isFinite(n) && n > 0)
        .sort((a, b) => a - b)

      if (knownQtys.length > 0) {
        let baseTotal = 0

        if (product.tierPrices[quantity] !== undefined) {
          baseTotal = product.tierPrices[quantity]
        } else if (knownQtys.length === 1) {
          baseTotal =
            (product.tierPrices[knownQtys[0]] / knownQtys[0]) * quantity
        } else if (quantity < knownQtys[0]) {
          baseTotal =
            (product.tierPrices[knownQtys[0]] / knownQtys[0]) * quantity
        } else if (quantity > knownQtys[knownQtys.length - 1]) {
          const qA = knownQtys[knownQtys.length - 2]
          const qB = knownQtys[knownQtys.length - 1]
          const pA = product.tierPrices[qA]
          const pB = product.tierPrices[qB]
          const marginalUnit = (pB - pA) / (qB - qA)
          baseTotal = pB + (quantity - qB) * marginalUnit
        } else {
          let lowerQ = knownQtys[0]
          let upperQ = knownQtys[knownQtys.length - 1]
          for (let i = 0; i < knownQtys.length - 1; i++) {
            if (quantity >= knownQtys[i] && quantity <= knownQtys[i + 1]) {
              lowerQ = knownQtys[i]
              upperQ = knownQtys[i + 1]
              break
            }
          }
          const pLow = product.tierPrices[lowerQ]
          const pHigh = product.tierPrices[upperQ]
          const ratio = (quantity - lowerQ) / (upperQ - lowerQ)
          baseTotal = pLow + ratio * (pHigh - pLow)
        }

        return baseTotal * combinedMultiplier
      }
    }

    // 2. Standard formula pricing across quantity discount tiers
    const tiers = product.isLargeFormat
      ? LARGE_FORMAT_TIERS
      : SMALL_FORMAT_TIERS
    let factor = tiers[0].factor

    if (quantity <= tiers[0].qty) {
      factor = tiers[0].factor
    } else if (quantity >= tiers[tiers.length - 1].qty) {
      factor = tiers[tiers.length - 1].factor
    } else {
      for (let i = 0; i < tiers.length - 1; i++) {
        if (quantity >= tiers[i].qty && quantity <= tiers[i + 1].qty) {
          const ratio =
            (quantity - tiers[i].qty) / (tiers[i + 1].qty - tiers[i].qty)
          factor =
            tiers[i].factor + ratio * (tiers[i + 1].factor - tiers[i].factor)
          break
        }
      }
    }

    const unitPrice = product.unitBasePrice * factor * combinedMultiplier
    return unitPrice * quantity
  }

  /* ------------------------------------------------------------------------
     5. PRINT CONFIGURATOR CONTROLLER
     ------------------------------------------------------------------------ */
  function initConfigurator() {
    const errorBox = document.getElementById('data-error')
    const configuratorEl = document.getElementById('configurator')
    const mobileSelectWrap = document.getElementById(
      'configurator-mobile-select',
    )

    if (
      typeof SITE === 'undefined' ||
      typeof CATEGORIES === 'undefined' ||
      typeof PRODUCTS === 'undefined' ||
      !Array.isArray(PRODUCTS) ||
      !PRODUCTS.length
    ) {
      if (errorBox) errorBox.hidden = false
      if (configuratorEl) configuratorEl.hidden = true
      if (mobileSelectWrap) mobileSelectWrap.hidden = true
      return
    }

    const sidebarEl = document.getElementById('product-sidebar')
    const mobileSelectEl = document.getElementById('product-select')
    const productTitleEl = document.getElementById('product-title')
    const productDescEl = document.getElementById('product-desc')
    const optionGridEl = document.getElementById('option-grid')

    const summaryImgEl = document.getElementById('summary-img')
    const summaryProductNameEl = document.getElementById('summary-product-name')
    const summarySpecsEl = document.getElementById('summary-specs')
    const summaryPriceEl = document.getElementById('summary-price')
    const summaryNoteEl = document.getElementById('summary-note')
    const summaryWhatsappBtn = document.getElementById('summary-whatsapp-btn')
    const summaryBtnText = document.getElementById('summary-btn-text')

    // Automatic extension fallback (.png -> .jpg -> .webp) if an image uses a different format
    const FALLBACK_EXTENSIONS = ['.jpg', '.jpeg', '.webp']
    summaryImgEl.addEventListener('error', () => {
      const currentSrc = summaryImgEl.getAttribute('src') || ''
      const attempt = parseInt(summaryImgEl.dataset.extAttempt || '0', 10)
      if (
        attempt < FALLBACK_EXTENSIONS.length &&
        /\.[a-z0-9]+$/i.test(currentSrc)
      ) {
        summaryImgEl.dataset.extAttempt = String(attempt + 1)
        summaryImgEl.src = currentSrc.replace(
          /\.[a-z0-9]+$/i,
          FALLBACK_EXTENSIONS[attempt],
        )
      }
    })

    const state = {
      productId: PRODUCTS[0].id,
      selectedOptionIndices: [],
      selectedQtyIndex: 2,
      customQtyValue: '',
    }

    function getCurrentProduct() {
      return PRODUCTS.find((p) => p.id === state.productId) || PRODUCTS[0]
    }

    function resetDefaultsForProduct(product) {
      state.productId = product.id
      state.selectedOptionIndices = product.optionGroups.map(() => 0)
      state.selectedQtyIndex = product.isLargeFormat ? 0 : 2
      state.customQtyValue = ''
    }

    function renderProductNavigation() {
      const sidebarFrag = document.createDocumentFragment()
      CATEGORIES.forEach((cat) => {
        const catProducts = PRODUCTS.filter((p) => p.category === cat.id)
        if (!catProducts.length) return

        const groupDiv = document.createElement('div')
        groupDiv.className = 'sidebar-group'

        const heading = document.createElement('h3')
        heading.className = 'sidebar-group__title'
        heading.textContent = cat.name
        groupDiv.appendChild(heading)

        const ul = document.createElement('ul')
        ul.className = 'sidebar-group__list'

        catProducts.forEach((prod) => {
          const li = document.createElement('li')
          const btn = document.createElement('button')
          btn.type = 'button'
          btn.className =
            'sidebar-product-btn' +
            (prod.id === state.productId ? ' is-selected' : '')
          btn.dataset.productId = prod.id
          btn.setAttribute('aria-pressed', String(prod.id === state.productId))

          const iconSpan = document.createElement('span')
          iconSpan.className = 'material-symbols-outlined'
          iconSpan.setAttribute('aria-hidden', 'true')
          iconSpan.textContent = prod.icon

          const labelSpan = document.createElement('span')
          labelSpan.className = 'sidebar-product-btn__label'
          labelSpan.textContent = prod.name

          btn.append(iconSpan, labelSpan)
          li.appendChild(btn)
          ul.appendChild(li)
        })

        groupDiv.appendChild(ul)
        sidebarFrag.appendChild(groupDiv)
      })

      sidebarEl.innerHTML = ''
      sidebarEl.appendChild(sidebarFrag)

      const selectFrag = document.createDocumentFragment()
      CATEGORIES.forEach((cat) => {
        const catProducts = PRODUCTS.filter((p) => p.category === cat.id)
        if (!catProducts.length) return

        const optgroup = document.createElement('optgroup')
        optgroup.label = cat.name

        catProducts.forEach((prod) => {
          const opt = document.createElement('option')
          opt.value = prod.id
          opt.textContent = prod.name
          if (prod.id === state.productId) {
            opt.selected = true
          }
          optgroup.appendChild(opt)
        })

        selectFrag.appendChild(optgroup)
      })

      mobileSelectEl.innerHTML = ''
      mobileSelectEl.appendChild(selectFrag)
    }

    function updateSidebarSelectionUI() {
      sidebarEl.querySelectorAll('.sidebar-product-btn').forEach((btn) => {
        const isMatch = btn.dataset.productId === state.productId
        btn.classList.toggle('is-selected', isMatch)
        btn.setAttribute('aria-pressed', String(isMatch))
      })
      if (mobileSelectEl.value !== state.productId) {
        mobileSelectEl.value = state.productId
      }
    }

    function renderOptions(focusCustomInput = false) {
      const product = getCurrentProduct()
      productTitleEl.textContent = product.name
      productDescEl.textContent = product.description

      const frag = document.createDocumentFragment()

      product.optionGroups.forEach((group, groupIdx) => {
        const groupEl = document.createElement('div')
        groupEl.className = 'option-group'

        const labelEl = document.createElement('span')
        labelEl.className = 'option-group__label'
        labelEl.id = `opt-group-label-${groupIdx}`
        labelEl.textContent = group.label

        const chipsWrap = document.createElement('div')
        chipsWrap.className = 'option-group__chips'
        chipsWrap.setAttribute('role', 'group')
        chipsWrap.setAttribute('aria-labelledby', labelEl.id)

        group.options.forEach((rawOpt, optIdx) => {
          const parsed = parseOptionString(rawOpt)
          const isSelected = state.selectedOptionIndices[groupIdx] === optIdx

          const chip = document.createElement('button')
          chip.type = 'button'
          chip.className = 'chip' + (isSelected ? ' is-selected' : '')
          chip.dataset.groupIndex = String(groupIdx)
          chip.dataset.optionIndex = String(optIdx)
          chip.setAttribute('aria-pressed', String(isSelected))
          chip.textContent = parsed.label
          chipsWrap.appendChild(chip)
        })

        groupEl.append(labelEl, chipsWrap)
        frag.appendChild(groupEl)
      })

      // Quantity Group (always full-width last row)
      const qtyGroupEl = document.createElement('div')
      qtyGroupEl.className = 'option-group option-group--full'

      const qtyLabel = document.createElement('span')
      qtyLabel.className = 'option-group__label'
      qtyLabel.id = 'opt-group-label-quantity'
      qtyLabel.textContent = 'Quantity'

      const qtyChipsWrap = document.createElement('div')
      qtyChipsWrap.className = 'option-group__chips'
      qtyChipsWrap.setAttribute('role', 'group')
      qtyChipsWrap.setAttribute('aria-labelledby', qtyLabel.id)

      const qtyOptions = getQuantityOptions(product)
      qtyOptions.forEach((qOpt, qIdx) => {
        const isSelected = state.selectedQtyIndex === qIdx
        const chip = document.createElement('button')
        chip.type = 'button'
        chip.className = 'chip' + (isSelected ? ' is-selected' : '')
        chip.dataset.qtyIndex = String(qIdx)
        chip.setAttribute('aria-pressed', String(isSelected))
        chip.textContent = qOpt.label
        qtyChipsWrap.appendChild(chip)
      })

      qtyGroupEl.append(qtyLabel, qtyChipsWrap)

      // Show numeric text box when "Custom Quantity" is selected
      const activeQtyOpt = qtyOptions[state.selectedQtyIndex]
      if (activeQtyOpt && activeQtyOpt.isCustom) {
        const customWrap = document.createElement('div')
        customWrap.className = 'custom-qty-field'

        const customInputLabel = document.createElement('label')
        customInputLabel.className = 'custom-qty-field__label'
        customInputLabel.setAttribute('for', 'custom-qty-input')
        customInputLabel.textContent = 'Enter desired quantity'

        const customInput = document.createElement('input')
        customInput.type = 'number'
        customInput.id = 'custom-qty-input'
        customInput.className = 'custom-qty-field__input'
        customInput.min = '1'
        customInput.step = '1'
        customInput.inputMode = 'numeric'
        customInput.placeholder = product.isLargeFormat ? 'e.g. 12' : 'e.g. 750'
        customInput.value = state.customQtyValue

        customWrap.append(customInputLabel, customInput)
        qtyGroupEl.appendChild(customWrap)
      }

      frag.appendChild(qtyGroupEl)

      optionGridEl.innerHTML = ''
      optionGridEl.appendChild(frag)

      if (focusCustomInput) {
        const inputEl = document.getElementById('custom-qty-input')
        if (inputEl) inputEl.focus()
      }
    }

    function renderSummary() {
      const product = getCurrentProduct()
      const currency = SITE.currency || '£'
      const qtyOptions = getQuantityOptions(product)
      const chosenQty = qtyOptions[state.selectedQtyIndex] || qtyOptions[0]

      summaryImgEl.dataset.extAttempt = '0'
      summaryImgEl.src = product.image
      summaryImgEl.alt = `${product.name} print mockup preview`
      summaryProductNameEl.textContent = product.name

      let combinedMultiplier = 1
      const chosenLabels = []
      const specsFrag = document.createDocumentFragment()

      product.optionGroups.forEach((group, groupIdx) => {
        const chosenIdx = state.selectedOptionIndices[groupIdx] || 0
        const rawOpt = group.options[chosenIdx] || group.options[0]
        const parsed = parseOptionString(rawOpt)

        combinedMultiplier *= parsed.multiplier
        chosenLabels.push(parsed.label)

        const row = document.createElement('div')
        row.className = 'summary-card__spec-row'

        const dt = document.createElement('dt')
        dt.textContent = group.label

        const dd = document.createElement('dd')
        dd.textContent = parsed.label

        row.append(dt, dd)
        specsFrag.appendChild(row)
      })

      const parsedCustomQty = parseInt(state.customQtyValue, 10)
      const hasValidCustomQty =
        chosenQty.isCustom &&
        Number.isInteger(parsedCustomQty) &&
        parsedCustomQty > 0
      const effectiveQty = chosenQty.isCustom
        ? hasValidCustomQty
          ? parsedCustomQty
          : null
        : chosenQty.value

      const qtyRow = document.createElement('div')
      qtyRow.className = 'summary-card__spec-row'
      const qtyDt = document.createElement('dt')
      qtyDt.textContent = 'Quantity'
      const qtyDd = document.createElement('dd')
      qtyDd.textContent = effectiveQty
        ? `${effectiveQty} (Custom)`
        : 'Custom quantity'
      if (!chosenQty.isCustom) {
        qtyDd.textContent = chosenQty.label
      }
      qtyRow.append(qtyDt, qtyDd)
      specsFrag.appendChild(qtyRow)

      summarySpecsEl.innerHTML = ''
      summarySpecsEl.appendChild(specsFrag)

      const lowerProductName = product.name.toLowerCase()
      const optionsSummaryText = chosenLabels.join(', ')
      let whatsappMessage = ''

      if (effectiveQty === null) {
        summaryPriceEl.textContent = 'Custom quote'
        summaryNoteEl.textContent =
          'Enter your desired quantity above or request a tailored quote on WhatsApp'
        summaryBtnText.textContent = 'Get a quote on WhatsApp'
        whatsappMessage = `Hi, I'd like a custom quote for ${lowerProductName} (${optionsSummaryText}).`
      } else {
        const totalPrice = calculateTotalPrice(
          product,
          effectiveQty,
          combinedMultiplier,
        )
        const unitPrice = totalPrice / effectiveQty
        const formattedTotal = `${currency}${totalPrice.toFixed(2)}`
        const formattedUnit = `${currency}${unitPrice.toFixed(2)}`
        const itemWord = effectiveQty === 1 ? 'item' : 'items'

        summaryPriceEl.textContent = formattedTotal
        summaryNoteEl.textContent = `${effectiveQty} ${itemWord} · ${formattedUnit} per item`
        summaryBtnText.textContent = 'Order on WhatsApp'
        whatsappMessage = `Hi, I'd like ${effectiveQty} ${lowerProductName} (${optionsSummaryText}). Estimated price ${formattedTotal}.`
      }

      summaryWhatsappBtn.setAttribute('href', buildWhatsAppUrl(whatsappMessage))
    }

    function selectProductById(productId) {
      const found = PRODUCTS.find((p) => p.id === productId)
      if (!found) return
      resetDefaultsForProduct(found)
      updateSidebarSelectionUI()
      renderOptions()
      renderSummary()
    }

    sidebarEl.addEventListener('click', (event) => {
      const btn = event.target.closest('.sidebar-product-btn')
      if (!btn || !sidebarEl.contains(btn)) return
      selectProductById(btn.dataset.productId)
    })

    mobileSelectEl.addEventListener('change', () => {
      selectProductById(mobileSelectEl.value)
    })

    optionGridEl.addEventListener('click', (event) => {
      const chip = event.target.closest('.chip')
      if (!chip || !optionGridEl.contains(chip)) return

      let shouldFocusCustom = false

      if (chip.dataset.qtyIndex !== undefined) {
        state.selectedQtyIndex = parseInt(chip.dataset.qtyIndex, 10)
        const qtyOptions = getQuantityOptions(getCurrentProduct())
        if (
          qtyOptions[state.selectedQtyIndex] &&
          qtyOptions[state.selectedQtyIndex].isCustom
        ) {
          shouldFocusCustom = true
        }
      } else if (
        chip.dataset.groupIndex !== undefined &&
        chip.dataset.optionIndex !== undefined
      ) {
        const gIdx = parseInt(chip.dataset.groupIndex, 10)
        const oIdx = parseInt(chip.dataset.optionIndex, 10)
        state.selectedOptionIndices[gIdx] = oIdx
      }

      renderOptions(shouldFocusCustom)
      renderSummary()
    })

    optionGridEl.addEventListener('input', (event) => {
      if (event.target && event.target.id === 'custom-qty-input') {
        state.customQtyValue = event.target.value
        renderSummary()
      }
    })

    const footerEl = document.querySelector('.site-footer')
    if (footerEl) {
      footerEl.addEventListener('click', (event) => {
        const link = event.target.closest('[data-select-product]')
        if (!link) return
        const targetId = link.getAttribute('data-select-product')
        if (targetId) {
          selectProductById(targetId)
        }
      })
    }

    resetDefaultsForProduct(PRODUCTS[0])
    renderProductNavigation()
    renderOptions()
    renderSummary()
  }

  /* ------------------------------------------------------------------------
     6. OPTIONAL ASYNC SUBMISSION ENHANCEMENT FOR FORMSPREE BACKUP FORM
     ------------------------------------------------------------------------ */
  function initContactForm() {
    const form = document.getElementById('contact-form')
    const statusEl = document.getElementById('contact-form-status')
    if (!form || !statusEl) return

    form.addEventListener('submit', async (event) => {
      const action = form.getAttribute('action') || ''
      if (action.includes('YOUR_FORM_ID')) {
        event.preventDefault()
        statusEl.textContent =
          'Form endpoint placeholder detected. Replace YOUR_FORM_ID in index.html with your Formspree ID, or message us directly on WhatsApp.'
        return
      }

      event.preventDefault()
      statusEl.textContent = 'Sending your message...'

      try {
        const response = await fetch(action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
        })

        if (response.ok) {
          form.reset()
          statusEl.textContent =
            'Thank you — your message has been sent. We will reply within 1 working day.'
        } else {
          statusEl.textContent =
            'Something went wrong sending your message. Please chat with us on WhatsApp instead.'
        }
      } catch (err) {
        statusEl.textContent =
          'Network error. Please message us directly on WhatsApp.'
      }
    })
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    hydrateStaticWhatsAppLinks()
    initMobileNav()
    initScrollSpy()
    initConfigurator()
    initContactForm()
  })
})()
