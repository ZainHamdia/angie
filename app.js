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
                Writing on leadership, work, and <em>the human variable</em>.
              </h1>
              <p class="lead-copy">
                I’m Angie Latif. With a background in journalism and reporting followed by a career in leadership and organizational development, I’ve always been fascinated by human behavior—what shapes our decisions, how we define success, and the seemingly ordinary moments that reveal something extraordinary about us.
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
                <span><strong>Angie Latif</strong> &middot; Writer, Advisor &amp; Founder of <a href="#work-with-me" data-route="work-with-me" class="inline-editorial-link">2PM Suite™</a></span>
              </div>
            </div>

            <div class="hero-art-card">
              <div class="hero-art-frame">
                <img src="assets/editorial-hero.svg" alt="Minimalist architectural and light editorial artwork in midnight indigo and soft mint" />
              </div>
              <div class="hero-art-caption">
                <span>“Ideas worth sitting with, beyond the noise.”</span>
                <span>Angielatif.com</span>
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
        <section class="section-block" style="padding-bottom: 44px;">
          <div class="container">
            <div class="beyond-band">
              <div>
                <div class="beyond-eyebrow">
                  <span class="eyebrow-dot" style="box-shadow: 0 0 0 3px rgba(151,227,215,0.22);" aria-hidden="true"></span>
                  ${escapeHtml(DATA.beyondThePage.eyebrow)}
                </div>
                <h2 class="beyond-heading">Where ideas meet leadership and practice.</h2>
                <p class="beyond-copy">${escapeHtml(DATA.beyondThePage.copy)}</p>
                <div class="beyond-actions">
                  <a href="#work-with-me" class="btn btn-mint" data-route="work-with-me">
                    ${escapeHtml(DATA.beyondThePage.cta)}
                    <span aria-hidden="true">&rarr;</span>
                  </a>
                  <a href="#thrive3" data-route="thrive3" style="color: #FFFFFF; font-size: 14px; font-weight: 600; text-decoration: underline; text-decoration-color: var(--accent-mint); text-underline-offset: 4px;">
                    Explore THRIVE3 Pilot &rarr;
                  </a>
                  <a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" style="color: var(--accent-mint); font-size: 14px; font-weight: 600;">
                    Visit 2pmsuite.com &#8599;
                  </a>
                </div>
              </div>

              <div class="beyond-side-card">
                <div class="beyond-logo-row">
                  <div class="beyond-logo-wrap">
                    <img src="assets/2pm-logo.png" alt="2PM Suite™ logo" />
                  </div>
                  <div>
                    <div class="beyond-brand-title">2PM Suite™</div>
                    <div class="beyond-brand-sub">Practice Excellence</div>
                  </div>
                </div>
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

        <!-- Reader Dispatch -->
        <section class="section-block" style="padding-top: 24px;">
          <div class="container">
            <div class="dispatch-card">
              <div>
                <span class="eyebrow" style="margin-bottom: 10px;">
                  <span class="eyebrow-dot" aria-hidden="true"></span>
                  Occasional Notes
                </span>
                <h2 class="section-heading" style="margin-bottom: 10px;">New articles, quietly delivered.</h2>
                <p style="margin: 0; font-size: 15px; color: var(--ink-body); max-width: 48ch;">
                  No noise, no rigid publishing schedule—just thoughtful articles on leadership, work, and human behavior when something is genuinely worth sharing.
                </p>
              </div>
              <div>
                <form class="dispatch-form" id="dispatchForm" novalidate>
                  <input
                    type="email"
                    class="input-field input-field--white"
                    id="dispatchEmail"
                    placeholder="you@example.com"
                    aria-label="Email address"
                    required
                  />
                  <button type="submit" class="btn btn-primary" style="white-space: nowrap;">Subscribe</button>
                </form>
                <div class="form-feedback" id="dispatchFeedback" role="status"></div>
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
          `<a href="#work-with-me" data-route="work-with-me" class="inline-editorial-link">2PM Suite™</a>`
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
              <a href="#work-with-me" class="btn btn-secondary" data-route="work-with-me">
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
                <h4>Founder of 2PM Suite™</h4>
                <p>Focused on leadership, team, and business performance. Visit <a href="#work-with-me" data-route="work-with-me" class="inline-editorial-link">Work With Me / 2PM Suite™</a>.</p>
              </div>
            </div>
          </aside>
        </section>

        ${renderSpeakingGallery(
          "In the Room",
          "Speaking, facilitation, and leadership conversations",
          "Selected moments moderating executive panels, hosting fireside discussions, and speaking with wealth management leaders across the country.",
          false
        )}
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
                  Angie Latif is also the founder of <strong>2PM Suite™</strong>—a company focused on leadership, team, and business performance.
                </p>
              </div>
              <a href="#work-with-me" class="btn btn-secondary" data-route="work-with-me">
                Explore 2PM Suite™ &rarr;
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
              <span>2PM Suite™</span>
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
                My executive advisory, facilitation, coaching, and team development work lives at <strong>2PM Suite™</strong>—a structured, business-focused practice built around a simple premise: ${escapeHtml(bridge.premise)}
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
              <div class="beyond-logo-row">
                <div class="beyond-logo-wrap" style="width: 56px; height: 56px;">
                  <img src="assets/2pm-logo.png" alt="2PM Suite™ logo" />
                </div>
                <div>
                  <div class="beyond-brand-title" style="font-size: 18px;">2PM Suite™</div>
                  <div class="beyond-brand-sub">${escapeHtml(bridge.slogan)}</div>
                </div>
              </div>
              <p style="margin: 0; font-size: 14px; line-height: 1.65; color: rgba(255,255,255,0.8);">
                Separate from this personal writing space, <strong>2pmsuite.com</strong> houses our six areas of expertise, executive facilitation, signature programs, and digital platform.
              </p>
            </div>
          </section>

          <!-- Featured Partnership Callout: THRIVE3 -->
          <section class="thrive-feature-strip">
            <div style="max-width: 62ch;">
              <span class="eyebrow" style="margin-bottom: 6px;">
                <span class="eyebrow-dot" aria-hidden="true"></span>
                Featured Partnership &middot; Founding Team Pilot
              </span>
              <h2 style="font-family: var(--font-serif); font-size: 1.55rem; font-weight: 500; margin: 4px 0 6px; color: var(--ink-primary);">
                THRIVE3 — Angie Latif + Brian Levenson
              </h2>
              <p style="margin: 0; font-size: 14.5px; color: var(--ink-body);">
                A performance partnership for wealth management advisory teams combining practice management, team development, and Strong Skills human-performance expertise. Limited to three advisory teams.
              </p>
            </div>
            <a href="#thrive3" class="btn btn-primary" data-route="thrive3">
              View THRIVE3 Program &rarr;
            </a>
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
                    <ul class="program-list">
                      ${pillar.programs.map((prog) => `<li>${escapeHtml(prog)}</li>`).join("")}
                    </ul>
                  </div>
                `
                )
                .join("")}
            </div>
          </section>

          <!-- Executive Facilitation & Speaking Gallery -->
          ${renderSpeakingGallery(
            "Executive Facilitation",
            "On stage and in the room with senior leaders",
            "From moderating executive panels to leading main-stage sessions and fireside conversations with wealth management teams.",
            true
          )}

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
              <a href="#work-with-me" data-route="work-with-me">Work With Me</a>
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
                  <a href="#work-with-me" class="btn btn-secondary" data-route="work-with-me" style="background: rgba(255,255,255,0.08); color: #FFFFFF; border-color: rgba(255,255,255,0.22);">
                    Explore 2PM Suite™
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
                <div class="thrive-meta-stat">
                  <span>Pilot Investment</span>
                  <strong>(PRICE NEEDED)</strong>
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

          <!-- Founding Pilot Investment -->
          <section class="section-block section-block--bordered">
            <div class="investment-grid">
              <div class="investment-card">
                <span class="eyebrow">
                  <span class="eyebrow-dot" aria-hidden="true"></span>
                  ${escapeHtml(t.investmentHeading)}
                </span>
                <h2 class="section-heading" style="margin-top: 8px;">Pilot &amp; ongoing partnership structure</h2>

                <div class="investment-list">
                  ${t.investments
                    .map(
                      (item) => `
                      <div class="investment-row">
                        <span class="investment-label">${escapeHtml(item.label)}</span>
                        <span class="price-placeholder-pill">${escapeHtml(item.price)}</span>
                      </div>
                    `
                    )
                    .join("")}
                </div>

                <p style="margin: 18px 0 0; font-size: 13.5px; color: var(--ink-muted);">
                  ${escapeHtml(t.investmentFootnote)}
                </p>
              </div>

              <aside class="mint-info-panel">
                <h3>${escapeHtml(t.investmentClosing)}</h3>
                <div class="mint-info-item">
                  <h4>Tailored to your diagnostic</h4>
                  <p>Every full-day, in-person experience is designed directly from your team’s confidential 15-competency assessment and leadership strategic review.</p>
                </div>
                <div class="mint-info-item">
                  <h4>Facilitated together in person</h4>
                  <p>Both Angie Latif and Brian Levenson facilitate every in-person session and co-lead optional monthly Sustain Zoom calls.</p>
                </div>
                <div class="mint-info-item">
                  <h4>Founding Team Pilot</h4>
                  <p>Limited to three advisory teams who also help shape the evolving program through direct feedback.</p>
                </div>
                <a href="#connect/thrive3" class="btn btn-primary" style="margin-top: 4px;">
                  Request Pilot Details &rarr;
                </a>
              </aside>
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
                        <div class="partner-role">${escapeHtml(person.role)}</div>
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
  function renderConnect(presetTopic = "") {
    const isThrivePreset = presetTopic === "thrive3";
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
              Whether an article sparked a thought, you’d like to invite me to speak or write, or you want to explore working together through 2PM Suite™ or THRIVE3—I’d love to hear from you.
            </p>
          </div>
        </section>

        <section class="container connect-grid">
          <div class="form-card">
            <h2>Send a note</h2>
            <p class="form-subtitle">Direct, personal, and read personally. No automated sequences.</p>

            <form id="connectForm" novalidate>
              <div class="form-group">
                <label class="form-label" for="contactName">Your name</label>
                <input type="text" id="contactName" class="input-field" placeholder="Jordan Taylor" required />
              </div>

              <div class="form-group">
                <label class="form-label" for="contactEmail">Email address</label>
                <input type="email" id="contactEmail" class="input-field" placeholder="jordan@organization.com" required />
              </div>

              <div class="form-group">
                <label class="form-label" for="contactTopic">What brings you here?</label>
                <select id="contactTopic" class="input-field">
                  <option value="A reflection on something I read">A reflection on something I read</option>
                  <option value="THRIVE3 Founding Team Pilot" ${isThrivePreset ? "selected" : ""}>THRIVE3 Founding Team Pilot (Angie Latif + Brian Levenson)</option>
                  <option value="Speaking, facilitation, or podcast">Speaking, facilitation, or podcast</option>
                  <option value="Leadership or team work (2PM Suite™)">Leadership or team work (2PM Suite™)</option>
                  <option value="Writing or editorial collaboration">Writing or editorial collaboration</option>
                  <option value="Something else">Something else</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" for="contactMessage">Message</label>
                <textarea id="contactMessage" class="input-field" placeholder="Share what’s on your mind..." required></textarea>
              </div>

              <div class="form-actions">
                <button type="reset" class="btn btn-secondary">Clear</button>
                <button type="submit" class="btn btn-primary">Send message</button>
              </div>
              <div class="form-feedback" id="connectFeedback" role="status"></div>
            </form>
          </div>

          <aside class="mint-info-panel">
            <h3>Ways to connect</h3>

            <div class="mint-info-item">
              <h4>Reader notes &amp; dialogue</h4>
              <p>If an article resonated—or challenged an assumption—write back. Some of my favorite ideas begin in thoughtful replies.</p>
            </div>

            <div class="mint-info-item">
              <h4>THRIVE3 Founding Team Pilot</h4>
              <p>Interested in our 90-day performance partnership for wealth management advisory teams with Brian Levenson? Explore <a href="#thrive3" data-route="thrive3" class="inline-editorial-link">THRIVE3</a> or send a note here.</p>
            </div>

            <div class="mint-info-item">
              <h4>Executive advisory &amp; teams</h4>
              <p>Looking for leadership alignment, team architecture, or facilitation? Visit <a href="#work-with-me" data-route="work-with-me" class="inline-editorial-link">Work With Me / 2PM Suite™</a> or head directly to <a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" class="inline-editorial-link">2pmsuite.com &#8599;</a>.</p>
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

    // Home dispatch newsletter form
    const dispatchForm = document.getElementById("dispatchForm");
    if (dispatchForm) {
      dispatchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const emailInput = document.getElementById("dispatchEmail");
        const feedback = document.getElementById("dispatchFeedback");
        const val = (emailInput.value || "").trim();
        if (!val || !val.includes("@") || !val.includes(".")) {
          feedback.style.color = "#A33B4A";
          feedback.textContent = "Please enter a valid email address.";
          return;
        }
        feedback.style.color = "var(--accent-teal)";
        feedback.textContent = "Thank you—you’re on the list for new articles from Angielatif.com.";
        emailInput.value = "";
      });
    }

    // Contact form
    const connectForm = document.getElementById("connectForm");
    if (connectForm) {
      connectForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = (document.getElementById("contactName").value || "").trim();
        const email = (document.getElementById("contactEmail").value || "").trim();
        const msg = (document.getElementById("contactMessage").value || "").trim();
        const feedback = document.getElementById("connectFeedback");

        if (!name || !email || !email.includes("@") || !msg) {
          feedback.style.color = "#A33B4A";
          feedback.textContent = "Please fill in your name, a valid email, and a short message.";
          return;
        }

        feedback.style.color = "var(--accent-teal)";
        feedback.textContent = `Thank you, ${name}. Your note has been received—Angie will follow up personally.`;
        connectForm.reset();
      });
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
    } else if (route === "thrive3") {
      setActiveNav("thrive3");
      appRoot.innerHTML = renderThrive3();
      document.title = "THRIVE3 — Angie Latif + Brian Levenson";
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
      document.title = "Angie Latif — Writing, Leadership & the Human Variable";
    }

    bindInteractiveEvents();
    window.scrollTo({ top: 0, behavior: "instant" });
    updateReadingProgress();
  }

  window.addEventListener("hashchange", renderRoute);
  renderRoute();
})();
