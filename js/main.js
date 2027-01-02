/* ==========================================================================
   MUSELY STUDIO V3 — MAIN INTERACTIONS & PRINT CONFIGURATOR
   Requires /js/data.js to be loaded first.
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
    return `https://wa.me/${getWhatsAppNumber()}?text=${encodeURIComponent(message)}`
  }

  function hydrateStaticWhatsAppLinks() {
    document.querySelectorAll('[data-whatsapp-message]').forEach((el) => {
      const msg = el.getAttribute('data-whatsapp-message') || ''
      el.setAttribute('href', buildWhatsAppUrl(msg))
    })
  }

  /* ------------------------------------------------------------------------
     2. MOBILE MENU & V3 HERO / PORTFOLIO / SWATCH INTERACTIONS
     ------------------------------------------------------------------------ */
  function initV3Interactions() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn')
    const mobileMenu = document.getElementById('mobileMenu')
    if (mobileMenuBtn && mobileMenu) {
      mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden')
      })
    }

    const finishData = {
      screen: {
        spec: 'SPEC: 4-COL SCREEN PRINT',
        tag: 'Plastisol Ink',
        tagClass: 'bg-cyan text-ink',
        weight: '320 GSM',
        title: 'Screen Print',
        desc: 'Ultra-vibrant opaque inks cured at 160°C for razor-sharp edges, heavy-wear durability, and bold CMYK colour pops.',
        cardClass: 'bg-ink text-paper border-ink/15',
      },
      embroidery: {
        spec: 'SPEC: 3D PUFF STITCH',
        tag: 'Madeira Thread',
        tagClass: 'bg-magenta text-white',
        weight: '12,000 STITCHES',
        title: 'Embroidery',
        desc: 'Raised tactile threadwork stitched with precision tension for heritage club crests, workwear logos, and heavyweight hoodies.',
        cardClass: 'bg-[#1f2937] text-paper pattern-embroidery border-ink/20',
      },
      engraving: {
        spec: 'SPEC: CO2 & FIBER LASER',
        tag: '0.05mm Precision',
        tagClass: 'bg-yellow text-ink',
        weight: 'WOOD & METAL',
        title: 'Laser Engraving',
        desc: 'Clean, permanent surface etching on walnut timber, powder-coated tumblers, slate coasters, and brushed brass signage.',
        cardClass: 'pattern-wood text-paper border-ink/30',
      },
      foil: {
        spec: 'SPEC: HOT FOIL STAMP',
        tag: 'Metallic Sheen',
        tagClass: 'bg-paper text-ink',
        weight: '450 GSM STOCK',
        title: 'Foil Stamp',
        desc: 'Heat-pressed metallic gold, silver, or holographic foil that catches the light across luxury business cards and rigid boxes.',
        cardClass: 'pattern-foil text-paper border-ink/20',
      },
    }

    const finishButtons = document.querySelectorAll('.finish-btn')
    const previewCard = document.getElementById('finishPreviewCard')
    if (finishButtons.length && previewCard) {
      finishButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const data = finishData[btn.dataset.finish]
          if (!data) return

          finishButtons.forEach((b) => {
            b.classList.remove('bg-ink', 'text-paper', 'border-ink')
            b.classList.add('bg-paper', 'text-ink', 'border-ink/20')
          })
          btn.classList.remove('bg-paper', 'text-ink', 'border-ink/20')
          btn.classList.add('bg-ink', 'text-paper', 'border-ink')

          document.getElementById('finishSpecBadge').textContent = data.spec
          document.getElementById('finishWeight').textContent = data.weight
          document.getElementById('finishTitle').textContent = data.title
          document.getElementById('finishDesc').textContent = data.desc

          const tagEl = document.getElementById('finishTag')
          tagEl.textContent = data.tag
          tagEl.className = `font-mono text-[10px] px-2.5 py-1 rounded uppercase font-semibold tracking-wider ${data.tagClass}`
          previewCard.className = `finish-card relative h-64 sm:h-72 rounded-lg p-6 sm:p-8 flex flex-col justify-between overflow-hidden border ${data.cardClass}`
        })
      })
    }

    const filterButtons = document.querySelectorAll('.filter-btn')
    const portfolioItems = document.querySelectorAll('.portfolio-item')
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter
        filterButtons.forEach((b) => {
          b.classList.remove('bg-ink', 'text-paper', 'border-ink')
          b.classList.add('bg-white', 'text-ink', 'border-ink/20')
        })
        btn.classList.remove('bg-white', 'text-ink', 'border-ink/20')
        btn.classList.add('bg-ink', 'text-paper', 'border-ink')

        portfolioItems.forEach((item) => {
          item.classList.toggle(
            'hidden',
            !(filter === 'all' || item.dataset.category === filter),
          )
        })
      })
    })

    const swatchInfo = document.getElementById('swatchInfo')
    if (swatchInfo) {
      document.querySelectorAll('.swatch-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          swatchInfo.textContent = `SELECTED: ${tab.dataset.swatch}`
          swatchInfo.style.borderColor =
            tab.dataset.color === '#F9F8F6' ? '#141414' : tab.dataset.color
        })
      })
    }
  }

  /* ------------------------------------------------------------------------
     3. PRINT CONFIGURATOR (Static Starting Price Lock)
     ------------------------------------------------------------------------ */
  const SMALL_FORMAT_QTYS = [25, 50, 100, 250, 350, 500, 1000]
  const LARGE_FORMAT_QTYS = [1, 2, 3, 4, 5]

  function parseOptionString(raw) {
    const parts = String(raw).split('|')
    return { label: parts[0].trim() }
  }

  function getStartingInfo(product) {
    const currency = (typeof SITE !== 'undefined' && SITE.currency) || '£'
    let minQty = product.isLargeFormat ? 1 : 25
    let price = Number(product.unitBasePrice || 0) * minQty

    if (product.tierPrices && typeof product.tierPrices === 'object') {
      const keys = Object.keys(product.tierPrices)
        .map(Number)
        .filter((n) => !isNaN(n) && n > 0)
        .sort((a, b) => a - b)
      if (keys.length > 0) {
        minQty = keys[0]
        price = Number(product.tierPrices[minQty])
      }
    }

    return {
      priceText: currency + price.toFixed(2),
      noteText: 'From ' + minQty + (minQty === 1 ? ' item' : ' items'),
    }
  }

  function initConfigurator() {
    const errorBox = document.getElementById('data-error')
    const configuratorEl = document.getElementById('configurator')
    const mobileSelectWrap = document.getElementById(
      'configurator-mobile-select',
    )
    if (!configuratorEl) return

    if (
      typeof SITE === 'undefined' ||
      typeof CATEGORIES === 'undefined' ||
      typeof PRODUCTS === 'undefined' ||
      !Array.isArray(PRODUCTS) ||
      !PRODUCTS.length
    ) {
      if (errorBox) errorBox.hidden = false
      configuratorEl.hidden = true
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

    function getQuantityOptions(product) {
      const qtys = product.isLargeFormat ? LARGE_FORMAT_QTYS : SMALL_FORMAT_QTYS
      const opts = qtys.map((q) => ({
        label: String(q),
        value: q,
        isCustom: false,
      }))
      opts.push({ label: 'Custom Quantity', value: null, isCustom: true })
      return opts
    }

    function resetDefaultsForProduct(product) {
      state.productId = product.id
      state.selectedOptionIndices = product.optionGroups.map(() => 0)
      state.selectedQtyIndex = product.isLargeFormat ? 0 : 2
      state.customQtyValue = ''
    }

    function renderProductNavigation() {
      const sidebarFrag = document.createDocumentFragment()
      const selectFrag = document.createDocumentFragment()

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

        const optgroup = document.createElement('optgroup')
        optgroup.label = cat.name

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
          labelSpan.textContent = prod.name

          btn.append(iconSpan, labelSpan)
          li.appendChild(btn)
          ul.appendChild(li)

          const opt = document.createElement('option')
          opt.value = prod.id
          opt.textContent = prod.name
          if (prod.id === state.productId) opt.selected = true
          optgroup.appendChild(opt)
        })

        groupDiv.appendChild(ul)
        sidebarFrag.appendChild(groupDiv)
        selectFrag.appendChild(optgroup)
      })

      sidebarEl.innerHTML = ''
      sidebarEl.appendChild(sidebarFrag)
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
        labelEl.textContent = group.label

        const chipsWrap = document.createElement('div')
        chipsWrap.className = 'option-group__chips'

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

      const qtyGroupEl = document.createElement('div')
      qtyGroupEl.className = 'option-group option-group--full'
      const qtyLabel = document.createElement('span')
      qtyLabel.className = 'option-group__label'
      qtyLabel.textContent = 'Quantity'

      const qtyChipsWrap = document.createElement('div')
      qtyChipsWrap.className = 'option-group__chips'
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

      const activeQtyOpt = qtyOptions[state.selectedQtyIndex]
      if (activeQtyOpt && activeQtyOpt.isCustom) {
        const customWrap = document.createElement('div')
        customWrap.className = 'custom-qty-field'
        customWrap.innerHTML = `<label class="custom-qty-field__label" for="custom-qty-input">Enter quantity:</label>`
        const input = document.createElement('input')
        input.type = 'number'
        input.id = 'custom-qty-input'
        input.className = 'custom-qty-field__input'
        input.min = '1'
        input.step = '1'
        input.placeholder = product.isLargeFormat ? 'e.g. 12' : 'e.g. 750'
        input.value = state.customQtyValue
        customWrap.appendChild(input)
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
      const qtyOptions = getQuantityOptions(product)
      const chosenQty = qtyOptions[state.selectedQtyIndex] || qtyOptions[0]
      const startingInfo = getStartingInfo(product)

      summaryImgEl.dataset.extAttempt = '0'
      summaryImgEl.src = product.image
      summaryImgEl.alt = `${product.name} print mockup preview`
      summaryProductNameEl.textContent = product.name

      // Always keep Starting Price fixed for this product
      summaryPriceEl.textContent = startingInfo.priceText
      summaryNoteEl.textContent = startingInfo.noteText

      const chosenLabels = []
      const specsFrag = document.createDocumentFragment()

      product.optionGroups.forEach((group, groupIdx) => {
        const chosenIdx = state.selectedOptionIndices[groupIdx] || 0
        const parsed = parseOptionString(
          group.options[chosenIdx] || group.options[0],
        )
        chosenLabels.push(parsed.label)

        const row = document.createElement('div')
        row.className = 'summary-card__spec-row'
        row.innerHTML = `<dt>${group.label}</dt><dd>${parsed.label}</dd>`
        specsFrag.appendChild(row)
      })

      const parsedCustomQty = parseInt(state.customQtyValue, 10)
      const hasValidCustomQty =
        chosenQty.isCustom &&
        Number.isInteger(parsedCustomQty) &&
        parsedCustomQty > 0
      const qtyText = chosenQty.isCustom
        ? hasValidCustomQty
          ? `${parsedCustomQty} (Custom)`
          : 'Custom quantity'
        : chosenQty.label

      const qtyRow = document.createElement('div')
      qtyRow.className = 'summary-card__spec-row'
      qtyRow.innerHTML = `<dt>Quantity</dt><dd>${qtyText}</dd>`
      specsFrag.appendChild(qtyRow)

      summarySpecsEl.innerHTML = ''
      summarySpecsEl.appendChild(specsFrag)

      summaryBtnText.textContent = 'Order on WhatsApp'
      const msg = `Hi Musely Studio, I'd like ${qtyText} ${product.name.toLowerCase()} (${chosenLabels.join(', ')}). Starting price shown: ${startingInfo.priceText}.`
      summaryWhatsappBtn.setAttribute('href', buildWhatsAppUrl(msg))
    }

    function selectProductById(productId) {
      const found = PRODUCTS.find((p) => p.id === productId)
      if (!found) return
      resetDefaultsForProduct(found)
      updateSidebarSelectionUI()
      renderOptions()
      renderSummary()
    }

    sidebarEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.sidebar-product-btn')
      if (btn) selectProductById(btn.dataset.productId)
    })

    mobileSelectEl.addEventListener('change', () => {
      selectProductById(mobileSelectEl.value)
    })

    optionGridEl.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip')
      if (!chip) return

      let focusCustom = false
      if (chip.dataset.qtyIndex !== undefined) {
        state.selectedQtyIndex = parseInt(chip.dataset.qtyIndex, 10)
        const qtyOptions = getQuantityOptions(getCurrentProduct())
        if (
          qtyOptions[state.selectedQtyIndex] &&
          qtyOptions[state.selectedQtyIndex].isCustom
        ) {
          focusCustom = true
        }
      } else if (
        chip.dataset.groupIndex !== undefined &&
        chip.dataset.optionIndex !== undefined
      ) {
        state.selectedOptionIndices[parseInt(chip.dataset.groupIndex, 10)] =
          parseInt(chip.dataset.optionIndex, 10)
      }

      renderOptions(focusCustom)
      renderSummary()
    })

    optionGridEl.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'custom-qty-input') {
        state.customQtyValue = e.target.value
        renderSummary()
      }
    })

    resetDefaultsForProduct(PRODUCTS[0])
    renderProductNavigation()
    renderOptions()
    renderSummary()
  }

  /* ------------------------------------------------------------------------
     4. FORMSPREE CONTACT FORM
     ------------------------------------------------------------------------ */
  function initContactForm() {
    const form = document.getElementById('contact-form')
    const status = document.getElementById('contact-status')
    const submitBtn = document.getElementById('contact-submit')
    if (!form || !status || !submitBtn) return

    form.addEventListener('submit', async (e) => {
      e.preventDefault()
      submitBtn.disabled = true
      submitBtn.textContent = 'Sending...'
      status.textContent = ''

      try {
        const response = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
        })

        if (response.ok) {
          form.reset()
          status.textContent =
            'Thanks! Your enquiry has been sent. We reply within 1 working day.'
        } else {
          const data = await response.json().catch(() => ({}))
          status.textContent =
            data.errors?.map((err) => err.message).join(', ') ||
            'Something went wrong. Please try again or message us on WhatsApp.'
        }
      } catch {
        status.textContent =
          'Network error. Please check your connection or message us on WhatsApp.'
      } finally {
        submitBtn.disabled = false
        submitBtn.textContent = 'Send enquiry'
      }
    })
  }

  document.addEventListener('DOMContentLoaded', () => {
    hydrateStaticWhatsAppLinks()
    initV3Interactions()
    initConfigurator()
    initContactForm()
  })
})()
async function loadPartials() {
  const headerMount = document.getElementById('site-header')
  const footerMount = document.getElementById('site-footer')

  const jobs = []
  if (headerMount) {
    jobs.push(
      fetch('/partials/header.html')
        .then((r) => r.text())
        .then((html) => {
          headerMount.innerHTML = html
          // Highlight current page link automatically
          const path = window.location.pathname
          headerMount.querySelectorAll('nav a[data-nav]').forEach((a) => {
            const key = a.dataset.nav
            if (path.includes(key + '.html')) {
              a.classList.add('text-cyan', 'font-semibold')
            }
          })
        })
        .catch(() => {}),
    )
  }

  if (footerMount) {
    jobs.push(
      fetch('/partials/footer.html')
        .then((r) => r.text())
        .then((html) => {
          footerMount.innerHTML = html
        })
        .catch(() => {}),
    )
  }

  await Promise.all(jobs)
}

document.addEventListener('DOMContentLoaded', async () => {
  await loadPartials()

  initV3Interactions()
  initConfigurator()
  initContactForm()
})
fetch('/partials/header.html?v=' + Date.now())
document.addEventListener('click', (e) => {
  const btn = e.target.closest('#mobileMenuBtn')
  const menu = document.getElementById('mobileMenu')
  if (!btn || !menu) return

  const isOpen = menu.classList.toggle('is-open')
  btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false')
  btn.textContent = isOpen ? '✕' : '☰'
})
