/* ==========================================================================
   FINE JEWELLERY TEMPLATE — Interactive Experience, Live Gold Rates & WhatsApp
   ========================================================================== */

(() => {
  'use strict';

  // ------------------------------------------------------------------------
  // DYNAMIC URL PERSONALIZER (?name=&hi=&wa=&city=&addr=&email=&sub=&initials=&tag=)
  // Lets one hosted template instantly render a custom demo for any jeweller.
  // ------------------------------------------------------------------------
  // Preset client demo profiles (?client=palak or ?client=shreehari)
  // Full URL params still work and override any preset field.
  const CLIENT_PRESETS = {
    palak: {
      name: 'Palak Gold',
      sub: 'SINCE 2006',
      hi: 'पलक गोल्ड',
      initials: 'PG',
      logoImg: 'assets/images/palak-gold-logo.png',
      tag: 'Since 2006 · 19 Years of Trust',
      theme: 'white-red',
    },
    shreehari: {
      name: 'Shree Hari Jewellers',
      sub: 'JEWELLERS',
      hi: 'श्री हरी',
      initials: 'SH',
      plainLogo: true,
      theme: 'light',
    },
  };

  const params = new URLSearchParams(window.location.search);
  const cleanParam = (key, max = 80) => (params.get(key) || '').trim().slice(0, max);
  const presetKey = cleanParam('client', 32).toLowerCase().replace(/[^a-z0-9]/g, '');
  const preset = CLIENT_PRESETS[presetKey] || {};

  const normalizePhone = (raw) => {
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 10) return '91' + digits;
    if (digits.length >= 11 && digits.length <= 15) return digits;
    return '';
  };

  const formatPhoneDisplay = (digits) => {
    if (!digits) return '';
    if (digits.length === 12 && digits.startsWith('91')) return `+91 ${digits.slice(2)}`;
    return `+${digits}`;
  };

  const rawName = cleanParam('name', 60) || preset.name || '';
  const rawHi = cleanParam('hi', 40) || preset.hi || '';
  const rawSub = cleanParam('sub', 40) || preset.sub || '';
  const rawInitials = (cleanParam('initials', 3) || preset.initials || '').toUpperCase().replace(/[^A-Z0-9&]/g, '');
  const rawCity = cleanParam('city', 40);
  const rawAddr = cleanParam('addr', 140);
  const rawEmail = cleanParam('email', 80);
  const rawTag = cleanParam('tag', 60) || preset.tag || '';
  const themeParam = (cleanParam('theme', 16) || preset.theme || 'dark').toLowerCase();
  const isLightTheme = themeParam === 'light' || themeParam === 'white-red';
  const plainLogo = cleanParam('plain', 4) === '1' || Boolean(preset.plainLogo);
  const logoImg = preset.logoImg || '';
  const whatsappDigits = normalizePhone(cleanParam('wa', 24) || cleanParam('phone', 24));

  // Apply theme as early as possible to avoid flash
  if (themeParam === 'light' || themeParam === 'white-red') {
    document.documentElement.setAttribute('data-theme', themeParam);
  } else {
    document.documentElement.removeAttribute('data-theme');
  }

  const isCustomBrand = Boolean(rawName);
  const brandFull = rawName || 'Your Store';
  const brandWords = brandFull.split(/\s+/).filter(Boolean);
  const suffixRegex = /^(jewellers?|jewelers?|ornaments?|gold|silver|diamonds?|sons?|co\.?)$/i;
  const primaryWord =
    brandWords.length > 1 && suffixRegex.test(brandWords[brandWords.length - 1])
      ? brandWords.slice(0, -1).join(' ')
      : brandWords[0] || 'YOUR BRAND';
  const derivedSub =
    brandWords.length > 1 && suffixRegex.test(brandWords[brandWords.length - 1])
      ? brandWords[brandWords.length - 1].toUpperCase()
      : 'JEWELLERS';
  const autoInitials =
    rawInitials ||
    (brandWords.length >= 2
      ? (brandWords[0][0] + brandWords[1][0]).toUpperCase()
      : (brandWords[0] || '').slice(0, 2).toUpperCase());

  const brandSlug = (rawName || 'template').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'template';
  const WHATSAPP_NUMBER = whatsappDigits; // Empty in bare template mode; live when ?wa= is supplied
  const TROY_OZ_GRAMS = 31.1034768;
  const INDIA_DUTY_FACTOR = 1.15; // India bullion customs duty: 10% BCD + 5% AIDC
  const INDIA_GST_FACTOR = 1.03;  // 3% GST (toggleable in Live Bullion Desk)
  const STORAGE_KEY = `jewellery_tray_${brandSlug}_v1`;

  const applyBrandPersonalization = () => {
    if (isCustomBrand) {
      const titleSuffix = rawHi ? ` | ${rawHi}` : '';
      document.title = `${brandFull} — Fine Gold & Silver Ornaments${titleSuffix}`;

      const headerName = $('#headerBrandName');
      const headerSub = $('#headerBrandSub');
      const footerName = $('#footerBrandName');
      const footerSub = $('#footerBrandSub');
      const footerCopy = $('#footerCopyright');

      if (headerName) headerName.textContent = primaryWord.toUpperCase();
      if (headerSub) {
        headerSub.textContent = '';
        const baseSub = rawSub || derivedSub;
        headerSub.append(document.createTextNode(baseSub));
        if (rawHi) {
          headerSub.append(document.createTextNode(' · '));
          const span = document.createElement('span');
          span.className = 'devanagari';
          span.textContent = rawHi.length <= 12 ? rawHi : rawHi.split(/\s+/)[0];
          headerSub.append(span);
        }
      }
      if (footerName) footerName.textContent = primaryWord.toUpperCase();
      if (footerSub) {
        footerSub.textContent = '';
        footerSub.append(document.createTextNode(rawSub || derivedSub));
        if (rawHi) {
          footerSub.append(document.createTextNode(' · '));
          const span = document.createElement('span');
          span.className = 'devanagari';
          span.textContent = rawHi;
          footerSub.append(span);
        }
      }
      if (footerCopy) footerCopy.textContent = `${brandFull}. Demo Preview.`;

      // Update SVG crest OR swap in real client logo image if preset provides one
      if (logoImg) {
        $$('.brand-crest, .footer-crest').forEach((svgEl) => {
          const img = document.createElement('img');
          img.src = logoImg;
          img.alt = `${brandFull} logo`;
          img.className = `${svgEl.getAttribute('class') || ''} brand-logo-img`.trim();
          svgEl.replaceWith(img);
        });
      } else {
        const diamond = $('#crestDiamondMark');
        const initGroup = $('#crestInitialsMark');
        const initText = $('#crestInitialsText');
        if (diamond && initGroup && initText && autoInitials) {
          diamond.style.display = 'none';
          initGroup.style.display = '';
          initText.textContent = autoInitials;
          if (autoInitials.length >= 3) initText.setAttribute('font-size', '17');

          if (plainLogo) {
            // Clean plain-initials luxury emblem (centered initials, minimal border)
            const topGem = initGroup.querySelector('polygon');
            const bottomLine = initGroup.querySelector('line');
            if (topGem) topGem.style.display = 'none';
            if (bottomLine) bottomLine.style.display = 'none';
            initText.setAttribute('y', '40');
            initText.setAttribute('font-size', autoInitials.length >= 3 ? '18' : '24');
          }
        }
      }

      // Update featured collection kicker
      COLLECTIONS[0].kicker = `${primaryWord} Signature`;

      // Update brand aria-label
      const brandLink = $('.brand');
      if (brandLink) brandLink.setAttribute('aria-label', `${brandFull} Home`);
    }

    if (rawTag) {
      const pill = $('#footerDemoPill');
      if (pill) pill.textContent = `${rawTag} · Live Bullion Spot Feed`;
    } else if (isCustomBrand) {
      const pill = $('#footerDemoPill');
      if (pill) pill.textContent = 'BIS 916 Hallmarked · Live Bullion Spot Feed';
    }

    if (rawEmail) {
      const emailEl = $('#footerEmail');
      if (emailEl) {
        emailEl.textContent = rawEmail;
        emailEl.href = `mailto:${rawEmail}`;
      }
    }

    if (rawAddr || rawCity) {
      const addrEl = $('#footerAddress');
      if (addrEl) {
        addrEl.textContent = rawAddr || `${brandFull} Showroom, ${rawCity}`;
      }
    }

    if (WHATSAPP_NUMBER) {
      const disp = formatPhoneDisplay(WHATSAPP_NUMBER);
      const phoneEl = $('#footerPhone');
      if (phoneEl) {
        phoneEl.textContent = disp;
        phoneEl.href = `tel:+${WHATSAPP_NUMBER}`;
        phoneEl.style.display = '';
      }
      const intro = $('#bespokeIntroText');
      if (intro) {
        intro.textContent = '';
        intro.append(document.createTextNode('Share your requirements and continue directly on WhatsApp at '));
        const st = document.createElement('strong');
        st.textContent = disp;
        intro.append(st);
        intro.append(document.createTextNode('.'));
      }
      const disc = $('.rate-disclaimer');
      if (disc) {
        disc.textContent = `*Indicative spot conversion includes 15% Indian customs duty (10% BCD + 5% AIDC) and optional 3% GST. Local bullion premiums may vary. Call/WhatsApp ${disp} for the exact live counter rate.`;
      }
      const waFloat = $('.wa-float');
      if (waFloat) {
        waFloat.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hello ${brandFull}, I would like to enquire about your jewellery collection.`)}`;
        waFloat.target = '_blank';
        waFloat.rel = 'noopener';
        waFloat.setAttribute('aria-label', 'Chat directly on WhatsApp');
      }
      const waLabel = $('.wa-float-label');
      if (waLabel) waLabel.textContent = 'WhatsApp';

      const mobileCta = $('.mobile-wa-btn');
      if (mobileCta) {
        mobileCta.textContent = 'Chat on WhatsApp';
        mobileCta.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hello ${brandFull}, I would like to enquire about your jewellery collection.`)}`;
        mobileCta.target = '_blank';
        mobileCta.rel = 'noopener';
      }
    }
  };

  // Fallback spot snapshot (verified 31 Dec 2026) used only if live API is unreachable
  const FALLBACK_RATES = {
    xauUsd: 3584.76,
    xagUsd: 42.84,
    usdInr: 93.77,
    isLive: false,
    updatedAt: null,
  };

  let rateState = { ...FALLBACK_RATES };
  let activeUnit = 10; // 10g or 1g
  let includeGst = true; // Match Indian retail/Goodreturns benchmark incl. 3% GST by default
  let activeFilter = 'all';
  let currentQvId = null;

  // ------------------------------------------------------------------------
  // CURATED CATALOG DATA (using high-res studio visuals in assets/images/)
  // ------------------------------------------------------------------------
  const COLLECTIONS = [
    {
      id: 'col-earrings',
      kicker: 'Signature Collection',
      title: 'Jhumka & Earrings',
      filter: 'earrings',
      image: 'assets/images/cat-earrings.jpg',
    },
    {
      id: 'col-necklaces',
      kicker: 'Royal Bridal',
      title: 'Necklaces & Haars',
      filter: 'necklaces',
      image: 'assets/images/cat-necklace.jpg',
    },
    {
      id: 'col-bangles',
      kicker: 'Hand-Engraved',
      title: 'Bangles & Kadas',
      filter: 'bangles',
      image: 'assets/images/cat-bangles.jpg',
    },
    {
      id: 'col-mangalsutra',
      kicker: 'Sacred Keepsakes',
      title: 'Mangalsutras',
      filter: 'mangalsutra',
      image: 'assets/images/cat-mangalsutra.jpg',
    },
    {
      id: 'col-rings',
      kicker: 'Timeless Form',
      title: 'Bridal Rings',
      filter: 'rings',
      image: 'assets/images/cat-rings.jpg',
    },
    {
      id: 'col-silver',
      kicker: 'Refined Craft',
      title: "Men's & Silver",
      filter: 'silver',
      image: 'assets/images/cat-silver-kada.jpg',
    },
  ];

  const CATEGORIES = [
    { label: 'Rings', filter: 'rings', image: 'assets/images/cat-rings.jpg' },
    { label: 'Necklaces', filter: 'necklaces', image: 'assets/images/cat-necklace.jpg' },
    { label: 'Earrings', filter: 'earrings', image: 'assets/images/cat-earrings.jpg' },
    { label: 'Bangles', filter: 'bangles', image: 'assets/images/cat-bangles.jpg' },
    { label: 'Mangalsutra', filter: 'mangalsutra', image: 'assets/images/cat-mangalsutra.jpg' },
    { label: 'Rani Haar', filter: 'necklaces', image: 'assets/images/cat-rani-haar.jpg' },
    { label: "Men's Kada", filter: 'silver', image: 'assets/images/cat-silver-kada.jpg' },
  ];

  const PRODUCTS = [
    {
      id: 'royal-bridal-collar',
      title: 'Royal Filigree Bridal Collar',
      category: 'necklaces',
      categoryLabel: 'Necklaces',
      purity: '22K BIS 916',
      metalKey: '22k',
      weightGrams: 48,
      weightDisplay: '45 – 52 g',
      image: 'assets/images/hero-necklace.jpg',
      desc: 'Woven 22K gold bridal collar featuring delicate latticework, floral crest centerpiece, and fine ghungroo drop clusters designed to illuminate wedding ensembles.',
    },
    {
      id: 'solstice-ring',
      title: 'The Solstice Filigree Solitaire',
      category: 'rings',
      categoryLabel: 'Rings',
      purity: '22K / 18K Gold',
      metalKey: '22k',
      weightGrams: 7.5,
      weightDisplay: '6.5 – 8.5 g',
      image: 'assets/images/spotlight-ring.jpg',
      desc: 'Sculptural solitaire ring with hand-carved botanical scrollwork wrapping a brilliant-cut centerpiece. Crafted for luminous presence from every angle.',
    },
    {
      id: 'heritage-kadas',
      title: 'Heritage Carved Gold Kadas',
      category: 'bangles',
      categoryLabel: 'Bangles & Kadas',
      purity: '22K BIS 916',
      metalKey: '22k',
      weightGrams: 36,
      weightDisplay: '32 – 40 g (pair)',
      image: 'assets/images/hero-bangles.jpg',
      desc: 'Broad hinged kadas intricately embossed with traditional paisley and floral motifs framed by gleaming rava beaded borders.',
    },
    {
      id: 'twin-vati-mangalsutra',
      title: 'Lotus Twin-Vati Mangalsutra',
      category: 'mangalsutra',
      categoryLabel: 'Mangalsutra',
      purity: '22K BIS 916',
      metalKey: '22k',
      weightGrams: 18,
      weightDisplay: '16 – 20 g',
      image: 'assets/images/cat-mangalsutra.jpg',
      desc: 'Classic twin-vati pendant sculpted with lotus relief and suspended gold droplet tassels on a slender black-and-gold beaded chain.',
    },
    {
      id: 'teardrop-jhumka',
      title: 'Chandrika Teardrop Jhumkas',
      category: 'earrings',
      categoryLabel: 'Earrings',
      purity: '22K BIS 916',
      metalKey: '22k',
      weightGrams: 14,
      weightDisplay: '12 – 16 g (pair)',
      image: 'assets/images/cat-earrings.jpg',
      desc: 'Double-tier teardrop chandelier jhumkas finished in satin and mirror gold with delicate bead fringes that dance softly with movement.',
    },
    {
      id: 'rani-haar-heirloom',
      title: 'Maharani Beaded Rani Haar',
      category: 'necklaces',
      categoryLabel: 'Necklaces',
      purity: '22K BIS 916',
      metalKey: '22k',
      weightGrams: 38,
      weightDisplay: '35 – 42 g',
      image: 'assets/images/cat-rani-haar.jpg',
      desc: 'Slender double-strand golden bead haar gracefully flowing into an ornate teardrop floral pendant with fine cascading gold drops.',
    },
    {
      id: 'floral-cuff-bangle',
      title: 'Botanical Relief Hinged Cuff',
      category: 'bangles',
      categoryLabel: 'Bangles & Kadas',
      purity: '22K BIS 916',
      metalKey: '22k',
      weightGrams: 26,
      weightDisplay: '24 – 28 g',
      image: 'assets/images/cat-bangles.jpg',
      desc: 'Statement single-piece cuff sculpted with high-relief botanical blossoms and crisp milgrain edges in warm 22K antique-gloss finish.',
    },
    {
      id: 'gemstone-mangalsutra',
      title: 'Navratna Long Mangalsutra',
      category: 'mangalsutra',
      categoryLabel: 'Mangalsutra',
      purity: '22K BIS 916',
      metalKey: '22k',
      weightGrams: 28,
      weightDisplay: '25 – 32 g',
      image: 'assets/images/hero-mangalsutra.jpg',
      desc: 'Regal long mangalsutra set with glossy double-strand black beads, filigree gold spacer balls, and ruby-emerald accented twin vatis.',
    },
    {
      id: 'bridal-vanki-ring',
      title: 'Maharashtrian Vanki Gold Ring',
      category: 'rings',
      categoryLabel: 'Rings',
      purity: '22K BIS 916',
      metalKey: '22k',
      weightGrams: 5.5,
      weightDisplay: '4.5 – 6.5 g',
      image: 'assets/images/cat-rings.jpg',
      desc: 'Graceful V-shaped traditional vanki ring adorned with micro-granulation beadwork and subtle heart filigree for festive and bridal wear.',
    },
    {
      id: 'fan-drop-necklace',
      title: 'Aura Fan-Drop Pendant Chain',
      category: 'necklaces',
      categoryLabel: 'Necklaces',
      purity: '22K / 18K Gold',
      metalKey: '22k',
      weightGrams: 11,
      weightDisplay: '9.5 – 12.5 g',
      image: 'assets/images/cat-necklace.jpg',
      desc: 'Refined everyday-to-festive V-chain necklace culminating in a shimmering fan-drop floral medallion with crisp diamond-cut brilliance.',
    },
    {
      id: 'mens-two-tone-kada',
      title: "Dual-Tone Sterling & Gold Kada",
      category: 'silver',
      categoryLabel: "Silver & Men's",
      purity: '925 Silver + Gold',
      metalKey: 'silver',
      weightGrams: 32,
      weightDisplay: '28 – 36 g',
      image: 'assets/images/cat-silver-kada.jpg',
      desc: 'Contemporary men’s cuff combining brushed 925 sterling silver, black enamel channels, 22K gold trim, and a sparkling pavé center bar.',
    },
    {
      id: 'sunburst-bespoke',
      title: 'Surya Sunburst Medallion',
      category: 'necklaces',
      categoryLabel: 'Necklaces',
      purity: '22K BIS 916',
      metalKey: '22k',
      weightGrams: 15,
      weightDisplay: '13 – 18 g',
      image: 'assets/images/bespoke-pendant.jpg',
      desc: 'Radiant custom-crafted sunburst medallion haloed with luminous stones. Ideal for gifting, custom monograms, and heirloom commissions.',
    },
  ];

  // ------------------------------------------------------------------------
  // HELPERS
  // ------------------------------------------------------------------------
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const formatINR = (num) => {
    if (!Number.isFinite(num)) return '₹—';
    return '₹' + Math.round(num).toLocaleString('en-IN');
  };

  const openWhatsApp = (message) => {
    if (WHATSAPP_NUMBER) {
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      window.open(url, '_blank', 'noopener');
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(message).catch(() => {});
    }
    showToast('Inquiry message copied! (Template mode — add your WhatsApp number in app.js.)');
  };

  let toastTimer = null;
  const showToast = (text) => {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-show'), 3200);
  };

  // Compute per-gram INR rates from spot + USD/INR + India duty approx
  const getRatesPerGram = () => {
    const taxFactor = INDIA_DUTY_FACTOR * (includeGst ? INDIA_GST_FACTOR : 1);
    const gold24PerGram = (rateState.xauUsd / TROY_OZ_GRAMS) * rateState.usdInr * taxFactor;
    const silver999PerGram = (rateState.xagUsd / TROY_OZ_GRAMS) * rateState.usdInr * taxFactor;
    return {
      '24k': gold24PerGram,
      '22k': gold24PerGram * (22 / 24),
      '18k': gold24PerGram * (18 / 24),
      silver: silver999PerGram,
    };
  };

  const estimatePieceValue = (product) => {
    const perGram = getRatesPerGram();
    return perGram[product.metalKey] * product.weightGrams;
  };

  // ------------------------------------------------------------------------
  // INQUIRY TRAY (localStorage)
  // ------------------------------------------------------------------------
  let tray = [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) tray = JSON.parse(raw).filter((id) => PRODUCTS.some((p) => p.id === id));
  } catch {
    tray = [];
  }

  const saveTray = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tray));
    } catch {
      // ignore storage restrictions
    }
  };

  const updateTrayUI = (bump = false) => {
    const badge = $('#trayBadge');
    const countText = $('#trayCountText');
    const list = $('#trayList');
    const clearBtn = $('#trayClear');

    if (badge) {
      badge.textContent = String(tray.length);
      if (bump) {
        badge.classList.remove('bump');
        void badge.offsetWidth;
        badge.classList.add('bump');
      }
    }
    if (countText) {
      countText.textContent = `${tray.length} saved ${tray.length === 1 ? 'piece' : 'pieces'}`;
    }
    if (clearBtn) {
      clearBtn.style.display = tray.length ? 'inline-block' : 'none';
    }

    // Update save icons on grid
    $$('.save-icon-btn').forEach((btn) => {
      const saved = tray.includes(btn.dataset.saveId);
      btn.classList.toggle('is-saved', saved);
      btn.setAttribute('aria-label', saved ? 'Remove from inquiry tray' : 'Save to inquiry tray');
      btn.innerHTML = saved
        ? `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`
        : `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
    });

    // Update Quick View save button if open
    const qvTrayBtn = $('#qvTrayBtn');
    if (qvTrayBtn && currentQvId) {
      qvTrayBtn.textContent = tray.includes(currentQvId) ? 'Saved in Tray ✓' : 'Save to Tray';
    }

    if (!list) return;
    if (!tray.length) {
      list.innerHTML = `<div class="tray-empty">Your Inquiry Tray is empty.<br/>Tap the heart icon on any piece to save it and send a single WhatsApp inquiry.</div>`;
      return;
    }

    list.innerHTML = tray
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter(Boolean)
      .map(
        (p) => `
      <div class="tray-item">
        <img src="${p.image}" alt="${p.title}" />
        <div class="tray-item-info">
          <h4>${p.title}</h4>
          <p>${p.purity} &middot; ${p.weightDisplay}</p>
        </div>
        <button class="tray-remove" type="button" data-remove-id="${p.id}" aria-label="Remove ${p.title}">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>`
      )
      .join('');
  };

  const toggleTrayItem = (id) => {
    const product = PRODUCTS.find((p) => p.id === id);
    if (!product) return;
    if (tray.includes(id)) {
      tray = tray.filter((x) => x !== id);
      showToast(`Removed "${product.title}" from Inquiry Tray`);
    } else {
      tray.push(id);
      showToast(`Saved "${product.title}" to Inquiry Tray`);
    }
    saveTray();
    updateTrayUI(true);
  };

  // ------------------------------------------------------------------------
  // RENDER FEATURED COLLECTIONS, CATEGORIES & PRODUCTS
  // ------------------------------------------------------------------------
  const renderFeatured = () => {
    const track = $('#featuredTrack');
    if (!track) return;
    track.innerHTML = COLLECTIONS.map(
      (c, i) => `
      <article class="featured-card ${i === 0 ? 'is-highlighted' : ''}" data-col-filter="${c.filter}" data-col-index="${i}">
        <div class="featured-img-wrap">
          <img src="${c.image}" alt="${c.title}" loading="lazy" />
        </div>
        <div class="featured-footer">
          <div>
            <span class="featured-kicker">${c.kicker}</span>
            <div class="featured-title">${c.title}</div>
          </div>
          <span class="featured-arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
          </span>
        </div>
      </article>`
    ).join('');
  };

  const renderCategories = () => {
    const track = $('#categoriesTrack');
    if (!track) return;
    track.innerHTML = CATEGORIES.map(
      (c) => `
      <button class="cat-item" type="button" data-cat-filter="${c.filter}">
        <div class="cat-ring">
          <div class="cat-ring-inner">
            <img src="${c.image}" alt="${c.label}" loading="lazy" />
          </div>
        </div>
        <span class="cat-label">${c.label}</span>
      </button>`
    ).join('');
  };

  const renderProducts = () => {
    const grid = $('#productGrid');
    if (!grid) return;
    grid.innerHTML = PRODUCTS.map((p) => {
      const est = formatINR(estimatePieceValue(p));
      return `
      <article class="product-card reveal-up is-visible" data-category="${p.category}" data-product-id="${p.id}">
        <div class="prod-media" data-quickview="${p.id}">
          <img src="${p.image}" alt="${p.title}" loading="lazy" />
          <div class="prod-badges">
            <span class="purity-badge">${p.purity}</span>
            <button class="save-icon-btn" type="button" data-save-id="${p.id}" aria-label="Save to inquiry tray"></button>
          </div>
        </div>
        <div class="prod-body">
          <span class="prod-cat">${p.categoryLabel}</span>
          <h3 class="prod-title" data-quickview="${p.id}">${p.title}</h3>
          <div class="prod-meta-row">
            <span class="prod-weight">Approx. ${p.weightDisplay}</span>
            <span class="prod-est" data-est-id="${p.id}"><small>Est.</small>${est}</span>
          </div>
          <div class="prod-actions">
            <button class="prod-qv-btn" type="button" data-quickview="${p.id}">View Details</button>
            <button class="prod-wa-btn" type="button" data-wa-id="${p.id}" aria-label="Inquire about ${p.title} on WhatsApp" title="Inquire on WhatsApp">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
              </svg>
            </button>
          </div>
        </div>
      </article>`;
    }).join('');
    updateTrayUI(false);
    bindCardTilt();
  };

  const applyFilter = (filter, shouldScroll = false) => {
    activeFilter = filter;
    $$('.filter-pill').forEach((pill) => {
      pill.classList.toggle('is-active', pill.dataset.filter === filter);
    });
    $$('.product-card').forEach((card) => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('is-hidden', !match);
    });
    if (shouldScroll) {
      const sec = $('#showcase');
      if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Subtle 3D specular tilt on product cards (desktop pointer)
  const bindCardTilt = () => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    $$('.product-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  };

  // ------------------------------------------------------------------------
  // LIVE GOLD & SILVER RATE ENGINE
  // ------------------------------------------------------------------------
  const updateRateDisplays = () => {
    const pg = getRatesPerGram();
    const mult = activeUnit; // 10 or 1
    const unitWord = mult === 10 ? 'per 10 grams' : 'per 1 gram';

    const r24 = pg['24k'] * mult;
    const r22 = pg['22k'] * mult;
    const r18 = pg['18k'] * mult;
    const rSil = pg.silver * mult;

    // Hero chip (always per 10g for Indian bullion convention)
    const hero22 = $('#hero22kRate');
    if (hero22) hero22.textContent = `${formatINR(pg['22k'] * 10)} / 10g`;

    // Slim ticker strip (always per 10g)
    $('#tick24k').textContent = `${formatINR(pg['24k'] * 10)}/10g`;
    $('#tick22k').textContent = `${formatINR(pg['22k'] * 10)}/10g`;
    $('#tick18k').textContent = `${formatINR(pg['18k'] * 10)}/10g`;
    $('#tickSilver').textContent = `${formatINR(pg.silver * 10)}/10g`;

    // Panel tiles
    $('#rate24k').textContent = formatINR(r24);
    $('#rate22k').textContent = formatINR(r22);
    $('#rate18k').textContent = formatINR(r18);
    $('#rateSilver').textContent = formatINR(rSil);

    $$('[data-unit-label]').forEach((el) => (el.textContent = unitWord));
    const silLabel = $('#silverUnitLabel');
    if (silLabel) silLabel.textContent = unitWord;

    // Status indicators
    const dots = [$('#heroLiveDot'), $('#tickerDot'), $('#panelLiveDot')];
    dots.forEach((d) => d && d.classList.toggle('is-live', rateState.isLive));

    const statusText = rateState.isLive
      ? 'Live Spot Feed Active'
      : 'Indicative Reference Rate';
    $('#tickerStatusText').textContent = statusText;
    $('#ratesStatusLabel').textContent = statusText;

    const updatedEl = $('#ratesUpdated');
    if (updatedEl) {
      if (rateState.updatedAt) {
        const t = rateState.updatedAt.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        });
        updatedEl.textContent = `• Updated ${t} IST (USD/INR ₹${rateState.usdInr.toFixed(2)})`;
      } else {
        updatedEl.textContent = '• Offline snapshot (USD/INR ₹93.77)';
      }
    }

    // Refresh product card estimates
    PRODUCTS.forEach((p) => {
      const el = $(`[data-est-id="${p.id}"]`);
      if (el) el.innerHTML = `<small>Est.</small>${formatINR(estimatePieceValue(p))}`;
    });

    // Refresh quick-view price if open
    if (currentQvId) {
      const prod = PRODUCTS.find((p) => p.id === currentQvId);
      if (prod) $('#qvEstPrice').textContent = formatINR(estimatePieceValue(prod));
    }

    updateCalculator();
  };

  const updateCalculator = () => {
    const purity = $('#calcPurity')?.value || '22k';
    const grams = parseFloat($('#calcWeight')?.value) || 0;
    const pg = getRatesPerGram();
    const total = Math.max(0, grams) * (pg[purity] || pg['22k']);
    const out = $('#calcOutput');
    if (out) out.textContent = grams > 0 ? formatINR(total) : '₹0';
  };

  const fetchWithTimeout = async (url, ms = 7000) => {
    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), ms);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(id);
    }
  };

  const fetchLiveRates = async (manual = false) => {
    const btn = $('#refreshRates');
    if (btn) btn.classList.add('is-loading');

    try {
      const [xauRes, xagRes, fxRes] = await Promise.allSettled([
        fetchWithTimeout('https://api.gold-api.com/price/XAU'),
        fetchWithTimeout('https://api.gold-api.com/price/XAG'),
        fetchWithTimeout('https://open.er-api.com/v6/latest/USD'),
      ]);

      let gotGold = false;
      if (xauRes.status === 'fulfilled' && Number(xauRes.value?.price) > 500) {
        rateState.xauUsd = Number(xauRes.value.price);
        gotGold = true;
      }
      if (xagRes.status === 'fulfilled' && Number(xagRes.value?.price) > 5) {
        rateState.xagUsd = Number(xagRes.value.price);
      }
      if (fxRes.status === 'fulfilled' && Number(fxRes.value?.rates?.INR) > 50) {
        rateState.usdInr = Number(fxRes.value.rates.INR);
      }

      rateState.isLive = gotGold;
      rateState.updatedAt = new Date();
      if (manual) {
        showToast(gotGold ? 'Live gold & silver rates updated.' : 'Using reference snapshot (live feed busy).');
      }
    } catch {
      rateState.isLive = false;
      if (manual) showToast('Could not reach live feed — showing reference rates.');
    } finally {
      if (btn) btn.classList.remove('is-loading');
      updateRateDisplays();
    }
  };

  // ------------------------------------------------------------------------
  // HERO SLIDER
  // ------------------------------------------------------------------------
  let heroIndex = 0;
  let heroTimer = null;
  const HERO_INTERVAL = 6500;

  const setHeroSlide = (idx) => {
    const slides = $$('.hero-slide');
    const indicators = $$('.indicator');
    heroIndex = (idx + slides.length) % slides.length;

    slides.forEach((s, i) => s.classList.toggle('is-active', i === heroIndex));
    indicators.forEach((ind, i) => {
      ind.classList.remove('is-active');
      if (i === heroIndex) {
        void ind.offsetWidth; // restart progress bar animation
        ind.classList.add('is-active');
      }
    });
  };

  const startHeroAuto = () => {
    clearInterval(heroTimer);
    heroTimer = setInterval(() => setHeroSlide(heroIndex + 1), HERO_INTERVAL);
  };

  // ------------------------------------------------------------------------
  // FEATURED CAROUSEL
  // ------------------------------------------------------------------------
  let featPage = 0;

  const getFeatVisible = () => {
    if (window.innerWidth <= 600) return 1;
    if (window.innerWidth <= 1080) return 2;
    return 3;
  };

  const updateFeaturedCarousel = () => {
    const track = $('#featuredTrack');
    const dotsWrap = $('#featuredDots');
    if (!track) return;

    const visible = getFeatVisible();
    const maxOffset = Math.max(0, COLLECTIONS.length - visible);
    featPage = Math.max(0, Math.min(featPage, maxOffset));

    const cards = $$('.featured-card', track);
    if (!cards.length) return;
    const step = cards[0].getBoundingClientRect().width + 24;
    track.style.transform = `translateX(${-featPage * step}px)`;

    cards.forEach((c, i) => c.classList.toggle('is-highlighted', i === featPage));

    if (dotsWrap) {
      const totalDots = maxOffset + 1;
      dotsWrap.innerHTML = Array.from({ length: totalDots })
        .map(
          (_, i) =>
            `<button class="carousel-dot ${i === featPage ? 'is-active' : ''}" type="button" data-feat-dot="${i}" aria-label="View collections slide ${i + 1}"></button>`
        )
        .join('');
    }
  };

  // ------------------------------------------------------------------------
  // QUICK VIEW MODAL
  // ------------------------------------------------------------------------
  const openQuickView = (id) => {
    const prod = PRODUCTS.find((p) => p.id === id);
    if (!prod) return;
    currentQvId = id;

    $('#qvImage').src = prod.image;
    $('#qvImage').alt = prod.title;
    $('#qvPurity').textContent = prod.purity;
    $('#qvCategory').textContent = prod.categoryLabel;
    $('#qvTitle').textContent = prod.title;
    $('#qvDesc').textContent = prod.desc;
    $('#qvPuritySpec').textContent = prod.purity;
    $('#qvWeight').textContent = prod.weightDisplay;
    $('#qvEstPrice').textContent = formatINR(estimatePieceValue(prod));
    $('#qvTrayBtn').textContent = tray.includes(id) ? 'Saved in Tray ✓' : 'Save to Tray';

    $('#quickViewModal').classList.add('is-open');
    $('#quickViewModal').setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeQuickView = () => {
    $('#quickViewModal').classList.remove('is-open');
    $('#quickViewModal').setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    currentQvId = null;
  };

  // ------------------------------------------------------------------------
  // AMBIENT GOLD BOKEH & STARDUST CANVAS
  // ------------------------------------------------------------------------
  const initGoldParticles = () => {
    const canvas = $('#goldParticles');
    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0;
    let mx = 0, my = 0;

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', (e) => {
      mx = (e.clientX / w - 0.5) * 18;
      my = (e.clientY / h - 0.5) * 18;
    }, { passive: true });

    const count = window.innerWidth < 680 ? 34 : 62;
    const particles = Array.from({ length: count }, (_, i) => {
      const isBokeh = i < count * 0.28;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: isBokeh ? Math.random() * 5 + 3 : Math.random() * 1.9 + 0.6,
        vx: (Math.random() - 0.5) * (isBokeh ? 0.14 : 0.22),
        vy: -(Math.random() * 0.28 + 0.08),
        alpha: isBokeh ? Math.random() * 0.14 + 0.05 : Math.random() * 0.62 + 0.18,
        phase: Math.random() * Math.PI * 2,
        isBokeh,
      };
    });

    const tick = (t) => {
      ctx.clearRect(0, 0, w, h);
      const time = t * 0.0012;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -20) { p.y = h + 20; p.x = Math.random() * w; }
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;

        const twinkle = 0.65 + 0.35 * Math.sin(time * 2 + p.phase);
        const px = p.x + mx * (p.isBokeh ? 0.8 : 0.35);
        const py = p.y + my * (p.isBokeh ? 0.8 : 0.35);
        const rgb = themeParam === 'white-red' ? '156, 20, 52' : isLightTheme ? '168, 124, 42' : '248, 224, 158';
        const sparkRgb = themeParam === 'white-red' ? '141, 14, 42' : isLightTheme ? '156, 112, 30' : '252, 234, 178';

        if (p.isBokeh) {
          const grad = ctx.createRadialGradient(px, py, 0, px, py, p.r * 2.4);
          grad.addColorStop(0, `rgba(${rgb}, ${p.alpha * twinkle})`);
          grad.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, p.r * 2.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${sparkRgb}, ${p.alpha * twinkle})`;
          ctx.beginPath();
          ctx.arc(px, py, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  // ------------------------------------------------------------------------
  // SCROLL REVEAL & CHOREOGRAPHY
  // ------------------------------------------------------------------------
  const initScrollEffects = () => {
    const header = $('#siteHeader');
    const bar = $('#scrollProgress');
    const glow = $('#cursorGlow');

    const onScroll = () => {
      const y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 40);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar && max > 0) bar.style.width = `${Math.min(100, (y / max) * 100)}%`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (glow && !window.matchMedia('(pointer: coarse)').matches) {
      window.addEventListener('mousemove', (e) => {
        glow.style.left = `${e.clientX}px`;
        glow.style.top = `${e.clientY}px`;
        glow.style.opacity = '1';
      }, { passive: true });
      document.addEventListener('mouseleave', () => (glow.style.opacity = '0'));
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    $$('.reveal-up, .reveal-right').forEach((el) => io.observe(el));
  };

  // ------------------------------------------------------------------------
  // EVENT BINDING
  // ------------------------------------------------------------------------
  const bindEvents = () => {
    // Hero controls
    $$('[data-hero-next]').forEach((b) =>
      b.addEventListener('click', () => {
        setHeroSlide(heroIndex + 1);
        startHeroAuto();
      })
    );
    $$('[data-hero-prev]').forEach((b) =>
      b.addEventListener('click', () => {
        setHeroSlide(heroIndex - 1);
        startHeroAuto();
      })
    );
    $$('[data-slide-to]').forEach((dot) =>
      dot.addEventListener('click', () => {
        setHeroSlide(Number(dot.dataset.slideTo));
        startHeroAuto();
      })
    );
    const heroEl = $('#hero');
    if (heroEl) {
      heroEl.addEventListener('mouseenter', () => clearInterval(heroTimer));
      heroEl.addEventListener('mouseleave', startHeroAuto);
    }

    // Mobile menu
    const menuToggle = $('#menuToggle');
    const mobileNav = $('#mobileNav');
    menuToggle?.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('is-open');
      menuToggle.classList.toggle('is-open', open);
      menuToggle.setAttribute('aria-expanded', String(open));
      mobileNav.setAttribute('aria-hidden', String(!open));
    });
    $$('#mobileNav a').forEach((a) =>
      a.addEventListener('click', () => {
        mobileNav.classList.remove('is-open');
        menuToggle.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileNav.setAttribute('aria-hidden', 'true');
      })
    );

    // Featured carousel controls
    $('#featPrev')?.addEventListener('click', () => {
      featPage -= 1;
      updateFeaturedCarousel();
    });
    $('#featNext')?.addEventListener('click', () => {
      featPage += 1;
      updateFeaturedCarousel();
    });
    window.addEventListener('resize', updateFeaturedCarousel, { passive: true });

    // Categories scroll arrows
    const catTrack = $('#categoriesTrack');
    $('#catPrev')?.addEventListener('click', () => catTrack?.scrollBy({ left: -280, behavior: 'smooth' }));
    $('#catNext')?.addEventListener('click', () => catTrack?.scrollBy({ left: 280, behavior: 'smooth' }));

    // Delegated click handler for dynamic elements
    document.addEventListener('click', (e) => {
      const featDot = e.target.closest('[data-feat-dot]');
      if (featDot) {
        featPage = Number(featDot.dataset.featDot);
        updateFeaturedCarousel();
        return;
      }

      const colCard = e.target.closest('.featured-card');
      if (colCard) {
        applyFilter(colCard.dataset.colFilter, true);
        return;
      }

      const catBtn = e.target.closest('[data-cat-filter]');
      if (catBtn) {
        applyFilter(catBtn.dataset.catFilter, true);
        return;
      }

      const jumpLink = e.target.closest('[data-filter-jump]');
      if (jumpLink) {
        applyFilter(jumpLink.dataset.filterJump, false);
        return;
      }

      const saveBtn = e.target.closest('[data-save-id]');
      if (saveBtn) {
        e.stopPropagation();
        toggleTrayItem(saveBtn.dataset.saveId);
        return;
      }

      const removeBtn = e.target.closest('[data-remove-id]');
      if (removeBtn) {
        toggleTrayItem(removeBtn.dataset.removeId);
        return;
      }

      const qvTrigger = e.target.closest('[data-quickview]');
      if (qvTrigger) {
        openQuickView(qvTrigger.dataset.quickview);
        return;
      }

      const waIdBtn = e.target.closest('[data-wa-id]');
      if (waIdBtn) {
        const p = PRODUCTS.find((x) => x.id === waIdBtn.dataset.waId);
        if (p) {
          const msg = `Hello ${brandFull}, I would like to enquire about:\n• ${p.title} (${p.purity}, Approx. ${p.weightDisplay})\n• Indicative Est.: ${formatINR(estimatePieceValue(p))}\n\nPlease share availability and final making quote.`;
          openWhatsApp(msg);
        }
        return;
      }

      const waItemBtn = e.target.closest('[data-wa-item]');
      if (waItemBtn) {
        openWhatsApp(`Hello ${brandFull}, I would like to enquire about: ${waItemBtn.dataset.waItem}.`);
      }
    });

    // Filter pills
    $$('.filter-pill').forEach((pill) =>
      pill.addEventListener('click', () => applyFilter(pill.dataset.filter, false))
    );

    // Quick view modal close / actions
    $('#qvClose')?.addEventListener('click', closeQuickView);
    $('#quickViewModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'quickViewModal') closeQuickView();
    });
    $('#qvTrayBtn')?.addEventListener('click', () => {
      if (currentQvId) toggleTrayItem(currentQvId);
    });
    $('#qvWaBtn')?.addEventListener('click', () => {
      const p = PRODUCTS.find((x) => x.id === currentQvId);
      if (!p) return;
      const msg = `Hello ${brandFull}, I am interested in:\n• ${p.title}\n• Purity: ${p.purity}\n• Approx. Weight: ${p.weightDisplay}\n• Indicative Metal Value: ${formatINR(estimatePieceValue(p))}\n\nPlease share full details & today's best price.`;
      openWhatsApp(msg);
    });

    // Saved Inquiry Tray drawer
    const openTray = () => {
      $('#trayOverlay').classList.add('is-open');
      $('#trayOverlay').setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };
    const closeTray = () => {
      $('#trayOverlay').classList.remove('is-open');
      $('#trayOverlay').setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };
    $('#trayTrigger')?.addEventListener('click', openTray);
    $('#trayClose')?.addEventListener('click', closeTray);
    $('#trayOverlay')?.addEventListener('click', (e) => {
      if (e.target.id === 'trayOverlay') closeTray();
    });
    $('#trayClear')?.addEventListener('click', () => {
      tray = [];
      saveTray();
      updateTrayUI(false);
      showToast('Inquiry Tray cleared.');
    });
    $('#trayWaAll')?.addEventListener('click', () => {
      if (!tray.length) {
        showToast('Save at least one piece to inquire.');
        return;
      }
      const lines = tray
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter(Boolean)
        .map((p, i) => `${i + 1}. ${p.title} (${p.purity}, ${p.weightDisplay})`);
      const msg = `Hello ${brandFull}, I would like to enquire about these saved pieces:\n\n${lines.join('\n')}\n\nPlease share availability & today's quote.`;
      openWhatsApp(msg);
    });

    // Escape closes overlays
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeQuickView();
        closeTray();
      }
    });

    // Live rate unit toggle & calculator
    $$('.unit-btn').forEach((btn) =>
      btn.addEventListener('click', () => {
        activeUnit = Number(btn.dataset.unit);
        $$('.unit-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        updateRateDisplays();
      })
    );
    $$('.gst-btn').forEach((btn) =>
      btn.addEventListener('click', () => {
        includeGst = btn.dataset.gst === 'incl';
        $$('.gst-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        const sub = $('#rateSubtitle');
        if (sub) {
          sub.textContent = includeGst
            ? 'Indicative Indian retail rates from live XAU/XAG spot + 15% import duty (10% BCD + 5% AIDC) + 3% GST. Excludes making charges.'
            : 'Indicative Indian bullion rates from live XAU/XAG spot + 15% import duty (10% BCD + 5% AIDC). Excludes 3% GST & making charges.';
        }
        updateRateDisplays();
      })
    );
    $('#refreshRates')?.addEventListener('click', () => fetchLiveRates(true));
    $('#calcPurity')?.addEventListener('change', updateCalculator);
    $('#calcWeight')?.addEventListener('input', updateCalculator);
    $('#lockRateWa')?.addEventListener('click', () => {
      const purityLabel = $('#calcPurity').selectedOptions[0].textContent;
      const grams = $('#calcWeight').value || '10';
      const est = $('#calcOutput').textContent;
      openWhatsApp(`Hello ${brandFull}, I would like to confirm today's rate:\n• Metal: ${purityLabel}\n• Weight: ${grams}g\n• Website Estimate: ${est} ${includeGst ? '(incl. 3% GST, excl. making)' : '(excl. GST & making)'}\n\nPlease share your final showroom rate.`);
    });

    // Bespoke Inquiry Form → Direct to WhatsApp
    $('#bespokeForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#inqName').value.trim();
      const contact = $('#inqContact').value.trim();
      const service = $('#inqService').value;
      const note = $('#inqMessage').value.trim();

      const msg = [
        `Hello ${brandFull}, I would like to make an inquiry:`,
        `• Name: ${name}`,
        contact ? `• Contact: ${contact}` : null,
        `• Service: ${service}`,
        note ? `• Note: ${note}` : null,
      ]
        .filter(Boolean)
        .join('\n');

      openWhatsApp(msg);
      e.target.reset();
    });

    // Footer Rate Alerts Form → WhatsApp opt-in
    $('#newsletterForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = $('#newsletterInput').value.trim();
      if (!val) return;
      openWhatsApp(`Hello ${brandFull}, please add me to your daily gold rate & collection updates. Contact: ${val}`);
      e.target.reset();
    });
  };

  // ------------------------------------------------------------------------
  // BOOT
  // ------------------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', () => {
    const yearEl = $('#yearNow');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    applyBrandPersonalization();
    renderFeatured();
    renderCategories();
    renderProducts();
    updateFeaturedCarousel();
    updateRateDisplays();
    bindEvents();
    initGoldParticles();
    initScrollEffects();
    startHeroAuto();

    // Fetch real-time bullion rates and refresh every 60 seconds
    fetchLiveRates(false);
    setInterval(() => fetchLiveRates(false), 60000);
  });
})();
