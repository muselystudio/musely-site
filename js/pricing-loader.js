/**
 * Musely Studio — Master Pricing & Catalog Connector
 * Loads data/catalog.json and fetches individual product JSON files on demand.
 * Supports both instant-priced ('active') and bespoke ('custom-quote') products,
 * slug aliases, retail pricing lookup, and internal trade cost lookup.
 */
(function (global) {
  'use strict';

  const DEFAULT_BASE_PATH = '.';
  const catalogCache = new Map();
  const productCache = new Map();

  function normalizeBasePath(basePath) {
    if (!basePath || basePath === '.') return '.';
    return String(basePath).replace(/\/+$/, '');
  }

  async function fetchJson(url) {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) {
      throw new Error('Failed to load ' + url + ' (HTTP ' + res.status + ')');
    }
    return res.json();
  }

  async function getCatalog(basePath) {
    const root = normalizeBasePath(basePath || DEFAULT_BASE_PATH);
    if (catalogCache.has(root)) {
      return catalogCache.get(root);
    }
    const promise = fetchJson(root + '/data/catalog.json');
    catalogCache.set(root, promise);
    return promise;
  }

  function resolveProductEntry(catalogData, slugOrAlias) {
    if (!catalogData || !Array.isArray(catalogData.products)) return null;
    const target = String(slugOrAlias || '').trim().toLowerCase();
    return (
      catalogData.products.find(function (p) {
        if (p.slug === target) return true;
        if (Array.isArray(p.aliases) && p.aliases.indexOf(target) !== -1) return true;
        return false;
      }) || null
    );
  }

  async function getCategories(basePath) {
    const catalogData = await getCatalog(basePath);
    const seen = new Set();
    const categories = [];
    for (const item of catalogData.products || []) {
      if (item.category && !seen.has(item.category)) {
        seen.add(item.category);
        categories.push(item.category);
      }
    }
    return categories;
  }

  async function getProducts(options) {
    const opts = options || {};
    const catalogData = await getCatalog(opts.basePath);
    let list = Array.isArray(catalogData.products) ? catalogData.products.slice() : [];

    if (opts.category) {
      list = list.filter(function (p) {
        return p.category === opts.category;
      });
    }
    if (opts.status) {
      list = list.filter(function (p) {
        return p.status === opts.status;
      });
    } else if (opts.onlyActive) {
      list = list.filter(function (p) {
        return p.status === 'active';
      });
    }
    return list;
  }

  async function loadProduct(slug, basePath) {
    const root = normalizeBasePath(basePath || DEFAULT_BASE_PATH);
    const catalogData = await getCatalog(root);
    const entry = resolveProductEntry(catalogData, slug);

    if (!entry) {
      throw new Error('Unknown product slug in catalog: ' + slug);
    }

    const canonicalSlug = entry.slug;
    const cacheKey = root + '::' + canonicalSlug;

    if (!productCache.has(cacheKey)) {
      const promise = (async function () {
        if (!entry.file) {
          return Object.assign({}, entry, {
            options: [],
            isCustomQuote: entry.status === 'custom-quote' || Boolean(entry.quoteOnly)
          });
        }
        const raw = await fetchJson(root + '/' + entry.file);
        const productObj = Array.isArray(raw) ? raw[0] : raw;
        const isCustom =
          entry.status === 'custom-quote' ||
          Boolean(entry.quoteOnly) ||
          (productObj && productObj.priceType === 'custom_quote');

        return Object.assign({}, entry, productObj, {
          slug: canonicalSlug,
          isCustomQuote: isCustom,
          isPending: entry.status === 'pending'
        });
      })();
      productCache.set(cacheKey, promise);
    }

    return productCache.get(cacheKey);
  }

  function findOption(productData, optionId) {
    if (!productData || !Array.isArray(productData.options) || !productData.options.length) {
      return null;
    }
    if (optionId) {
      const match = productData.options.find(function (o) {
        return o.id === optionId;
      });
      if (match) return match;
    }
    return productData.options[0];
  }

  function getPrice(productData, optionId, quantity) {
    const opt = findOption(productData, optionId);
    if (!opt || !opt.prices) return null;

    const qtyKey = String(quantity);
    if (Object.prototype.hasOwnProperty.call(opt.prices, qtyKey)) {
      return Number(opt.prices[qtyKey]);
    }
    return null;
  }

  function getTradeCost(productData, optionId, quantity) {
    const opt = findOption(productData, optionId);
    if (!opt || !opt.costs) return null;

    const qtyKey = String(quantity);
    if (Object.prototype.hasOwnProperty.call(opt.costs, qtyKey)) {
      return Number(opt.costs[qtyKey]);
    }
    return null;
  }

  function getStartingPrice(productData) {
    if (!productData) return null;
    if (productData.isCustomQuote || productData.status === 'custom-quote') {
      return null;
    }
    if (typeof productData.fromPrice === 'number') {
      return productData.fromPrice;
    }
    if (!Array.isArray(productData.options)) return null;
    let lowest = Infinity;
    for (const opt of productData.options) {
      if (!opt.prices) continue;
      for (const val of Object.values(opt.prices)) {
        const num = Number(val);
        if (!Number.isNaN(num) && num < lowest) {
          lowest = num;
        }
      }
    }
    return lowest === Infinity ? null : lowest;
  }

  function formatGBP(amount) {
    if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
      return 'Custom Quote';
    }
    return '£' + Number(amount).toFixed(2);
  }

  global.MuselyPricing = {
    getCatalog: getCatalog,
    resolveProductEntry: resolveProductEntry,
    getCategories: getCategories,
    getProducts: getProducts,
    loadProduct: loadProduct,
    getPrice: getPrice,
    getTradeCost: getTradeCost,
    getStartingPrice: getStartingPrice,
    formatGBP: formatGBP
  };
})(typeof window !== 'undefined' ? window : globalThis);
