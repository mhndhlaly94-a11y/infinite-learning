function workspaceIcon(name) {
  const paths = {
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
    spark: '<path d="M12 2.5 14.4 9.6 21.5 12 14.4 14.4 12 21.5 9.6 14.4 2.5 12 9.6 9.6Z"/>',
    mai: '<path d="M7.5 8.5C4.5 8.5 3.5 15.5 7.5 15.5c2.2 0 4-3.5 4.5-3.5s2.3 3.5 4.5 3.5c4 0 3-7 0-7-2.2 0-4 3.5-4.5 3.5S9.7 8.5 7.5 8.5Z"/>',
    library: '<rect x="3.5" y="4" width="4" height="14" rx=".7"/><rect x="9" y="4" width="4" height="14" rx=".7"/><rect x="15.3" y="4" width="4" height="14" rx=".7" transform="rotate(-16 17.3 11)"/><rect x="3" y="19.2" width="18" height="1.8" rx=".7"/>',
    book: '<path d="M12 7.5C9.7 5.8 6.7 5.3 3.5 6v12.5c3.2-.7 6.2-.2 8.5 1.5 2.3-1.7 5.3-2.2 8.5-1.5V6c-3.2-.7-6.2-.2-8.5 1.5Zm0 0V20"/>',
    code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 4.5 6 4.5 9s-1.5 6-4.5 9c-3-3-4.5-6-4.5-9S9 6 12 3Z"/>'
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

function renderHomeDashboard(container, books, titleForBook) {
  const selected = ["python-crash-course", "eloquent-js", "hands-on-ml"]
    .map(id => books.find(book => book.id === id)).filter(Boolean);
  container.innerHTML = `<div class="home-dashboard">
    <section class="home-hero">
      <div class="home-hero-copy">
        <p class="design-eyebrow"><span class="eyebrow-line"></span>${w("INFINITE LEARNING")}</p>
        <h1>${w("Explore. Learn. Create.")}</h1>
        <p class="home-lead">${w("Your space for ideas, technical books, and AI-assisted learning.")}</p>
      </div>
      <div class="home-hero-art" aria-hidden="true"></div>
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
        <button class="workspace-tool tool-editor" type="button" data-page="editor">
          <span class="tool-icon">${workspaceIcon("code")}</span>
          <span class="tool-content">
            <strong>${w("Code editor")}</strong>
            <span class="tool-description">${w("Write and preview code in your browser.")}</span>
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
  </div>`;
  selected.forEach(book => {
    const canvas = container.querySelector(`[data-cover-id="${book.id}"]`);
    const cover = bookCoverCache.get(book.id);
    if (cover) paintBookCover(book, canvas, cover);
    else if (!coverLoadErrors.has(book.id)) queueBookCover(book);
  });
}
