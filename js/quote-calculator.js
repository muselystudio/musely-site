/**
 * Musely Studio — Internal A4 Quote Generator & Profit Calculator
 * Wired to window.MuselyPricing (data/catalog.json + all 40 data/products/*.json files)
 * Supports instant-priced catalog tiers, custom-quote items (Hoodies, Tote Bags, Polos,
 * PVC Banners, Menus, Booklets), bespoke line items, delivery charges, internal profit
 * tracking, logo override, and A4 PDF export.
 */
(function () {
  'use strict';

  const CUSTOM_ITEM_SLUG = '__custom__';

  const state = {
    catalog: null,
    productsMap: new Map(),
    items: [],
    showProfit: true,
    nextItemId: 1
  };

  function el(id) {
    return document.getElementById(id);
  }

  function formatGBP(val) {
    const num = Number(val);
    if (Number.isNaN(num)) return '£0.00';
    return '£' + num.toFixed(2);
  }

  function formatDisplayDate(isoStr) {
    if (!isoStr) return '—';
    const parts = isoStr.split('-');
    if (parts.length !== 3) return isoStr;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const y = parts[0];
    const m = months[parseInt(parts[1], 10) - 1] || parts[1];
    const d = parts[2];
    return d + ' ' + m + ' ' + y;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function generateQuoteRef() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const seq = String(Math.floor(Math.random() * 89) + 10);
    return 'MS-' + y + m + d + '-' + seq;
  }

  function setDefaultDates() {
    const today = new Date();
    const valid = new Date(today);
    valid.setDate(today.getDate() + 14);

    const todayIso = today.toISOString().slice(0, 10);
    const validIso = valid.toISOString().slice(0, 10);

    if (el('quoteRef') && !el('quoteRef').value) {
      el('quoteRef').value = generateQuoteRef();
    }
    if (el('quoteDate') && !el('quoteDate').value) {
      el('quoteDate').value = todayIso;
    }
    if (el('validUntil') && !el('validUntil').value) {
      el('validUntil').value = validIso;
    }
  }

  function createItemState(defaults) {
    const d = defaults || {};
    return {
      id: state.nextItemId++,
      slug: d.slug || 'business-cards',
      optionId: d.optionId || '',
      title: d.title || 'Business Cards',
      spec: d.spec || '85×55mm, 450gsm Silk, Matt Laminated, Single Sided',
      qty: d.qty !== undefined ? d.qty : 100,
      isCustomQty: Boolean(d.isCustomQty),
      clientPrice: d.clientPrice !== undefined ? Number(d.clientPrice) : 26.99,
      tradeCost: d.tradeCost !== undefined ? Number(d.tradeCost) : 16.50,
      isCustomQuote: Boolean(d.isCustomQuote)
    };
  }

  async function applyCatalogSelection(item, slug, preferredOptionId, preferredQty) {
    item.slug = slug;

    if (slug === CUSTOM_ITEM_SLUG) {
      item.isCustomQuote = true;
      item.optionId = '';
      if (!item.title || item.title === 'Business Cards') {
        item.title = 'Bespoke Print / Apparel Item';
      }
      if (!item.spec) {
        item.spec = 'Custom specification & finishing';
      }
      return;
    }

    const entry = state.productsMap.get(slug);
    if (!entry) return;

    item.title = entry.name;
    item.isCustomQuote = entry.status === 'custom-quote' || Boolean(entry.quoteOnly);

    try {
      const fullProduct = await window.MuselyPricing.loadProduct(slug, '.');
      if (item.isCustomQuote || !Array.isArray(fullProduct.options) || fullProduct.options.length === 0) {
        item.optionId = '';
        item.spec = entry.baseSpec || 'Custom specification — priced to brief';
        item.qty = preferredQty || entry.baseQty || 1;
        item.isCustomQty = true;
        item.clientPrice = 0;
        item.tradeCost = 0;
        return;
      }

      const opt =
        fullProduct.options.find(function (o) {
          return o.id === preferredOptionId;
        }) || fullProduct.options[0];

      item.optionId = opt.id;
      item.spec = opt.name;

      const quantities = Array.isArray(opt.quantities) ? opt.quantities : [];
      const chosenQty =
        preferredQty && quantities.indexOf(Number(preferredQty)) !== -1
          ? Number(preferredQty)
          : quantities[0] || entry.baseQty || 1;

      item.qty = chosenQty;
      item.isCustomQty = false;

      const retail = window.MuselyPricing.getPrice(fullProduct, opt.id, chosenQty);
      const cost = window.MuselyPricing.getTradeCost(fullProduct, opt.id, chosenQty);

      item.clientPrice = retail !== null ? retail : 0;
      item.tradeCost = cost !== null ? cost : Number((item.clientPrice * 0.625).toFixed(2));
    } catch (err) {
      console.error('Error loading product for quote item:', slug, err);
    }
  }

  function buildProductSelectOptionsHtml(selectedSlug) {
    if (!state.catalog || !Array.isArray(state.catalog.products)) {
      return '<option value="' + CUSTOM_ITEM_SLUG + '">Custom / Bespoke Line Item</option>';
    }

    const groups = new Map();
    for (const p of state.catalog.products) {
      const cat = p.category || 'Other Products';
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat).push(p);
    }

    let html = '';
    groups.forEach(function (products, categoryName) {
      html += '<optgroup label="' + escapeHtml(categoryName) + '">';
      for (const p of products) {
        const badge = p.status === 'custom-quote' ? ' [Custom Quote]' : ' (from ' + formatGBP(p.fromPrice) + ')';
        const selected = p.slug === selectedSlug ? ' selected' : '';
        html +=
          '<option value="' +
          escapeHtml(p.slug) +
          '"' +
          selected +
          '>' +
          escapeHtml(p.name + badge) +
          '</option>';
      }
      html += '</optgroup>';
    });

    const customSelected = selectedSlug === CUSTOM_ITEM_SLUG ? ' selected' : '';
    html +=
      '<optgroup label="Bespoke">' +
      '<option value="' +
      CUSTOM_ITEM_SLUG +
      '"' +
      customSelected +
      '>+ Custom / Bespoke Line Item</option>' +
      '</optgroup>';

    return html;
  }

  async function renderLineItems() {
    const container = el('lineItemsContainer');
    if (!container) return;

    container.innerHTML = '';

    for (let idx = 0; idx < state.items.length; idx++) {
      const item = state.items[idx];
      let fullProduct = null;
      if (item.slug !== CUSTOM_ITEM_SLUG) {
        try {
          fullProduct = await window.MuselyPricing.loadProduct(item.slug, '.');
        } catch (e) {
          fullProduct = null;
        }
      }

      const hasOptions =
        fullProduct && !item.isCustomQuote && Array.isArray(fullProduct.options) && fullProduct.options.length > 0;
      const activeOpt = hasOptions
        ? fullProduct.options.find(function (o) {
            return o.id === item.optionId;
          }) || fullProduct.options[0]
        : null;
      const presetQuantities = activeOpt && Array.isArray(activeOpt.quantities) ? activeOpt.quantities : [];

      const card = document.createElement('div');
      card.className = 'ms-line-item';
      card.dataset.itemId = String(item.id);

      let optionSelectHtml = '';
      if (hasOptions) {
        const optsHtml = fullProduct.options
          .map(function (o) {
            const sel = o.id === activeOpt.id ? ' selected' : '';
            return '<option value="' + escapeHtml(o.id) + '"' + sel + '>' + escapeHtml(o.name) + '</option>';
          })
          .join('');
        optionSelectHtml =
          '<div class="ms-field">' +
          '<label>Stock / Print Finish Option</label>' +
          '<select class="js-item-option">' +
          optsHtml +
          '</select>' +
          '</div>';
      }

      let qtyControlHtml = '';
      if (presetQuantities.length > 0) {
        const qOpts = presetQuantities
          .map(function (q) {
            const sel = !item.isCustomQty && Number(item.qty) === Number(q) ? ' selected' : '';
            return '<option value="' + q + '"' + sel + '>' + q.toLocaleString('en-GB') + ' units</option>';
          })
          .join('');
        const customSel = item.isCustomQty ? ' selected' : '';
        qtyControlHtml =
          '<div class="ms-field">' +
          '<label>Quantity Tier</label>' +
          '<div style="display:flex;gap:8px;">' +
          '<select class="js-item-qty-preset" style="flex:1;">' +
          qOpts +
          '<option value="custom"' +
          customSel +
          '>Custom Qty…</option>' +
          '</select>' +
          '<input type="number" class="js-item-qty" min="1" step="1" value="' +
          escapeHtml(item.qty) +
          '" style="width:95px;" title="Exact quantity" />' +
          '</div>' +
          '</div>';
      } else {
        qtyControlHtml =
          '<div class="ms-field">' +
          '<label>Quantity</label>' +
          '<input type="number" class="js-item-qty" min="1" step="1" value="' +
          escapeHtml(item.qty) +
          '" />' +
          '</div>';
      }

      const profit = Number(item.clientPrice || 0) - Number(item.tradeCost || 0);
      const margin = Number(item.clientPrice || 0) > 0 ? (profit / Number(item.clientPrice)) * 100 : 0;
      const customBadge = item.isCustomQuote
        ? '<span style="display:inline-block;margin-left:8px;padding:2px 7px;font-size:11px;font-weight:700;border-radius:4px;background:#fef3c7;color:#92400e;">CUSTOM QUOTE</span>'
        : '';

      card.innerHTML =
        '<div class="ms-line-item-head" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
        '<div><strong>Item #' +
        (idx + 1) +
        '</strong>' +
        customBadge +
        '</div>' +
        '<div style="display:flex;gap:6px;">' +
        '<button type="button" class="ms-btn ms-btn-small ms-btn-secondary js-item-dup" title="Duplicate item">Duplicate</button>' +
        (state.items.length > 1
          ? '<button type="button" class="ms-btn ms-btn-small ms-btn-secondary js-item-remove" style="color:#b91c1c;" title="Remove item">Remove</button>'
          : '') +
        '</div>' +
        '</div>' +
        '<div class="ms-grid-2">' +
        '<div class="ms-field">' +
        '<label>Select Catalogue Product</label>' +
        '<select class="js-item-product">' +
        buildProductSelectOptionsHtml(item.slug) +
        '</select>' +
        '</div>' +
        optionSelectHtml +
        '<div class="ms-field">' +
        '<label>Quote Line Title</label>' +
        '<input type="text" class="js-item-title" value="' +
        escapeHtml(item.title) +
        '" />' +
        '</div>' +
        '<div class="ms-field">' +
        '<label>Specification / Artwork Notes</label>' +
        '<input type="text" class="js-item-spec" value="' +
        escapeHtml(item.spec) +
        '" placeholder="e.g. Heavyweight 320gsm Hoodie, Left Chest Embroidery" />' +
        '</div>' +
        qtyControlHtml +
        '<div class="ms-field">' +
        '<label>Client Price (£ GBP)</label>' +
        '<input type="number" class="js-item-price" min="0" step="0.01" value="' +
        Number(item.clientPrice || 0).toFixed(2) +
        '" />' +
        '</div>' +
        '</div>' +
        '<div class="ms-item-internal-strip"' +
        (state.showProfit ? '' : ' hidden') +
        '>' +
        '<label>Your Trade / Production Cost (£): ' +
        '<input type="number" class="js-item-cost" min="0" step="0.01" value="' +
        Number(item.tradeCost || 0).toFixed(2) +
        '" />' +
        '</label>' +
        '<span class="js-item-profit-badge">Item Profit: <strong>' +
        formatGBP(profit) +
        '</strong> (' +
        margin.toFixed(1) +
        '%)</span>' +
        '</div>';

      bindItemEvents(card, item, fullProduct);
      container.appendChild(card);
    }

    recalculateAndRenderPreview();
  }

  function bindItemEvents(card, item, fullProduct) {
    const productSel = card.querySelector('.js-item-product');
    const optionSel = card.querySelector('.js-item-option');
    const titleInput = card.querySelector('.js-item-title');
    const specInput = card.querySelector('.js-item-spec');
    const qtyPresetSel = card.querySelector('.js-item-qty-preset');
    const qtyInput = card.querySelector('.js-item-qty');
    const priceInput = card.querySelector('.js-item-price');
    const costInput = card.querySelector('.js-item-cost');
    const dupBtn = card.querySelector('.js-item-dup');
    const removeBtn = card.querySelector('.js-item-remove');

    if (productSel) {
      productSel.addEventListener('change', async function () {
        await applyCatalogSelection(item, productSel.value);
        await renderLineItems();
      });
    }

    if (optionSel) {
      optionSel.addEventListener('change', async function () {
        await applyCatalogSelection(item, item.slug, optionSel.value, item.qty);
        await renderLineItems();
      });
    }

    if (titleInput) {
      titleInput.addEventListener('input', function () {
        item.title = titleInput.value;
        recalculateAndRenderPreview();
      });
    }

    if (specInput) {
      specInput.addEventListener('input', function () {
        item.spec = specInput.value;
        recalculateAndRenderPreview();
      });
    }

    if (qtyPresetSel) {
      qtyPresetSel.addEventListener('change', function () {
        if (qtyPresetSel.value === 'custom') {
          item.isCustomQty = true;
          if (qtyInput) qtyInput.focus();
          recalculateAndRenderPreview();
          return;
        }
        const newQty = parseInt(qtyPresetSel.value, 10) || 1;
        item.qty = newQty;
        item.isCustomQty = false;
        if (qtyInput) qtyInput.value = String(newQty);

        if (fullProduct) {
          const p = window.MuselyPricing.getPrice(fullProduct, item.optionId, newQty);
          const c = window.MuselyPricing.getTradeCost(fullProduct, item.optionId, newQty);
          if (p !== null) {
            item.clientPrice = p;
            if (priceInput) priceInput.value = p.toFixed(2);
          }
          if (c !== null) {
            item.tradeCost = c;
            if (costInput) costInput.value = c.toFixed(2);
          }
        }
        updateCardProfitBadge(card, item);
        recalculateAndRenderPreview();
      });
    }

    if (qtyInput) {
      qtyInput.addEventListener('input', function () {
        const newQty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
        item.qty = newQty;
        if (fullProduct && !item.isCustomQuote) {
          const p = window.MuselyPricing.getPrice(fullProduct, item.optionId, newQty);
          const c = window.MuselyPricing.getTradeCost(fullProduct, item.optionId, newQty);
          if (p !== null) {
            item.isCustomQty = false;
            if (qtyPresetSel) qtyPresetSel.value = String(newQty);
            item.clientPrice = p;
            if (priceInput) priceInput.value = p.toFixed(2);
            if (c !== null) {
              item.tradeCost = c;
              if (costInput) costInput.value = c.toFixed(2);
            }
          } else {
            item.isCustomQty = true;
            if (qtyPresetSel) qtyPresetSel.value = 'custom';
          }
        }
        updateCardProfitBadge(card, item);
        recalculateAndRenderPreview();
      });
    }

    if (priceInput) {
      priceInput.addEventListener('input', function () {
        item.clientPrice = Math.max(0, parseFloat(priceInput.value) || 0);
        updateCardProfitBadge(card, item);
        recalculateAndRenderPreview();
      });
    }

    if (costInput) {
      costInput.addEventListener('input', function () {
        item.tradeCost = Math.max(0, parseFloat(costInput.value) || 0);
        updateCardProfitBadge(card, item);
        recalculateAndRenderPreview();
      });
    }

    if (dupBtn) {
      dupBtn.addEventListener('click', async function () {
        const copy = createItemState({
          slug: item.slug,
          optionId: item.optionId,
          title: item.title,
          spec: item.spec,
          qty: item.qty,
          isCustomQty: item.isCustomQty,
          clientPrice: item.clientPrice,
          tradeCost: item.tradeCost,
          isCustomQuote: item.isCustomQuote
        });
        state.items.push(copy);
        await renderLineItems();
      });
    }

    if (removeBtn) {
      removeBtn.addEventListener('click', async function () {
        if (state.items.length <= 1) return;
        state.items = state.items.filter(function (x) {
          return x.id !== item.id;
        });
        await renderLineItems();
      });
    }
  }

  function updateCardProfitBadge(card, item) {
    const badge = card.querySelector('.js-item-profit-badge');
    if (!badge) return;
    const profit = Number(item.clientPrice || 0) - Number(item.tradeCost || 0);
    const margin = Number(item.clientPrice || 0) > 0 ? (profit / Number(item.clientPrice)) * 100 : 0;
    badge.innerHTML =
      'Item Profit: <strong>' + formatGBP(profit) + '</strong> (' + margin.toFixed(1) + '%)';
  }

  function recalculateAndRenderPreview() {
    // 1. Client & Meta fields
    const company = (el('clientCompany') && el('clientCompany').value.trim()) || 'Valued Client';
    const contact = el('clientContact') ? el('clientContact').value.trim() : '';
    const email = el('clientEmail') ? el('clientEmail').value.trim() : '';
    const phone = el('clientPhone') ? el('clientPhone').value.trim() : '';

    if (el('docClientCompany')) el('docClientCompany').textContent = company;

    if (el('docClientContactRow') && el('docClientContact')) {
      el('docClientContactRow').hidden = !contact;
      el('docClientContact').textContent = contact;
    }
    if (el('docClientEmailRow') && el('docClientEmail')) {
      el('docClientEmailRow').hidden = !email;
      el('docClientEmail').textContent = email;
    }
    if (el('docClientPhoneRow') && el('docClientPhone')) {
      el('docClientPhoneRow').hidden = !phone;
      el('docClientPhone').textContent = phone;
    }

    if (el('docQuoteRef') && el('quoteRef')) {
      el('docQuoteRef').textContent = el('quoteRef').value.trim() || 'MS-QUOTE';
    }
    if (el('docQuoteDate') && el('quoteDate')) {
      el('docQuoteDate').textContent = formatDisplayDate(el('quoteDate').value);
    }
    if (el('docValidUntil') && el('validUntil')) {
      el('docValidUntil').textContent = formatDisplayDate(el('validUntil').value);
    }

    // 2. Line items table on A4 sheet
    const tbody = el('docItemsBody');
    let itemsSubtotal = 0;
    let itemsCostTotal = 0;

    if (tbody) {
      tbody.innerHTML = '';
      for (const item of state.items) {
        const qty = Math.max(1, Number(item.qty) || 1);
        const lineTotal = Math.max(0, Number(item.clientPrice) || 0);
        const lineCost = Math.max(0, Number(item.tradeCost) || 0);
        const unitPrice = lineTotal / qty;

        itemsSubtotal += lineTotal;
        itemsCostTotal += lineCost;

        const tr = document.createElement('tr');
        tr.innerHTML =
          '<td class="col-item">' +
          '<div style="font-weight:700;color:#111827;">' +
          escapeHtml(item.title || 'Print Item') +
          '</div>' +
          (item.spec
            ? '<div style="font-size:12px;color:#4b5563;margin-top:2px;">' + escapeHtml(item.spec) + '</div>'
            : '') +
          '</td>' +
          '<td class="col-qty">' +
          qty.toLocaleString('en-GB') +
          '</td>' +
          '<td class="col-unit">' +
          formatGBP(unitPrice) +
          '</td>' +
          '<td class="col-total"><strong>' +
          formatGBP(lineTotal) +
          '</strong></td>';
        tbody.appendChild(tr);
      }
    }

    // 3. Delivery calculation
    const includeDelivery = Boolean(el('includeDeliveryToggle') && el('includeDeliveryToggle').checked);
    const deliveryLabel = (el('deliveryLabel') && el('deliveryLabel').value.trim()) || 'UK Courier Delivery';
    const deliveryCharge = includeDelivery ? Math.max(0, parseFloat(el('deliveryCharge').value) || 0) : 0;
    const deliveryCost = includeDelivery ? Math.max(0, parseFloat(el('deliveryCost').value) || 0) : 0;

    if (el('deliveryFieldsWrapper')) {
      el('deliveryFieldsWrapper').hidden = !includeDelivery;
    }
    if (el('deliveryProfitBadge')) {
      const delProfit = deliveryCharge - deliveryCost;
      el('deliveryProfitBadge').innerHTML = 'Delivery Profit: <strong>' + formatGBP(delProfit) + '</strong>';
    }

    if (el('docSubtotalRow') && el('docSubtotal')) {
      el('docSubtotalRow').hidden = !includeDelivery;
      el('docSubtotal').textContent = formatGBP(itemsSubtotal);
    }
    if (el('docDeliveryRow') && el('docDeliveryLabel') && el('docDeliveryAmount')) {
      el('docDeliveryRow').hidden = !includeDelivery;
      el('docDeliveryLabel').textContent = deliveryLabel;
      el('docDeliveryAmount').textContent = formatGBP(deliveryCharge);
    }

    const grandTotal = itemsSubtotal + deliveryCharge;
    const totalCost = itemsCostTotal + deliveryCost;
    const netProfit = grandTotal - totalCost;
    const marginPct = grandTotal > 0 ? (netProfit / grandTotal) * 100 : 0;

    if (el('docGrandTotal')) {
      el('docGrandTotal').textContent = formatGBP(grandTotal);
    }

    // 4. Internal Profit Summary
    if (el('profitTotalRevenue')) el('profitTotalRevenue').textContent = formatGBP(grandTotal);
    if (el('profitTotalCost')) el('profitTotalCost').textContent = formatGBP(totalCost);
    if (el('profitNetAmount')) el('profitNetAmount').textContent = formatGBP(netProfit);
    if (el('profitMarginPct')) el('profitMarginPct').textContent = marginPct.toFixed(1) + '%';

    // 5. Notes
    const notesText = el('quoteNotes') ? el('quoteNotes').value.trim() : '';
    if (el('docNotesWrapper') && el('docNotesText')) {
      el('docNotesWrapper').hidden = !notesText;
      el('docNotesText').textContent = notesText;
    }
  }

  function bindGlobalEvents() {
    const liveFields = [
      'clientCompany',
      'clientContact',
      'clientEmail',
      'clientPhone',
      'quoteRef',
      'quoteDate',
      'validUntil',
      'deliveryLabel',
      'deliveryCharge',
      'deliveryCost',
      'quoteNotes'
    ];

    for (const id of liveFields) {
      const node = el(id);
      if (node) {
        node.addEventListener('input', recalculateAndRenderPreview);
        node.addEventListener('change', recalculateAndRenderPreview);
      }
    }

    if (el('includeDeliveryToggle')) {
      el('includeDeliveryToggle').addEventListener('change', recalculateAndRenderPreview);
    }

    if (el('addItemBtn')) {
      el('addItemBtn').addEventListener('click', async function () {
        const nextItem = createItemState({ slug: 'business-cards' });
        await applyCatalogSelection(nextItem, 'business-cards');
        state.items.push(nextItem);
        await renderLineItems();
      });
    }

    if (el('toggleProfitBtn')) {
      el('toggleProfitBtn').addEventListener('click', function () {
        state.showProfit = !state.showProfit;
        el('toggleProfitBtn').textContent = state.showProfit ? 'Hide Profit' : 'Show Profit';
        if (el('internalProfitPanel')) {
          el('internalProfitPanel').hidden = !state.showProfit;
        }
        document.querySelectorAll('.ms-item-internal-strip').forEach(function (strip) {
          strip.hidden = !state.showProfit;
        });
      });
    }

    if (el('logoUploadInput')) {
      el('logoUploadInput').addEventListener('change', function (e) {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function (ev) {
          const container = el('a4LogoContainer');
          if (container) {
            container.innerHTML = '<img src="' + ev.target.result + '" alt="Musely Studio Logo" />';
          }
        };
        reader.readAsDataURL(file);
      });
    }

    if (el('resetQuoteBtn')) {
      el('resetQuoteBtn').addEventListener('click', async function () {
        ['clientCompany', 'clientContact', 'clientEmail', 'clientPhone'].forEach(function (id) {
          if (el(id)) el(id).value = '';
        });
        if (el('quoteRef')) el('quoteRef').value = generateQuoteRef();
        if (el('includeDeliveryToggle')) el('includeDeliveryToggle').checked = false;
        if (el('deliveryLabel')) el('deliveryLabel').value = '';
        if (el('deliveryCharge')) el('deliveryCharge').value = '0.00';
        if (el('deliveryCost')) el('deliveryCost').value = '0.00';

        const firstItem = createItemState({ slug: 'business-cards' });
        await applyCatalogSelection(firstItem, 'business-cards');
        state.items = [firstItem];
        await renderLineItems();
      });
    }

    if (el('downloadPdfBtn')) {
      el('downloadPdfBtn').addEventListener('click', function () {
        const ref = (el('quoteRef') && el('quoteRef').value.trim()) || 'Musely-Studio-Quote';
        const prevTitle = document.title;
        document.title = ref + ' — Musely Studio Quotation';
        window.print();
        document.title = prevTitle;
      });
    }
  }

  async function init() {
    setDefaultDates();
    bindGlobalEvents();

    try {
      if (window.MuselyPricing) {
        state.catalog = await window.MuselyPricing.getCatalog('.');
        if (state.catalog && Array.isArray(state.catalog.products)) {
          for (const p of state.catalog.products) {
            state.productsMap.set(p.slug, p);
          }
        }
      }
    } catch (err) {
      console.error('Failed to load Musely catalog in quote calculator:', err);
    }

    const initialItem = createItemState({ slug: 'business-cards' });
    await applyCatalogSelection(initialItem, 'business-cards');
    state.items = [initialItem];
    await renderLineItems();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
