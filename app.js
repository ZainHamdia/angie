(function () {
  const DATA = window.ANGIE_SITE_DATA;
  const appRoot = document.getElementById("appRoot");
  const siteNav = document.getElementById("siteNav");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const readingProgress = document.getElementById("readingProgress");
  const footerYear = document.getElementById("footerYear");

  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }

  let activeCategory = "all";

  function getCategory(id) {
    return DATA.categories.find((c) => c.id === id) || DATA.categories[0];
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatMetaDateRead(art) {
    return art.date
      ? `${escapeHtml(art.date)} &middot; ${escapeHtml(art.readTime)}`
      : escapeHtml(art.readTime);
  }

  function renderSpeakingGallery(eyebrow, heading, subtitle, flush = false) {
    const items = DATA.speakingGallery || [];
    return `
      <section class="gallery-section ${flush ? "gallery-section--flush" : ""}">
        <div class="${flush ? "" : "container"}">
          <div class="section-header" style="margin-bottom: 28px;">
            <div class="section-header-left">
              <span class="eyebrow">
                <span class="eyebrow-dot" aria-hidden="true"></span>
                ${escapeHtml(eyebrow)}
              </span>
              <h2 class="section-heading">${escapeHtml(heading)}</h2>
              ${subtitle ? `<p style="margin: 4px 0 0; font-size: 15px; color: var(--ink-body); max-width: 60ch;">${escapeHtml(subtitle)}</p>` : ""}
            </div>
            <a href="#connect" class="text-link" data-route="connect">
              Speaking &amp; facilitation inquiries <span aria-hidden="true">&rarr;</span>
            </a>
          </div>

          <div class="gallery-spread">
            ${items
              .map(
                (item, idx) => `
                <figure
                  class="gallery-card ${item.wide ? "gallery-card--wide" : ""}"
                  style="margin: 0;"
                  data-lightbox-index="${idx}"
                  tabindex="0"
                  role="button"
                  aria-label="View larger photo: ${escapeHtml(item.title)}"
                >
                  <div class="gallery-frame">
                    <img
                      src="${item.src}"
                      alt="${escapeHtml(item.alt)}"
                      style="object-position: ${item.objectPosition || "center center"};"
                    />
                    <span class="gallery-zoom-hint">View Full Size</span>
                  </div>
                  <figcaption class="gallery-meta">
                    <div>
                      <h3>${escapeHtml(item.title)}</h3>
                      <p>${escapeHtml(item.caption)}</p>
                    </div>
                    <span class="category-tag" style="flex-shrink: 0;">${escapeHtml(item.tag)}</span>
                  </figcaption>
                </figure>
              `
              )
              .join("")}
          </div>
        </div>
      </section>
    `;
  }

  function openLightbox(index) {
    const item = (DATA.speakingGallery || [])[index];
    if (!item) return;
    closeLightbox();

    const overlay = document.createElement("div");
    overlay.className = "lightbox-overlay";
    overlay.id = "editorialLightbox";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", item.title);
    overlay.innerHTML = `
      <div class="lightbox-dialog">
        <button type="button" class="lightbox-close" aria-label="Close photo">&times;</button>
        <div class="lightbox-img-wrap">
          <img src="${item.src}" alt="${escapeHtml(item.alt)}" />
        </div>
        <div class="lightbox-caption">
          <div>
            <strong>${escapeHtml(item.title)}</strong>
            <div style="font-size: 14px; color: var(--ink-muted); margin-top: 2px;">${escapeHtml(item.caption)}</div>
          </div>
          <span class="category-tag">${escapeHtml(item.tag)}</span>
        </div>
      </div>
    `;

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay || e.target.closest(".lightbox-close")) {
        closeLightbox();
      }
    });

    document.body.appendChild(overlay);
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    const existing = document.getElementById("editorialLightbox");
    if (existing) {
      existing.remove();
      document.body.style.overflow = "";
    }
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });

  function updateReadingProgress() {
    const hash = window.location.hash || "#home";
    if (!hash.startsWith("#article/")) {
      readingProgress.style.width = "0%";
      return;
    }
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    readingProgress.style.width = `${pct}%`;
  }

  window.addEventListener("scroll", updateReadingProgress, { passive: true });

  // Mobile Menu Toggle
  if (mobileMenuBtn && siteNav) {
    mobileMenuBtn.addEventListener("click", () => {
      const open = siteNav.classList.toggle("is-open");
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  function closeMobileMenu() {
    if (siteNav) siteNav.classList.remove("is-open");
    if (mobileMenuBtn) mobileMenuBtn.setAttribute("aria-expanded", "false");
  }

  function setActiveNav(route) {
    document.querySelectorAll(".site-nav .nav-link").forEach((link) => {
      const r = link.getAttribute("data-route");
      const isActive = r === route || (route === "article" && r === "writing");
      link.classList.toggle("is-active", isActive);
    });
  }

  // =========================================================================
  // VIEW: HOME
  // =========================================================================
  function renderHome() {
    const featuredArticles = DATA.articles
      .filter((a) => a.featured)
      .sort((a, b) => (a.featuredOrder || 99) - (b.featuredOrder || 99));
    const leadArticle = featuredArticles[0] || DATA.articles[0];
    const secondaryFeatured = featuredArticles.slice(1);
    const leadCat = getCategory(leadArticle.category);

    return `
      <div class="view-section">
        <!-- Editorial Hero -->
        <section class="hero">
          <div class="container hero-grid">
            <div class="hero-content">
              <span class="eyebrow">
                <span class="eyebrow-dot" aria-hidden="true"></span>
                Writing &amp; Perspectives
              </span>
              <h1 class="display-title">
                Writing on leadership, work, and <em>human behavior</em>
              </h1>
              <p class="lead-copy">
                With a background in journalism and reporting followed by a career in leadership and organizational development, I’ve always been fascinated by human behavior—what shapes our decisions, how we define success, and the seemingly ordinary moments that reveal something extraordinary about us.
              </p>
              <div class="hero-actions">
                <a href="#writing" class="btn btn-primary" data-route="writing">
                  Read the Writing
                  <span aria-hidden="true">&rarr;</span>
                </a>
                <a href="#about" class="btn btn-secondary" data-route="about">
                  About Angie
                </a>
              </div>
              <div class="hero-signature">
                <span><strong>Angie Latif</strong> &middot; Writer &amp; Founder of <a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" class="inline-editorial-link">2PM Suite™</a></span>
              </div>
            </div>

            <div class="hero-art-card">
              <div class="hero-art-frame">
                <img src="assets/editorial-hero.svg" alt="Minimalist architectural and light editorial artwork in midnight indigo and soft mint" />
              </div>
              <div class="hero-art-caption">
                <span>“The pursuit of knowledge begins with curiosity, not certainty.”</span>
              </div>
            </div>
          </div>
        </section>

        <!-- Featured Writing (4 curated articles with bespoke editorial photography) -->
        <section class="section-block section-block--bordered">
          <div class="container">
            <div class="section-header">
              <div class="section-header-left">
                <span class="eyebrow">
                  <span class="eyebrow-dot" aria-hidden="true"></span>
                  Featured Writing
                </span>
                <h2 class="section-heading">Featured articles</h2>
              </div>
              <a href="#writing" class="text-link" data-route="writing">
                Browse all ${DATA.articles.length} articles <span aria-hidden="true">&rarr;</span>
              </a>
            </div>

            <!-- Lead Featured Article with Editorial Photography -->
            <article class="featured-lead-card" data-article-slug="${leadArticle.slug}" tabindex="0" role="button" aria-label="Read ${escapeHtml(leadArticle.title)}">
              <div class="featured-lead-media">
                <img src="${leadArticle.image}" alt="${escapeHtml(leadArticle.imageAlt || leadArticle.title)}" />
              </div>
              <div class="featured-lead-body">
                <div style="display:flex; flex-direction:column; gap:16px;">
                  <div class="essay-meta-row">
                    <span class="category-tag">${escapeHtml(leadCat.name)}</span>
                    <span class="essay-date">${formatMetaDateRead(leadArticle)}</span>
                  </div>
                  <h3 class="essay-title featured-lead-title">${escapeHtml(leadArticle.title)}</h3>
                  <p class="essay-excerpt">${escapeHtml(leadArticle.excerpt)}</p>
                  ${
                    leadArticle.pullQuote
                      ? `<div class="essay-pullquote-mini">“${escapeHtml(leadArticle.pullQuote)}”</div>`
                      : ""
                  }
                </div>
                <div class="essay-card-footer">
                  <span>Featured Article</span>
                  <span class="text-link">Read article <span aria-hidden="true">&rarr;</span></span>
                </div>
              </div>
            </article>

            <!-- Three Additional Featured Articles with Editorial Photography -->
            <div class="featured-trio">
              ${secondaryFeatured
                .map((art) => {
                  const cat = getCategory(art.category);
                  return `
                    <article class="featured-photo-card" data-article-slug="${art.slug}" tabindex="0" role="button" aria-label="Read ${escapeHtml(art.title)}">
                      <div class="featured-card-media">
                        <img src="${art.image}" alt="${escapeHtml(art.imageAlt || art.title)}" />
                      </div>
                      <div class="featured-card-content">
                        <div style="display:flex; flex-direction:column; gap:12px;">
                          <div class="essay-meta-row">
                            <span class="category-tag">${escapeHtml(cat.name)}</span>
                            <span class="essay-date">${formatMetaDateRead(art)}</span>
                          </div>
                          <h3 class="essay-title">${escapeHtml(art.title)}</h3>
                          <p class="essay-excerpt">${escapeHtml(art.excerpt)}</p>
                        </div>
                        <div class="essay-card-footer">
                          <span>${escapeHtml(cat.name)}</span>
                          <span class="text-link">Read article <span aria-hidden="true">&rarr;</span></span>
                        </div>
                      </div>
                    </article>
                  `;
                })
                .join("")}
            </div>

            <!-- Editorial Categories Index -->
            <div class="categories-grid" aria-label="Editorial categories">
              ${DATA.categories
                .map((cat) => {
                  const count = DATA.articles.filter((a) => a.category === cat.id).length;
                  return `
                  <a href="#writing/${cat.id}" class="category-index-card" data-route="writing" data-category="${cat.id}">
                    <span class="category-num">${cat.number} &middot; ${count} ${count === 1 ? "Article" : "Articles"}</span>
                    <h3>${escapeHtml(cat.name)}</h3>
                    <p>${escapeHtml(cat.description)}</p>
                  </a>
                `;
                })
                .join("")}
            </div>
          </div>
        </section>

        <!-- Beyond the Page (Discreet, tasteful introduction to 2PM Suite™) -->
        <section class="section-block" style="padding-bottom: 76px;">
          <div class="container">
            <div class="beyond-band">
              <div>
                <div class="beyond-eyebrow">
                  <span class="eyebrow-dot" style="box-shadow: 0 0 0 3px rgba(151,227,215,0.22);" aria-hidden="true"></span>
                  ${escapeHtml(DATA.beyondThePage.eyebrow)}
                </div>
                <h2 class="beyond-heading">Where ideas meet leadership and practice.</h2>
                <p class="beyond-copy">${escapeHtml(DATA.beyondThePage.copy).replace("2PM Suite™", '<a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" class="inline-editorial-link inline-editorial-link--light">2PM Suite™</a>')}</p>
                <div class="beyond-actions">
                  <a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" class="btn btn-mint">
                    ${escapeHtml(DATA.beyondThePage.cta)}
                    <span aria-hidden="true">&#8599;</span>
                  </a>
                  <a href="#work-with-me" data-route="work-with-me" style="color: var(--accent-mint); font-size: 14px; font-weight: 600;">
                    Work With Me &rarr;
                  </a>
                </div>
              </div>

              <div class="beyond-side-card">
                <a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" class="beyond-logo-row">
                  <div class="beyond-logo-wrap">
                    <img src="assets/2pm-logo.png" alt="2PM Suite™ logo" />
                  </div>
                  <div>
                    <div class="beyond-brand-title">2PM Suite™</div>
                    <div class="beyond-brand-sub">Practice Excellence</div>
                  </div>
                </a>
                <div class="beyond-pillars-list">
                  <div class="beyond-pillar-item">
                    <span class="beyond-pillar-dot" aria-hidden="true"></span>
                    <span>01 &middot; Align Leaders</span>
                  </div>
                  <div class="beyond-pillar-item">
                    <span class="beyond-pillar-dot" aria-hidden="true"></span>
                    <span>02 &middot; Empower Teams</span>
                  </div>
                  <div class="beyond-pillar-item">
                    <span class="beyond-pillar-dot" aria-hidden="true"></span>
                    <span>03 &middot; Drive Results</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  // =========================================================================
  // VIEW: ABOUT ANGIE (Full authentic personal narrative)
  // =========================================================================
  function renderAbout() {
    const formattedParagraphs = DATA.aboutParagraphs
      .map((p) => {
        const safe = escapeHtml(p).replace(
          "{{2PM_LINK}}",
          `<a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" class="inline-editorial-link">2PM Suite™</a>`
        );
        return `<p>${safe}</p>`;
      })
      .join("");

    return `
      <div class="view-section">
        <section class="page-hero">
          <div class="container">
            <div class="breadcrumb">
              <a href="#home" data-route="home">Home</a>
              <span>/</span>
              <span>About</span>
            </div>
            <h1 class="display-title">About <em>Angie</em></h1>
            <p class="lead-copy" style="max-width: 58ch; margin-top: 16px;">
              Experience, perspective, curiosity about human behavior, and what inspires my writing.
            </p>
          </div>
        </section>

        <section class="container about-grid">
          <div>
            <div class="about-prose">
              ${formattedParagraphs}
            </div>

            <div style="margin-top: 40px; padding-top: 32px; border-top: 1px solid var(--border-light); display: flex; flex-wrap: wrap; gap: 14px; align-items: center;">
              <a href="#writing" class="btn btn-primary" data-route="writing">
                Explore the Writing &rarr;
              </a>
              <a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">
                Explore 2PM Suite™ &#8599;
              </a>
              <a href="#connect" class="text-link" data-route="connect" style="margin-left: 8px;">
                Start a conversation &rarr;
              </a>
            </div>
          </div>

          <aside class="about-sidebar">
            <div class="about-art-card">
              <img src="assets/angie-latif.jpg" alt="Portrait of Angie Latif" />
              <div class="about-art-note">
                <span>Angie Latif</span>
                <span style="color: var(--accent-teal); font-weight: 600;">Angielatif.com</span>
              </div>
            </div>

            <div class="mint-info-panel">
              <h3>What anchors this space</h3>
              <div class="mint-info-item">
                <h4>Journalism &amp; Leadership</h4>
                <p>A background in journalism and reporting, followed by a career in leadership and organizational development.</p>
              </div>
              <div class="mint-info-item">
                <h4>Beyond the Workplace</h4>
                <p>Writing that examines human nature, our decisions, and the seemingly ordinary moments that reveal something extraordinary about us.</p>
              </div>
              <div class="mint-info-item">
                <h4>Founder of <a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" class="inline-editorial-link">2PM Suite™</a></h4>
                <p>Focused on leadership, team, and business performance. Visit <a href="#work-with-me" data-route="work-with-me" class="inline-editorial-link">Work With Me</a> or <a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" class="inline-editorial-link">2PM Suite™ &#8599;</a>.</p>
              </div>
            </div>
          </aside>
        </section>

        ${"" /* Speaking engagements gallery hidden: renderSpeakingGallery(...) */}
      </div>
    `;
  }

  // =========================================================================
  // VIEW: WRITING ARCHIVE
  // =========================================================================
  function renderWriting(selectedCat = "all") {
    activeCategory = selectedCat || "all";
    const filtered =
      activeCategory === "all"
        ? DATA.articles
        : DATA.articles.filter((a) => a.category === activeCategory);

    const catObj =
      activeCategory === "all" ? null : getCategory(activeCategory);

    return `
      <div class="view-section">
        <section class="page-hero" style="padding-bottom: 0; border-bottom: none;">
          <div class="container">
            <div class="breadcrumb">
              <a href="#home" data-route="home">Home</a>
              <span>/</span>
              <span>Writing</span>
              ${catObj ? `<span>/</span><span>${escapeHtml(catObj.name)}</span>` : ""}
            </div>
            <h1 class="display-title">Writing</h1>
            <p class="lead-copy" style="max-width: 60ch; margin-top: 14px;">
              Articles, observations, and ideas—spanning leadership and business, the experience of work, human behavior, and subjects that simply capture my curiosity.
            </p>

            <!-- Horizontal Tab Bar -->
            <div class="tab-bar" role="tablist" aria-label="Writing categories">
              <button
                type="button"
                class="tab-btn ${activeCategory === "all" ? "is-active" : ""}"
                data-filter="all"
                role="tab"
                aria-selected="${activeCategory === "all"}"
              >
                All Articles (${DATA.articles.length})
              </button>
              ${DATA.categories
                .map((cat) => {
                  const count = DATA.articles.filter((a) => a.category === cat.id).length;
                  return `
                    <button
                      type="button"
                      class="tab-btn ${activeCategory === cat.id ? "is-active" : ""}"
                      data-filter="${cat.id}"
                      role="tab"
                      aria-selected="${activeCategory === cat.id}"
                    >
                      ${escapeHtml(cat.name)} (${count})
                    </button>
                  `;
                })
                .join("")}
            </div>
          </div>
        </section>

        <section class="container">
          ${
            catObj
              ? `
            <div class="category-scope-banner">
              <div>
                <strong>${catObj.number} &middot; ${escapeHtml(catObj.name)}</strong>
                <p>${escapeHtml(catObj.description)}</p>
              </div>
              <span class="category-tag">${filtered.length} ${filtered.length === 1 ? "Article" : "Articles"}</span>
            </div>
          `
              : `
            <div class="category-scope-banner">
              <div>
                <strong>Four Editorial Lenses</strong>
                <p>Select any tab above to read by theme—from leadership in practice to personal perspectives.</p>
              </div>
              <span class="category-tag">${DATA.articles.length} Articles</span>
            </div>
          `
          }

          <div class="articles-grid">
            ${filtered
              .map((art) => {
                const c = getCategory(art.category);
                return `
                  <article class="essay-card" data-article-slug="${art.slug}" tabindex="0" role="button" aria-label="Read ${escapeHtml(art.title)}">
                    <div style="display:flex; flex-direction:column; gap:14px;">
                      <div class="essay-meta-row">
                        <span class="category-tag">${escapeHtml(c.name)}</span>
                        <span class="essay-date">${formatMetaDateRead(art)}</span>
                      </div>
                      <h2 class="essay-title">${escapeHtml(art.title)}</h2>
                      <p class="essay-excerpt">${escapeHtml(art.excerpt)}</p>
                    </div>
                    <div class="essay-card-footer">
                      <span>${art.featured ? "Featured Article" : escapeHtml(c.name)}</span>
                      <span class="text-link">Read article <span aria-hidden="true">&rarr;</span></span>
                    </div>
                  </article>
                `;
              })
              .join("")}
          </div>
        </section>
      </div>
    `;
  }

  // =========================================================================
  // VIEW: SINGLE ARTICLE READER
  // =========================================================================
  function renderArticle(slug) {
    const index = DATA.articles.findIndex((a) => a.slug === slug);
    const article = index >= 0 ? DATA.articles[index] : DATA.articles[0];
    const cat = getCategory(article.category);
    const nextArticle = DATA.articles[(index + 1) % DATA.articles.length];

    // Pick a clean paragraph spot around 42% through the article for the pull quote
    let pullQuoteIndex = -1;
    if (article.pullQuote) {
      const targetIdx = Math.floor(article.body.length * 0.42);
      for (let i = targetIdx; i < article.body.length - 1; i++) {
        const curr = article.body[i];
        const next = article.body[i + 1];
        if (typeof curr === "string" && typeof next === "string") {
          pullQuoteIndex = i;
          break;
        }
      }
      if (pullQuoteIndex === -1) {
        pullQuoteIndex = article.body.findIndex((b) => typeof b === "string");
      }
    }

    const bodyHtml = article.body
      .map((block, idx) => {
        let html = "";
        if (typeof block === "string") {
          html = `<p>${escapeHtml(block)}</p>`;
        } else if (block.type === "h2") {
          html = `<h2 class="article-section-heading">${escapeHtml(block.text)}</h2>`;
        } else if (block.type === "h3") {
          html = `<h3 class="article-subheading">${escapeHtml(block.text)}</h3>`;
        } else if (block.type === "leadin") {
          html = `<p class="article-leadin"><strong>${escapeHtml(block.label)}</strong> ${escapeHtml(block.text)}</p>`;
        } else if (block.type === "takeaway") {
          html = `<div class="article-takeaway"><span class="article-takeaway-label">${escapeHtml(block.label)}</span> ${escapeHtml(block.text)}</div>`;
        } else if (block.type === "sources" && Array.isArray(block.items)) {
          html = `
            <section class="article-sources" aria-label="Sources">
              <h3>Sources</h3>
              <ul>
                ${block.items
                  .map(
                    (s) => `
                    <li>
                      <span class="source-citation">${escapeHtml(s.citation)}</span>
                      <span class="source-pub">${escapeHtml(s.publication)}${s.doi ? ` &middot; DOI: ${escapeHtml(s.doi)}` : ""}</span>
                    </li>
                  `
                  )
                  .join("")}
              </ul>
            </section>
          `;
        }

        if (idx === pullQuoteIndex && article.pullQuote) {
          return `${html}<blockquote class="article-pullquote">“${escapeHtml(article.pullQuote)}”</blockquote>`;
        }
        return html;
      })
      .join("");

    return `
      <div class="view-section">
        <article class="article-shell">
          <div class="container container--narrow">
            <div class="breadcrumb">
              <a href="#writing" data-route="writing">Writing</a>
              <span>/</span>
              <a href="#writing/${cat.id}" data-route="writing" data-category="${cat.id}">${escapeHtml(cat.name)}</a>
            </div>

            <header class="article-header">
              <span class="category-tag">${escapeHtml(cat.name)}</span>
              <h1 class="article-title">${escapeHtml(article.title)}</h1>
              ${article.subtitle ? `<p class="article-subtitle">${escapeHtml(article.subtitle)}</p>` : ""}
              <div class="article-byline">
                <strong style="color: var(--ink-primary);">By Angie Latif</strong>
                ${article.date ? `<span>&middot;</span><span>${escapeHtml(article.date)}</span>` : ""}
                <span>&middot;</span>
                <span>${escapeHtml(article.readTime)}</span>
              </div>
            </header>

            ${
              article.image
                ? `
              <figure class="article-hero-figure">
                <img src="${article.image}" alt="${escapeHtml(article.imageAlt || article.title)}" />
              </figure>
            `
                : ""
            }

            <div class="article-body">
              ${bodyHtml}
            </div>

            <div class="article-footer-box">
              <div style="max-width: 46ch;">
                <div class="eyebrow" style="margin-bottom: 6px;">Beyond the Page</div>
                <p style="margin: 0; font-size: 14.5px; color: var(--ink-body);">
                  Angie Latif is also the founder of <a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" class="inline-editorial-link"><strong>2PM Suite™</strong></a>—a company focused on leadership, team, and business performance.
                </p>
              </div>
              <a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">
                Explore 2PM Suite™ &#8599;
              </a>
            </div>

            <div class="article-nav-next">
              <a href="#writing" class="btn btn-secondary" data-route="writing">
                &larr; Back to Writing
              </a>
              <a href="#article/${nextArticle.slug}" class="text-link" data-article-slug="${nextArticle.slug}">
                Next: ${escapeHtml(nextArticle.title)} &rarr;
              </a>
            </div>
          </div>
        </article>
      </div>
    `;
  }

  // =========================================================================
  // VIEW: WORK WITH ME (Clean Bridge Connecting to 2PM Suite™)
  // =========================================================================
  function renderWorkWithMe() {
    const bridge = DATA.twoPmBridge;

    return `
      <div class="view-section">
        <div class="container">
          <div style="padding-top: 40px;">
            <div class="breadcrumb" style="margin-bottom: 0;">
              <a href="#home" data-route="home">Home</a>
              <span>/</span>
              <span>Work With Me</span>
              <span>/</span>
              <a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer">2PM Suite™ &#8599;</a>
            </div>
          </div>

          <section class="twopm-hero-card">
            <div>
              <span class="beyond-eyebrow" style="margin-bottom: 6px;">
                <span class="eyebrow-dot" style="box-shadow: 0 0 0 3px rgba(151,227,215,0.22);" aria-hidden="true"></span>
                Work With Me &middot; 2PM Suite™
              </span>
              <h1>Leadership, teams, and strategy—aligned for lasting results.</h1>
              <p>
                My executive advisory, facilitation, coaching, and team development work lives at <a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" class="inline-editorial-link inline-editorial-link--light"><strong>2PM Suite™</strong></a>—a structured, business-focused practice built around a simple premise: ${escapeHtml(bridge.premise)}
              </p>
              <div style="display: flex; flex-wrap: wrap; gap: 14px; align-items: center;">
                <a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" class="btn btn-mint">
                  Continue to 2PMSuite.com &#8599;
                </a>
                <a href="#connect" class="btn btn-secondary" data-route="connect" style="background: rgba(255,255,255,0.08); color: #FFFFFF; border-color: rgba(255,255,255,0.22);">
                  Inquire Directly
                </a>
              </div>
            </div>

            <div class="beyond-side-card" style="text-align: left;">
              <a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" class="beyond-logo-row">
                <div class="beyond-logo-wrap" style="width: 56px; height: 56px;">
                  <img src="assets/2pm-logo.png" alt="2PM Suite™ logo" />
                </div>
                <div>
                  <div class="beyond-brand-title" style="font-size: 18px;">2PM Suite™</div>
                  <div class="beyond-brand-sub">${escapeHtml(bridge.slogan)}</div>
                </div>
              </a>
              <p style="margin: 0; font-size: 14px; line-height: 1.65; color: rgba(255,255,255,0.8);">
                <a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" class="inline-editorial-link inline-editorial-link--light"><strong>2pmsuite.com</strong></a> houses our six areas of expertise, executive facilitation, signature programs, and digital platform.
              </p>
            </div>
          </section>

          <!-- Three Core Pillars & Nine Signature Programs -->
          <section style="padding-top: 56px;">
            <div class="section-header" style="margin-bottom: 24px;">
              <div class="section-header-left">
                <span class="eyebrow">
                  <span class="eyebrow-dot" aria-hidden="true"></span>
                  2PM Suite™ Core Programs
                </span>
                <h2 class="section-heading">Three pillars of Practice Excellence</h2>
              </div>
              <a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" class="text-link">
                Explore full programs on 2pmsuite.com &#8599;
              </a>
            </div>

            <div class="twopm-pillars-grid">
              ${bridge.pillars
                .map(
                  (pillar) => `
                  <div class="pillar-card">
                    <span class="pillar-num">${pillar.num}</span>
                    <h3>${escapeHtml(pillar.title)}</h3>
                    <p>${escapeHtml(pillar.summary)}</p>
                    <div class="pillar-programs">
                      <div class="pillar-programs-heading">Signature Programs</div>
                      <ul class="program-list">
                        ${pillar.programs.map((prog) => `<li>${escapeHtml(prog)}</li>`).join("")}
                      </ul>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>
          </section>

          <!-- Our Approach -->
          <section class="approach-strip">
            <span class="eyebrow">
              <span class="eyebrow-dot" aria-hidden="true"></span>
              How Vision Turns Into Action
            </span>
            <h2 class="section-heading" style="margin-top: 8px;">Discover &rarr; Engage &rarr; Develop &rarr; Execute</h2>
            <div class="approach-grid">
              ${bridge.approach
                .map(
                  (item) => `
                  <div class="approach-step">
                    <h4>${escapeHtml(item.step)}</h4>
                    <p>${escapeHtml(item.desc)}</p>
                  </div>
                `
                )
                .join("")}
            </div>
          </section>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // VIEW: THRIVE3 (Full Founding Team Pilot Partnership Page)
  // =========================================================================
  function renderThrive3() {
    const t = DATA.thrive3;

    return `
      <div class="view-section">
        <div class="container">
          <div style="padding-top: 40px;">
            <div class="breadcrumb" style="margin-bottom: 0;">
              <a href="#home" data-route="home">Home</a>
              <span>/</span>
              <span>THRIVE3</span>
            </div>
          </div>

          <!-- THRIVE3 Hero -->
          <section class="thrive-hero">
            <div class="thrive-hero-grid">
              <div>
                <div class="beyond-eyebrow" style="margin-bottom: 4px;">
                  <span class="eyebrow-dot" style="box-shadow: 0 0 0 3px rgba(151,227,215,0.22);" aria-hidden="true"></span>
                  ${escapeHtml(t.partnersLine)}
                </div>
                <h1 class="thrive-wordmark">${escapeHtml(t.title)}</h1>
                <p class="thrive-tagline">${escapeHtml(t.tagline)}</p>
                <div class="thrive-pilot-bar">
                  <strong>${escapeHtml(t.badge)}</strong>
                  <span style="opacity: 0.45;">|</span>
                  <span>${escapeHtml(t.subtitle)}</span>
                </div>
                <p class="thrive-intro">${escapeHtml(t.intro)}</p>
                <div style="display: flex; flex-wrap: wrap; gap: 14px; align-items: center;">
                  <a href="#connect/thrive3" class="btn btn-mint">
                    Inquire About the Founding Pilot &rarr;
                  </a>
                </div>
              </div>

              <div class="thrive-meta-card">
                <div style="font-size: 11.5px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; color: var(--accent-mint);">
                  Pilot Overview
                </div>
                <div class="thrive-meta-stat">
                  <span>Framework</span>
                  <strong>15 Competencies</strong>
                </div>
                <div class="thrive-meta-stat">
                  <span>Focused Priorities</span>
                  <strong>3 Core Pillars</strong>
                </div>
                <div class="thrive-meta-stat">
                  <span>Cohort Capacity</span>
                  <strong>3 Advisory Teams</strong>
                </div>
                <div style="font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: rgba(255,255,255,0.72); padding-top: 4px;">
                  ${escapeHtml(t.limitedNote)}
                </div>
              </div>
            </div>
          </section>

          <!-- One Framework. Three Pillars. Fifteen Competencies. -->
          <section class="section-block section-block--bordered">
            <div class="section-header" style="margin-bottom: 28px;">
              <div class="section-header-left">
                <span class="eyebrow">
                  <span class="eyebrow-dot" aria-hidden="true"></span>
                  ${escapeHtml(t.frameworkHeading)}
                </span>
                <h2 class="section-heading">Built around three integrated pillars</h2>
              </div>
              <span class="category-tag">15 Competencies</span>
            </div>

            <div class="twopm-pillars-grid" style="margin: 0;">
              ${t.pillars
                .map(
                  (pillar) => `
                  <div class="pillar-card">
                    <span class="pillar-num">${pillar.num}</span>
                    <h3>${escapeHtml(pillar.title)}</h3>
                    <ul class="program-list" style="margin-top: 4px;">
                      ${pillar.competencies.map((comp) => `<li>${escapeHtml(comp)}</li>`).join("")}
                    </ul>
                  </div>
                `
                )
                .join("")}
            </div>
          </section>

          <!-- The THRIVE3 Experience | Sample Schedule -->
          <section class="section-block section-block--bordered">
            <div class="section-header" style="margin-bottom: 28px;">
              <div class="section-header-left">
                <span class="eyebrow">
                  <span class="eyebrow-dot" aria-hidden="true"></span>
                  ${escapeHtml(t.scheduleHeading)}
                </span>
                <h2 class="section-heading">A focused 90-day rhythm, built to sustain</h2>
              </div>
            </div>

            <div class="schedule-card">
              ${t.schedule
                .map(
                  (row) => `
                  <div class="schedule-row ${row.highlight ? "schedule-row--highlight" : ""}">
                    <div class="schedule-timing">${escapeHtml(row.timing)}</div>
                    <div class="schedule-details">${escapeHtml(row.details)}</div>
                  </div>
                `
                )
                .join("")}
              <div class="schedule-playbook-note">
                <strong>Living THRIVE3 Performance Playbook:</strong> ${escapeHtml(t.playbookNote)}
              </div>
            </div>
          </section>

          <!-- The People Behind the Partnership -->
          <section class="section-block section-block--bordered">
            <div class="section-header" style="margin-bottom: 12px;">
              <div class="section-header-left">
                <span class="eyebrow">
                  <span class="eyebrow-dot" aria-hidden="true"></span>
                  ${escapeHtml(t.peopleSubheading)}
                </span>
                <h2 class="section-heading">${escapeHtml(t.peopleHeadline)}</h2>
              </div>
            </div>

            <div class="partners-grid">
              ${t.partners
                .map(
                  (person) => `
                  <article class="partner-card">
                    <div class="partner-header">
                      <img src="${person.photo}" alt="${escapeHtml(person.name)}" class="partner-photo" />
                      <div>
                        <h3 class="partner-name">${escapeHtml(person.name)}</h3>
                        <div class="partner-role">${escapeHtml(person.role).replace("2PM Suite™", '<a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" class="inline-editorial-link">2PM Suite™</a>')}</div>
                      </div>
                    </div>
                    <p class="partner-bio">${escapeHtml(person.bio)}</p>
                  </article>
                `
                )
                .join("")}
            </div>
          </section>

          <!-- Why THRIVE3 Works -->
          <section class="section-block">
            <div class="why-thrive-band">
              <span class="eyebrow">
                <span class="eyebrow-dot" aria-hidden="true"></span>
                ${escapeHtml(t.whyHeading)}
              </span>
              <h2 class="section-heading">Practice realities meet human performance.</h2>
              <p class="lead-copy" style="max-width: 72ch;">${escapeHtml(t.whyCopy)}</p>
              <div class="why-thrive-pillars">
                <span>ALIGN LEADERS &bull; EMPOWER TEAMS &bull; DRIVE SOLUTIONS</span>
                <span style="color: var(--ink-primary);">${escapeHtml(t.badge)} | ${escapeHtml(t.limitedNote)}</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // VIEW: LET'S CONNECT
  // =========================================================================
  const TURNSTILE_SITE_KEY = "0x4AAAAAAGjTf-S0KkGEXlfF";
  let isEmailVerified = false;
  let activeTurnstileWidgetId = null;

  function decodeContactEmail() {
    const encoded = [108, 99, 106, 100, 104, 77, 63, 125, 96, 126, 120, 100, 121, 104, 35, 110, 98, 96];
    return encoded.map((code) => String.fromCharCode(code ^ 13)).join("");
  }

  function renderRevealedEmailMarkup(email) {
    const encodedEmail = encodeURIComponent(email);
    return `
      <p style="margin: 0 0 18px; font-family: var(--font-serif); font-size: clamp(1.35rem, 2.4vw, 1.75rem); line-height: 1.3;">
        <a href="mailto:${email}" class="inline-editorial-link" data-email-trigger>${email}</a>
      </p>
      <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center;">
        <a href="mailto:${email}" class="btn btn-primary" data-email-trigger>Email Angie &rarr;</a>
        <button type="button" class="btn btn-secondary" data-copy-email="${email}">Copy email</button>
      </div>
      <p style="margin: 16px 0 0; font-size: 13.5px; color: var(--ink-muted);">
        Or compose in
        <a href="https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=${encodedEmail}" target="_blank" rel="noopener noreferrer" class="inline-editorial-link">Gmail</a>
        &middot;
        <a href="https://outlook.live.com/mail/0/deeplink/compose?to=${encodedEmail}" target="_blank" rel="noopener noreferrer" class="inline-editorial-link">Outlook</a>
      </p>
      <p id="emailFallbackNote" aria-live="polite" style="display: none; margin: 12px 0 0; font-size: 13.5px; color: var(--ink-secondary);">
        No default mail app opened? Use <strong>Gmail</strong>, <strong>Outlook</strong>, or <strong>Copy email</strong> above.
      </p>
    `;
  }

  // Delivers the Connect form to Angie's inbox through FormSubmit.
  // FormSubmit only delivers after the inbox owner clicks "Activate" in the
  // one-time email it sends on the first submission. Until then every request
  // returns success: "false", and the reason is logged to the console below.
  function bindConnectForm(form) {
    const feedback = form.querySelector("#connectFeedback");
    const submitBtn = form.querySelector('button[type="submit"]');
    const submitLabel = submitBtn.textContent;
    const fieldValue = (id) => (form.querySelector(`#${id}`).value || "").trim();

    const showFeedback = (color, text) => {
      feedback.style.color = color;
      feedback.textContent = text;
    };

    form.addEventListener("reset", () => showFeedback("", ""));

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (submitBtn.disabled) return;

      const name = fieldValue("contactName");
      const email = fieldValue("contactEmail");
      const topic = fieldValue("contactTopic");
      const message = fieldValue("contactMessage");

      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
        showFeedback("#A33B4A", "Please fill in your name, a valid email, and a short message.");
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
      showFeedback("var(--ink-muted)", "Sending your note...");

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);

      try {
        const response = await fetch(`https://formsubmit.co/ajax/${decodeContactEmail()}`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            name,
            email,
            topic,
            message,
            _subject: `Angielatif.com Note: ${topic}`,
            _replyto: email,
            _template: "table",
            _honey: fieldValue("contactWebsite")
          }),
          signal: controller.signal
        });
        const result = await response.json().catch(() => null);

        if (!response.ok || !result || String(result.success) !== "true") {
          throw new Error((result && result.message) || `HTTP ${response.status}`);
        }

        form.reset();
        showFeedback("var(--accent-teal)", `Thank you, ${name}. Your note has been sent.`);
      } catch (err) {
        console.error("Connect form delivery failed:", err);
        showFeedback("#A33B4A", "Your note could not be sent. Please try again, or use the email option below.");
      } finally {
        clearTimeout(timer);
        submitBtn.disabled = false;
        submitBtn.textContent = submitLabel;
      }
    });
  }

  function renderConnect() {
    const emailBoxBody = isEmailVerified
      ? renderRevealedEmailMarkup(decodeContactEmail())
      : `
        <p style="margin: 0 0 18px; font-size: 14.5px; color: var(--ink-secondary); line-height: 1.55;">
          Verify you’re human below to reveal Angie’s email address.
        </p>
        <div id="turnstileWidget" style="min-height: 65px;"></div>
        <p id="turnstileError" aria-live="polite" style="display: none; margin: 12px 0 0; font-size: 13.5px; font-weight: 600; color: #b42318;"></p>
      `;

    return `
      <div class="view-section">
        <section class="page-hero">
          <div class="container">
            <div class="breadcrumb">
              <a href="#home" data-route="home">Home</a>
              <span>/</span>
              <span>Let’s Connect</span>
            </div>
            <h1 class="display-title">Let’s <em>Connect</em></h1>
            <p class="lead-copy" style="max-width: 58ch; margin-top: 14px;">
              Whether an article sparked a thought, you’d like to invite me to speak or write, or you want to explore working together through <a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" class="inline-editorial-link">2PM Suite™</a>—I’d love to hear from you.
            </p>
          </div>
        </section>

        <section class="container connect-grid">
          <div class="form-card">
            <h2>Send a note</h2>
            <p class="form-subtitle">Direct, personal, and read personally. No automated sequences.</p>

            <form id="connectForm" novalidate style="margin-top: 24px;">
              <div class="form-group">
                <label class="form-label" for="contactName">Your name</label>
                <input type="text" id="contactName" class="input-field" placeholder="Jordan Taylor" autocomplete="name" required />
              </div>

              <div class="form-group">
                <label class="form-label" for="contactEmail">Email address</label>
                <input type="email" id="contactEmail" class="input-field" placeholder="jordan@organization.com" autocomplete="email" required />
              </div>

              <div class="form-group">
                <label class="form-label" for="contactTopic">What brings you here?</label>
                <select id="contactTopic" class="input-field">
                  <option value="A reflection on something I read">A reflection on something I read</option>
                  <option value="Leadership or team work (2PM Suite™)">Leadership or team work (2PM Suite™)</option>
                  <option value="Speaking, facilitation, or podcast">Speaking, facilitation, or podcast</option>
                  <option value="Writing or editorial collaboration">Writing or editorial collaboration</option>
                  <option value="Something else">Something else</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" for="contactMessage">Message</label>
                <textarea id="contactMessage" class="input-field" placeholder="Share what’s on your mind..." required></textarea>
              </div>

              <div style="position: absolute; left: -9999px;" aria-hidden="true">
                <label for="contactWebsite">Leave this field empty</label>
                <input type="text" id="contactWebsite" tabindex="-1" autocomplete="off" />
              </div>

              <div class="form-actions">
                <button type="reset" class="btn btn-secondary">Clear</button>
                <button type="submit" class="btn btn-primary">Send message</button>
              </div>
              <div class="form-feedback" id="connectFeedback" role="status" aria-live="polite"></div>
            </form>

            <div class="direct-email-box" style="margin-top: 24px; padding: 28px; border-radius: var(--radius-md); background: var(--bg-soft); border: 1px solid var(--border-light);">
              <span class="eyebrow" style="margin-bottom: 10px;">
                <span class="eyebrow-dot" aria-hidden="true"></span>
                Prefer email?
              </span>
              <div id="emailGate">
                ${emailBoxBody}
              </div>
            </div>
          </div>

          <aside class="mint-info-panel">
            <h3>Ways to connect</h3>

            <div class="mint-info-item">
              <h4>Reader notes &amp; dialogue</h4>
              <p>If an article resonated—or challenged an assumption—write back. Some of my favorite ideas begin in thoughtful replies.</p>
            </div>

            <div class="mint-info-item">
              <h4>Executive advisory &amp; teams</h4>
              <p>Looking for leadership alignment, team architecture, or facilitation? Visit <a href="#work-with-me" data-route="work-with-me" class="inline-editorial-link">Work With Me</a> or head directly to <a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" class="inline-editorial-link">2PM Suite™ (2pmsuite.com) &#8599;</a>.</p>
            </div>

            <div class="mint-info-item">
              <h4>Speaking &amp; writing</h4>
              <p>Available for keynotes, fireside conversations, executive roundtables, and guest editorial contributions.</p>
            </div>
          </aside>
        </section>
      </div>
    `;
  }

  // =========================================================================
  // ROUTER & INTERACTIVE HANDLERS
  // =========================================================================
  function bindInteractiveEvents() {
    // Clickable article cards
    appRoot.querySelectorAll("[data-article-slug]").forEach((el) => {
      const openArticle = () => {
        const slug = el.getAttribute("data-article-slug");
        if (slug) {
          window.location.hash = `#article/${slug}`;
        }
      };
      el.addEventListener("click", (e) => {
        e.preventDefault();
        openArticle();
      });
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openArticle();
        }
      });
    });

    // Gallery lightbox triggers
    appRoot.querySelectorAll("[data-lightbox-index]").forEach((el) => {
      const idx = Number(el.getAttribute("data-lightbox-index"));
      el.addEventListener("click", () => openLightbox(idx));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(idx);
        }
      });
    });

    // Category filter tabs on Writing view
    appRoot.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");
        window.location.hash = filter === "all" ? "#writing" : `#writing/${filter}`;
      });
    });

    // Helper to bind copy & mailto fallback handlers inside the revealed email box
    function bindRevealedEmailEvents(container) {
      container.querySelectorAll("[data-copy-email]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const email = btn.getAttribute("data-copy-email");
          if (!email) return;
          const originalText = btn.textContent;
          let copied = false;
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              await navigator.clipboard.writeText(email);
              copied = true;
            }
          } catch {
            // Fallback below
          }
          if (!copied) {
            const tempInput = document.createElement("textarea");
            tempInput.value = email;
            tempInput.setAttribute("readonly", "");
            tempInput.style.position = "fixed";
            tempInput.style.opacity = "0";
            document.body.appendChild(tempInput);
            tempInput.select();
            try {
              copied = document.execCommand("copy");
            } catch {
              copied = false;
            }
            document.body.removeChild(tempInput);
          }
          if (copied) {
            btn.textContent = "Copied ✓";
            setTimeout(() => {
              btn.textContent = originalText;
            }, 2200);
          }
        });
      });

      const fallbackNote = container.querySelector("#emailFallbackNote");
      if (fallbackNote) {
        container.querySelectorAll("[data-email-trigger]").forEach((link) => {
          link.addEventListener("click", () => {
            let didBlur = false;
            const onBlur = () => {
              didBlur = true;
            };
            window.addEventListener("blur", onBlur, { once: true });
            setTimeout(() => {
              window.removeEventListener("blur", onBlur);
              if (!didBlur && document.visibilityState === "visible") {
                fallbackNote.style.display = "block";
              }
            }, 600);
          });
        });
      }
    }

    const connectForm = appRoot.querySelector("#connectForm");
    if (connectForm) bindConnectForm(connectForm);

    const emailGate = appRoot.querySelector("#emailGate");
    if (emailGate) {
      if (isEmailVerified) {
        bindRevealedEmailEvents(emailGate);
      } else {
        const widgetContainer = emailGate.querySelector("#turnstileWidget");
        const errorEl = emailGate.querySelector("#turnstileError");

        const mountTurnstile = () => {
          if (!widgetContainer || !document.body.contains(widgetContainer)) return;
          if (!window.turnstile) return;

          if (activeTurnstileWidgetId !== null) {
            try {
              window.turnstile.remove(activeTurnstileWidgetId);
            } catch {
              // Ignore cleanup errors from previous route
            }
            activeTurnstileWidgetId = null;
          }

          activeTurnstileWidgetId = window.turnstile.render(widgetContainer, {
            sitekey: TURNSTILE_SITE_KEY,
            theme: "light",
            callback: (token) => {
              if (!token) return;
              isEmailVerified = true;
              activeTurnstileWidgetId = null;
              emailGate.innerHTML = renderRevealedEmailMarkup(decodeContactEmail());
              bindRevealedEmailEvents(emailGate);
            },
            "error-callback": () => {
              if (errorEl) {
                errorEl.textContent = "Verification failed to load. Please refresh the page and try again.";
                errorEl.style.display = "block";
              }
            },
            "expired-callback": () => {
              if (errorEl) {
                errorEl.textContent = "Verification expired. Please complete the check again.";
                errorEl.style.display = "block";
              }
            },
          });
        };

        if (window.turnstile) {
          mountTurnstile();
        } else {
          let attempts = 0;
          const timer = setInterval(() => {
            attempts += 1;
            if (window.turnstile) {
              clearInterval(timer);
              mountTurnstile();
            } else if (attempts >= 50) {
              clearInterval(timer);
              if (errorEl && document.body.contains(errorEl)) {
                errorEl.textContent = "Unable to load Cloudflare verification. Please disable content blockers or reload.";
                errorEl.style.display = "block";
              }
            }
          }, 150);
        }
      }
    }
  }

  function renderRoute() {
    closeMobileMenu();
    const rawHash = (window.location.hash || "#home").replace(/^#/, "");
    const parts = rawHash.split("/");
    const route = parts[0] || "home";
    const param = parts[1] || "";

    if (route === "about") {
      setActiveNav("about");
      appRoot.innerHTML = renderAbout();
      document.title = "About Angie — Angie Latif";
    } else if (route === "writing") {
      setActiveNav("writing");
      appRoot.innerHTML = renderWriting(param || "all");
      document.title = "Writing — Angie Latif";
    } else if (route === "article") {
      setActiveNav("article");
      appRoot.innerHTML = renderArticle(param);
      const art = DATA.articles.find((a) => a.slug === param);
      document.title = art ? `${art.title} — Angie Latif` : "Article — Angie Latif";
    // } else if (route === "thrive3") {
    //   setActiveNav("thrive3");
    //   appRoot.innerHTML = renderThrive3();
    //   document.title = "THRIVE3 — Angie Latif + Brian Levenson";
    } else if (route === "work-with-me") {
      setActiveNav("work-with-me");
      appRoot.innerHTML = renderWorkWithMe();
      document.title = "Work With Me · 2PM Suite™ — Angie Latif";
    } else if (route === "connect") {
      setActiveNav("connect");
      appRoot.innerHTML = renderConnect(param);
      document.title = "Let’s Connect — Angie Latif";
    } else {
      setActiveNav("home");
      appRoot.innerHTML = renderHome();
      document.title = "Angie Latif — Writing, Leadership & Human Behavior";
    }

    bindInteractiveEvents();
    window.scrollTo({ top: 0, behavior: "instant" });
    updateReadingProgress();
  }

  window.addEventListener("hashchange", renderRoute);
  renderRoute();
})();
