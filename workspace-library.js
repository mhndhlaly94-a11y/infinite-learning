// Library controls keep their selection while navigating within the workspace.
const libraryFilters = { query:"", category:"all", sort:"recommended" };

function escapeLibraryOption(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"})[char]);
}

function sortLibraryBooks(books, order, titleForBook, language) {
  if (order === "recommended") return books.slice();
  const collator = new Intl.Collator(language === "ar" ? "ar" : "en", {numeric:true, sensitivity:"base"});
  const direction = order === "title-desc" ? -1 : 1;
  return books.map((book, index) => ({book, index})).sort((a, b) => {
    const primary = order === "category"
      ? collator.compare(workspaceText(a.book.category, language), workspaceText(b.book.category, language))
      : 0;
    return primary || direction * collator.compare(titleForBook(a.book), titleForBook(b.book)) || a.index - b.index;
  }).map(item => item.book);
}

function renderLibraryPanel() {
  const categories = [...new Set(BOOKS.map(book => book.category))];
  const collator = new Intl.Collator(workspaceLanguage === "ar" ? "ar" : "en", {sensitivity:"base"});
  categories.sort((a, b) => collator.compare(w(a), w(b)));
  pageContent.innerHTML = `
    <div class="library-page">
      <section class="library-hero">
        <div class="library-hero-copy" data-watermark="${w("Books")}">
          <p class="eyebrow">${workspaceIcon("book")} ${w("INFINITE LEARNING")}</p>
          <h1 class="page-heading">${w("Explore the library")}</h1>
          <p class="page-description">${w("Discover technical books on programming, web development, and AI.")}</p>
          <form class="library-hero-search" role="search">
            <label class="library-hero-input">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg>
              <input id="bookSearch" type="search" placeholder="${w("Search titles, topics, or editions...")}" autocomplete="off" aria-label="${w("Search books")}">
            </label>
            <button type="submit">${w("Search")}</button>
          </form>
        </div>
        <div class="library-hero-mobile-art" aria-hidden="true"></div>
      </section>
      <div class="library-collection-heading" id="libraryCollection" tabindex="-1">
        <div><p class="design-eyebrow">${w("YOUR TECHNICAL COLLECTION")}</p><h2>${w("Book collection")}</h2></div>
      </div>
      <section class="library-filter-bar" aria-label="${w("Library filters")}">
        <label><span>${w("Category")}</span>
          <select id="bookCategory">
            <option value="all">${w("All categories")}</option>
            ${categories.map(category => `<option value="${escapeLibraryOption(category)}">${escapeLibraryOption(w(category))} (${BOOKS.filter(book => book.category === category).length})</option>`).join("")}
          </select>
        </label>
        <label><span>${w("Sort by")}</span>
          <select id="bookSort">
            ${[["recommended","Recommended"],["title-asc","Title A–Z"],["title-desc","Title Z–A"],["category","Category"]].map(([value, label]) => `<option value="${value}">${w(label)}</option>`).join("")}
          </select>
        </label>
        <button type="button" id="resetLibraryFilters">${w("Reset filters")}</button>
      </section>
      <div class="library-summary"><span id="bookCount" role="status" aria-atomic="true"></span></div>
      <div class="book-grid" id="bookGrid"></div>
    </div>`;

  const search = document.getElementById("bookSearch");
  const category = document.getElementById("bookCategory");
  const sort = document.getElementById("bookSort");
  const reset = document.getElementById("resetLibraryFilters");
  const grid = document.getElementById("bookGrid");
  search.value = libraryFilters.query;
  category.value = libraryFilters.category;
  sort.value = libraryFilters.sort;
  let lastResults = null;
  let pendingRefresh = 0;
  const refresh = () => {
    if (pendingRefresh) cancelAnimationFrame(pendingRefresh);
    pendingRefresh = 0;
    libraryFilters.query = search.value;
    libraryFilters.category = category.value;
    libraryFilters.sort = sort.value;
    reset.disabled = !search.value.trim() && category.value === "all" && sort.value === "recommended";
    const matches = searchBookIndex(bookSearchIndex, search.value, category.value);
    const books = sortLibraryBooks(matches, sort.value, book => bookTitle(book), workspaceLanguage);
    const signature = books.map(book => book.id).join("|");
    if (signature === lastResults) return;
    lastResults = signature;
    document.getElementById("bookCount").textContent = workspaceLanguage === "ar"
      ? `عرض ${books.length} من ${BOOKS.length} كتابًا` : `Showing ${books.length} of ${BOOKS.length} books`;
    renderBookCards(books);
  };
  const schedule = () => { if (!pendingRefresh) pendingRefresh = requestAnimationFrame(refresh); };
  const clear = () => {
    search.value = "";
    category.value = "all";
    sort.value = "recommended";
    refresh();
  };
  search.addEventListener("input", event => { if (!event.isComposing) schedule(); });
  search.addEventListener("compositionend", schedule);
  search.addEventListener("search", schedule);
  category.addEventListener("change", refresh);
  sort.addEventListener("change", refresh);
  reset.addEventListener("click", clear);
  grid.addEventListener("click", event => {
    if (event.target.closest("[data-clear-book-search]")) { clear(); search.focus(); }
  });
  pageContent.querySelector(".library-hero-search").addEventListener("submit", event => {
    event.preventDefault();
    refresh();
    const heading = document.getElementById("libraryCollection");
    heading.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block:"start"});
    heading.focus({preventScroll:true});
  });
  refresh();
}
