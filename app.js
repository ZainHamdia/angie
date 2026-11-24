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
    const leadArticle = DATA.articles.find((a) => a.featured && a.lead) || DATA.articles[0];
    const secondaryFeatured = DATA.articles.filter((a) => a.featured && a.slug !== leadArticle.slug);
    const leadCat = getCategory(leadArticle.category);

    return `
      <div class="view-section">
        <!-- Editorial Hero -->
        <section class="hero">
          <div class="container hero-grid">
            <div class="hero-content">
              <span class="eyebrow">
                <span class="eyebrow-dot" aria-hidden="true"></span>
                Personal Essays &amp; Perspectives
              </span>
              <h1 class="display-title">
                Writing on leadership, work, and <em>the human variable</em>.
              </h1>
              <p class="lead-copy">
                I’m Angie Latif. I’ve spent my career working closely with leaders, teams, and organizations—watching how good intentions become real results, and what quietly gets in the way. This is my personal space to write about the professional world, human behavior, and whatever else captures my curiosity.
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
                <span><strong>Angie Latif</strong> &middot; Writer, Advisor &amp; Founder of <a href="#work-with-me" data-route="work-with-me" class="inline-editorial-link">2PM Suite</a></span>
              </div>
            </div>

            <div class="hero-art-card">
              <div class="hero-art-frame">
                <img src="assets/editorial-hero.svg" alt="Minimalist architectural and light editorial artwork in midnight indigo and soft mint" />
              </div>
              <div class="hero-art-caption">
                <span>“Ideas worth sitting with, beyond the noise of the week.”</span>
                <span>Angielatif.com</span>
              </div>
            </div>
          </div>
        </section>

        <!-- Featured Writing (4 curated articles across all 4 categories) -->
        <section class="section-block section-block--bordered">
          <div class="container">
            <div class="section-header">
              <div class="section-header-left">
                <span class="eyebrow">
                  <span class="eyebrow-dot" aria-hidden="true"></span>
                  Featured Writing
                </span>
                <h2 class="section-heading">Selected essays across four lenses</h2>
              </div>
              <a href="#writing" class="text-link" data-route="writing">
                Browse all writing <span aria-hidden="true">&rarr;</span>
              </a>
            </div>

            <div class="featured-layout">
              <!-- Lead Essay -->
              <article class="essay-card essay-card--lead" data-article-slug="${leadArticle.slug}" tabindex="0" role="button" aria-label="Read ${escapeHtml(leadArticle.title)}">
                <div style="display:flex; flex-direction:column; gap:18px;">
                  <div class="essay-meta-row">
                    <span class="category-tag">${escapeHtml(leadCat.name)}</span>
                    <span class="essay-date">${escapeHtml(leadArticle.date)} &middot; ${escapeHtml(leadArticle.readTime)}</span>
                  </div>
                  <h3 class="essay-title">${escapeHtml(leadArticle.title)}</h3>
                  <p class="essay-excerpt">${escapeHtml(leadArticle.excerpt)}</p>
                  <div class="essay-pullquote-mini">
                    “${escapeHtml(leadArticle.pullQuote)}”
                  </div>
                </div>
                <div class="essay-card-footer">
                  <span>Featured Lead Essay</span>
                  <span class="text-link">Read essay <span aria-hidden="true">&rarr;</span></span>
                </div>
              </article>

              <!-- Three Additional Featured Essays (representing the other 3 categories) -->
              <div class="featured-stack">
                ${secondaryFeatured
                  .map((art) => {
                    const cat = getCategory(art.category);
                    return `
                      <article class="essay-card" data-article-slug="${art.slug}" tabindex="0" role="button" aria-label="Read ${escapeHtml(art.title)}">
                        <div class="essay-meta-row">
                          <span class="category-tag">${escapeHtml(cat.name)}</span>
                          <span class="essay-date">${escapeHtml(art.readTime)}</span>
                        </div>
                        <h3 class="essay-title">${escapeHtml(art.title)}</h3>
                        <p class="essay-excerpt">${escapeHtml(art.excerpt)}</p>
                      </article>
                    `;
                  })
                  .join("")}
              </div>
            </div>

            <!-- Editorial Categories Index -->
            <div class="categories-grid" aria-label="Editorial categories">
              ${DATA.categories
                .map(
                  (cat) => `
                  <a href="#writing/${cat.id}" class="category-index-card" data-route="writing" data-category="${cat.id}">
                    <span class="category-num">${cat.number}</span>
                    <h3>${escapeHtml(cat.name)}</h3>
                    <p>${escapeHtml(cat.description)}</p>
                  </a>
                `
                )
                .join("")}
            </div>
          </div>
        </section>

        <!-- Beyond the Page (Discreet, tasteful introduction to 2PM Suite) -->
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
                  <a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" style="color: var(--accent-mint); font-size: 14px; font-weight: 600;">
                    Visit 2pmsuite.com &#8599;
                  </a>
                </div>
              </div>

              <div class="beyond-side-card">
                <div class="beyond-logo-row">
                  <div class="beyond-logo-wrap">
                    <img src="assets/2pm-logo.png" alt="2PM Suite logo" />
                  </div>
                  <div>
                    <div class="beyond-brand-title">2PM Suite</div>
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
                <h2 class="section-heading" style="margin-bottom: 10px;">New essays, quietly delivered.</h2>
                <p style="margin: 0; font-size: 15px; color: var(--ink-body); max-width: 48ch;">
                  No noise, no rigid publishing schedule—just thoughtful essays on leadership, work, and human behavior when something is genuinely worth sharing.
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
          `<a href="#work-with-me" data-route="work-with-me" class="inline-editorial-link">2PM Suite</a>`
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
              Experience, perspective, curiosity about human behavior, and what drives my writing.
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
                Explore 2PM Suite &#8599;
              </a>
              <a href="#connect" class="text-link" data-route="connect" style="margin-left: 8px;">
                Start a conversation &rarr;
              </a>
            </div>
          </div>

          <aside class="about-sidebar">
            <div class="about-art-card">
              <img src="assets/editorial-about.svg" alt="Minimalist study table illustration with linen journal, pen, and ceramic cup" />
              <div class="about-art-note">
                <span>Editorial Study &middot; Personal Portrait Slot</span>
                <span style="color: var(--accent-teal); font-weight: 600;">Angielatif.com</span>
              </div>
            </div>

            <div class="mint-info-panel">
              <h3>What anchors this space</h3>
              <div class="mint-info-item">
                <h4>People &amp; Organizations</h4>
                <p>Years spent across leadership, human capital, organizational development, and practice management roles with executives and growing teams.</p>
              </div>
              <div class="mint-info-item">
                <h4>Beyond the Workplace</h4>
                <p>Writing that examines motivation, confidence, choice, and how we define success—inside and outside the office.</p>
              </div>
              <div class="mint-info-item">
                <h4>Founder of 2PM Suite</h4>
                <p>For structured advisory, executive facilitation, and team development, visit <a href="#work-with-me" data-route="work-with-me" class="inline-editorial-link">Work With Me / 2PM Suite</a>.</p>
              </div>
            </div>
          </aside>
        </section>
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
              Essays, observations, and ideas—spanning the realities of work, the psychology of performance, and subjects that simply capture my curiosity.
            </p>

            <!-- Horizontal Tab Bar (directly inspired by screenshot tab bar) -->
            <div class="tab-bar" role="tablist" aria-label="Writing categories">
              <button
                type="button"
                class="tab-btn ${activeCategory === "all" ? "is-active" : ""}"
                data-filter="all"
                role="tab"
                aria-selected="${activeCategory === "all"}"
              >
                All Essays (${DATA.articles.length})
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
              <span class="category-tag">${filtered.length} ${filtered.length === 1 ? "Essay" : "Essays"}</span>
            </div>
          `
              : `
            <div class="category-scope-banner">
              <div>
                <strong>Four Editorial Lenses</strong>
                <p>Select any tab above to read by theme—from leadership in practice to personal perspectives.</p>
              </div>
              <span class="category-tag">Concept Archive</span>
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
                        <span class="essay-date">${escapeHtml(art.date)} &middot; ${escapeHtml(art.readTime)}</span>
                      </div>
                      <h2 class="essay-title">${escapeHtml(art.title)}</h2>
                      <p class="essay-excerpt">${escapeHtml(art.excerpt)}</p>
                    </div>
                    <div class="essay-card-footer">
                      <span>${escapeHtml(c.name)}</span>
                      <span class="text-link">Read essay <span aria-hidden="true">&rarr;</span></span>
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

    const midpoint = Math.max(1, Math.floor(article.body.length / 2));
    const bodyHtml = article.body
      .map((para, idx) => {
        const pTag = `<p>${escapeHtml(para)}</p>`;
        if (idx === midpoint - 1 && article.pullQuote) {
          return `${pTag}<blockquote class="article-pullquote">“${escapeHtml(article.pullQuote)}”</blockquote>`;
        }
        return pTag;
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
              <p class="article-subtitle">${escapeHtml(article.subtitle)}</p>
              <div class="article-byline">
                <strong style="color: var(--ink-primary);">By Angie Latif</strong>
                <span>&middot;</span>
                <span>${escapeHtml(article.date)}</span>
                <span>&middot;</span>
                <span>${escapeHtml(article.readTime)}</span>
              </div>
            </header>

            <div class="article-body">
              ${bodyHtml}
            </div>

            <div class="article-footer-box">
              <div style="max-width: 46ch;">
                <div class="eyebrow" style="margin-bottom: 6px;">Beyond the Page</div>
                <p style="margin: 0; font-size: 14.5px; color: var(--ink-body);">
                  Angie Latif is also the founder of <strong>2PM Suite</strong>—helping organizations align leadership, empower teams, and drive results.
                </p>
              </div>
              <a href="#work-with-me" class="btn btn-secondary" data-route="work-with-me">
                Explore 2PM Suite &rarr;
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
  // VIEW: WORK WITH ME (Clean Bridge Connecting to 2PM Suite)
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
              <span>2PM Suite</span>
            </div>
          </div>

          <section class="twopm-hero-card">
            <div>
              <span class="beyond-eyebrow" style="margin-bottom: 6px;">
                <span class="eyebrow-dot" style="box-shadow: 0 0 0 3px rgba(151,227,215,0.22);" aria-hidden="true"></span>
                Work With Me &middot; 2PM Suite
              </span>
              <h1>Leadership, teams, and strategy—aligned for lasting results.</h1>
              <p>
                My executive advisory, facilitation, coaching, and team development work lives at <strong>2PM Suite</strong>—a structured, business-focused practice built around a simple premise: ${escapeHtml(bridge.premise)}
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
                  <img src="assets/2pm-logo.png" alt="2PM Suite logo" />
                </div>
                <div>
                  <div class="beyond-brand-title" style="font-size: 18px;">2PM Suite</div>
                  <div class="beyond-brand-sub">${escapeHtml(bridge.slogan)}</div>
                </div>
              </div>
              <p style="margin: 0; font-size: 14px; line-height: 1.65; color: rgba(255,255,255,0.8);">
                Separate from this personal writing space, <strong>2pmsuite.com</strong> houses our six areas of expertise, executive facilitation, signature programs, and digital platform.
              </p>
            </div>
          </section>

          <!-- Three Core Pillars & Nine Signature Programs -->
          <section style="padding-top: 56px;">
            <div class="section-header" style="margin-bottom: 24px;">
              <div class="section-header-left">
                <span class="eyebrow">
                  <span class="eyebrow-dot" aria-hidden="true"></span>
                  2PM Suite Core Programs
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
  // VIEW: LET'S CONNECT (Echoes exact screenshot card + mint panel layout)
  // =========================================================================
  function renderConnect() {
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
              Whether an essay sparked a thought, you’d like to invite me to speak or write, or you want to explore working together through 2PM Suite—I’d love to hear from you.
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
                  <option value="Speaking, facilitation, or podcast">Speaking, facilitation, or podcast</option>
                  <option value="Leadership or team work (2PM Suite)">Leadership or team work (2PM Suite)</option>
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
              <p>If an essay resonated—or challenged an assumption—write back. Some of my favorite ideas begin in thoughtful replies.</p>
            </div>

            <div class="mint-info-item">
              <h4>Executive advisory &amp; teams</h4>
              <p>Looking for leadership alignment, team architecture, or facilitation? Visit <a href="#work-with-me" data-route="work-with-me" class="inline-editorial-link">Work With Me</a> or head directly to <a href="https://2pmsuite.com" target="_blank" rel="noopener noreferrer" class="inline-editorial-link">2pmsuite.com &#8599;</a>.</p>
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
    // Clickable essay cards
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
        feedback.textContent = "Thank you—you’re on the list for new essays from Angielatif.com.";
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
      document.title = art ? `${art.title} — Angie Latif` : "Essay — Angie Latif";
    } else if (route === "work-with-me") {
      setActiveNav("work-with-me");
      appRoot.innerHTML = renderWorkWithMe();
      document.title = "Work With Me · 2PM Suite — Angie Latif";
    } else if (route === "connect") {
      setActiveNav("connect");
      appRoot.innerHTML = renderConnect();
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
