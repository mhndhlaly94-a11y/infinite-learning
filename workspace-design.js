function workspaceIcon(name) {
  const paths = {
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
    spark: '<path d="M12 2.5 14.4 9.6 21.5 12 14.4 14.4 12 21.5 9.6 14.4 2.5 12 9.6 9.6Z"/>',
    mai: '<path d="M7.5 8.5C4.5 8.5 3.5 15.5 7.5 15.5c2.2 0 4-3.5 4.5-3.5s2.3 3.5 4.5 3.5c4 0 3-7 0-7-2.2 0-4 3.5-4.5 3.5S9.7 8.5 7.5 8.5Z"/>',
    library: '<rect x="3.5" y="4" width="4" height="14" rx=".7"/><rect x="9" y="4" width="4" height="14" rx=".7"/><rect x="15.3" y="4" width="4" height="14" rx=".7" transform="rotate(-16 17.3 11)"/><rect x="3" y="19.2" width="18" height="1.8" rx=".7"/>',
    book: '<path d="M12 7.5C9.7 5.8 6.7 5.3 3.5 6v12.5c3.2-.7 6.2-.2 8.5 1.5 2.3-1.7 5.3-2.2 8.5-1.5V6c-3.2-.7-6.2-.2-8.5 1.5Zm0 0V20"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 4.5 6 4.5 9s-1.5 6-4.5 9c-3-3-4.5-6-4.5-9S9 6 12 3Z"/>',
    whatsapp: '<path d="M22 12C22 17.5228 17.5228 22 12 22C10.1786 22 8.47087 21.513 7 20.6622L2 21.5L2.83209 16C2.29689 14.7751 2 13.4222 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z"/><path d="M12.9604 13.8683L15.0399 13.4624L17 14.2149V16.0385C17 16.6449 16.4783 17.1073 15.8901 16.9783C14.3671 16.6444 11.5997 15.8043 9.67826 13.8683C7.84859 12.0248 7.22267 9.45734 7.01039 8.04128C6.92535 7.47406 7.3737 7 7.94306 7H9.83707L10.572 8.96888L10.1832 11.0701"/>',
    instagram: '<path d="M12 16C14.2091 16 16 14.2091 16 12C16 9.79086 14.2091 8 12 8C9.79086 8 8 9.79086 8 12C8 14.2091 9.79086 16 12 16Z"/><path d="M3 16V8C3 5.23858 5.23858 3 8 3H16C18.7614 3 21 5.23858 21 8V16C21 18.7614 18.7614 21 16 21H8C5.23858 21 3 18.7614 3 16Z"/><path d="M17.5 6.51L17.51 6.49889"/>',
    tiktok: '<path d="M21 8V16C21 18.7614 18.7614 21 16 21H8C5.23858 21 3 18.7614 3 16V8C3 5.23858 5.23858 3 8 3H16C18.7614 3 21 5.23858 21 8Z"/><path d="M10 12C8.34315 12 7 13.3431 7 15C7 16.6569 8.34315 18 10 18C11.6569 18 13 16.6569 13 15V6C13.3333 7 14.6 9 17 9"/>',
    "facebook-tag": '<path d="M21 8V16C21 18.7614 18.7614 21 16 21H8C5.23858 21 3 18.7614 3 16V8C3 5.23858 5.23858 3 8 3H16C18.7614 3 21 5.23858 21 8Z"/><path d="M11 21C11 18 11 15 11 12C11 9.8125 11.5 8 15 8"/><path d="M9 13H11H15"/>',
    facebook: '<path fill="currentColor" stroke="none" d="M14.5 20v-7h2.4l.4-3h-2.8V8.1c0-.9.3-1.5 1.6-1.5h1.3V4c-.6-.1-1.4-.2-2.4-.2-2.4 0-4 1.5-4 4.2V10H8.4v3H11v7h3.5Z"/>'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true" class="workspace-icon workspace-icon-${name}">${paths[name] || ""}</svg>`;
}

function bookCoverArtwork(book) {
  const themes = {
    Python:"python", "C#":"csharp", "C++":"cpp", "Web Development":"web",
    JavaScript:"javascript", "AI & ML":"ai", Cybersecurity:"security"
  };
  const theme = themes[book.category] || "web";
  return `<span class="book-cover-fallback" data-cover-theme="${theme}" aria-hidden="true">
    <span class="fallback-brand">${w("INFINITE LEARNING")}</span>
    <span class="fallback-title">${bookTitle(book)}</span>
    <svg class="fallback-art" viewBox="0 0 180 130" preserveAspectRatio="xMidYMid slice">
      <g fill="none" stroke="currentColor" stroke-width="1.2">
        ${Array.from({length:9}, (_,i) => `<ellipse cx="105" cy="78" rx="${19+i*7}" ry="${12+i*4.5}" transform="rotate(-28 105 78)" opacity="${.9-i*.055}"/>`).join("")}
        <path d="M-12 112 150 0M4 130 180 8M35 140 190 32" opacity=".45"/>
      </g>
      <g fill="currentColor"><circle cx="62" cy="54" r="2.4"/><circle cx="142" cy="63" r="2"/><circle cx="93" cy="104" r="2"/></g>
    </svg>
  </span>`;
}

function renderSocialLinks() {
  const links = [
    { name: "whatsapp", label: "WhatsApp", href: "https://wa.me/201036821900" },
    { name: "tiktok", label: "TikTok", href: "https://www.tiktok.com/@_8p0q8_?is_from_webapp=1&amp;sender_device=pc" },
    { name: "instagram", label: "Instagram", href: "https://www.instagram.com/_8p0q8_/?hl=ar" },
    { name: "facebook-tag", label: "Facebook", href: "https://www.facebook.com/profile.php?id=100038501903302&amp;locale=ar_AR" }
  ];
  return `<nav class="social-links-row" aria-label="${w("Connect with me")}">
    ${links.map(({ name, label, href }) => `<a class="social-link social-link-${name}" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${label}">${workspaceIcon(name)}</a>`).join("")}
  </nav>`;
}

function renderHomeDashboard(container, books, titleForBook) {
  const selected = ["python-crash-course", "eloquent-js", "hands-on-ml"]
    .map(id => books.find(book => book.id === id)).filter(Boolean);
  container.innerHTML = `<div class="home-dashboard">
    <section class="home-hero">
      <div class="home-hero-copy">
        <h1 dir="ltr"><small>INFINITE</small>LEARNING</h1>
        <p class="home-lead">${w("Explore. Learn. Create.")} ${w("Your space for ideas, technical books, and AI-assisted learning.")}</p>
        <button class="hero-cta" type="button" data-page="about">${w("Learn more")}</button>
      </div>
      <div class="home-hero-art" aria-hidden="true"></div>
    </section>
    <section class="home-countdown-card" data-platform-countdown data-deadline="2027-01-12T04:00:00+02:00" aria-label="${w("Time until platform closure")}">
      <div class="home-countdown-copy">
        <p class="design-eyebrow">${w("PLATFORM DEADLINE")}</p>
        <h2>${w("Time until platform closure")}</h2>
        <p>${w("Expected end: January 12, 2027 at 4:00 AM Cairo time.")}</p>
      </div>
      <div class="home-countdown-units" aria-live="off">
        <span class="home-countdown-unit"><strong data-countdown-days>00</strong><small>${w("days")}</small></span>
        <span class="home-countdown-unit"><strong data-countdown-hours>00</strong><small>${w("hours")}</small></span>
        <span class="home-countdown-unit"><strong data-countdown-minutes>00</strong><small>${w("minutes")}</small></span>
        <span class="home-countdown-unit"><strong data-countdown-seconds>00</strong><small>${w("seconds")}</small></span>
      </div>
    </section>
    <section class="home-learning-guide">
      <div class="design-section-heading">
        <div><p class="design-eyebrow">${w("LEARN WITH AI")}</p><h2>${w("Use AI to learn, not just to finish")}</h2></div>
        <span class="home-guide-mark" aria-hidden="true">${workspaceIcon("spark")}</span>
      </div>
      <p class="home-guide-intro">${w("Treat M.AI like a tutor: ask it to explain, guide your thinking, and review what you tried.")}</p>
      <div class="home-learning-steps">
        <article><span class="home-step-number">01</span><h3>${w("Ask for a hint")}</h3><p>${w("Start with a clue or a question that helps you take the next step.")}</p></article>
        <article><span class="home-step-number">02</span><h3>${w("Try it yourself")}</h3><p>${w("Write the code or solve the problem before asking for the full answer.")}</p></article>
        <article><span class="home-step-number">03</span><h3>${w("Ask for feedback")}</h3><p>${w("Share your attempt and ask M.AI to explain what works and what to improve.")}</p></article>
      </div>
    </section>
    <section class="home-section">
      <div class="design-section-heading"><h2>${w("Sections")}</h2></div>
      <div class="workspace-tool-grid">
        <button class="workspace-tool tool-ai" type="button" data-page="mai">
          <span class="tool-icon">${workspaceIcon("mai")}</span>
          <span class="tool-content">
            <strong>M.AI</strong>
            <span class="tool-description">${w("Ask questions, explore ideas, and work through tasks.")}</span>
          </span>
          <span class="tool-chevron">${workspaceIcon("arrow")}</span>
        </button>
        <button class="workspace-tool tool-library" type="button" data-page="library">
          <span class="tool-icon">${workspaceIcon("library")}</span>
          <span class="tool-content">
            <strong>${w("Library")}</strong>
            <span class="tool-description">${w("Browse your technical books and references.")}</span>
          </span>
          <span class="tool-chevron">${workspaceIcon("arrow")}</span>
        </button>

      </div>
    </section>
    <section class="home-section">
      <div class="design-section-heading">
        <div><p class="design-eyebrow">${w("READING COLLECTION")}</p><h2>${w("From the library")}</h2></div>
        <button class="design-link" type="button" data-page="library">${w("View all books")} ${workspaceIcon("arrow")}</button>
      </div>
      <div class="home-books">
        ${selected.map(book => `<button class="home-book" type="button" data-book-id="${book.id}">
          <span class="preview-cover">${bookCoverArtwork(book)}<img src="book-covers/${book.id}.webp" data-cover-id="${book.id}" alt="" decoding="async" aria-hidden="true"></span>
          <span class="preview-copy"><small>${w(book.category)}</small><strong>${titleForBook(book)}</strong></span>
          ${workspaceIcon("arrow")}
        </button>`).join("")}
      </div>
    </section>
    ${renderSocialLinks()}
  </div>`;
  if (window.homeCountdownTimer) window.clearInterval(window.homeCountdownTimer);
  const countdown = container.querySelector("[data-platform-countdown]");
  const deadline = Date.parse(countdown.dataset.deadline);
  const numberFormat = new Intl.NumberFormat(document.documentElement.lang === "ar" ? "ar-EG" : "en-US", { minimumIntegerDigits:2, useGrouping:false });
  const tickCountdown = () => {
    const remaining = Math.max(0, deadline - Date.now());
    const totalSeconds = Math.floor(remaining / 1000);
    const values = {
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60,
    };
    for (const [key, value] of Object.entries(values)) {
      const field = countdown.querySelector(`[data-countdown-${key}]`);
      if (field) field.textContent = numberFormat.format(value);
    }
  };
  tickCountdown();
  window.homeCountdownTimer = window.setInterval(tickCountdown, 1000);
  selected.forEach(book => {
    const canvas = container.querySelector(`[data-cover-id="${book.id}"]`);
    const cover = bookCoverCache.get(book.id);
    if (cover) paintBookCover(book, canvas, cover);
    else if (!coverLoadErrors.has(book.id)) queueBookCover(book);
  });
}
