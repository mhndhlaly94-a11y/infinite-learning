// Static page URLs also work when opened directly or refreshed on GitHub Pages.
let lastWorkspaceRoute = "";

function workspacePageUrl(page, bookId) {
  const url = new URL((bookId ? "book" : page) + ".html", window.location.href);
  if (bookId) url.searchParams.set("book", bookId);
  return url;
}

function readWorkspaceRoute() {
  const url = new URL(window.location.href);
  const filename = url.pathname.split("/").pop().toLowerCase();
  const pages = ["home", "library", "mai", "about", "settings"];
  if (filename === "book.html") {
    const id = url.searchParams.get("book");
    return { page:"library", bookId:BOOKS.some(book => book.id === id) ? id : null };
  }
  const page = pages.find(item => filename === item + ".html") || "home";
  return { page, bookId:null };
}

function applyWorkspaceRoute() {
  const key = window.location.pathname + window.location.search;
  if (key === lastWorkspaceRoute) return;
  const route = readWorkspaceRoute();
  const first = !lastWorkspaceRoute;
  const returningFromBook = !bookReader.hidden && !route.bookId;
  lastWorkspaceRoute = key;
  if (!route.bookId && !bookReader.hidden) hideBookReader();
  if (first || currentPage !== route.page) renderNavigation(route.page);
  updateWorkspaceTitle(route);
  navItems.forEach(item => {
    if (item.dataset.page === route.page) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });
  if (route.bookId) showBook(route.bookId);
  if (!first && !route.bookId && !returningFromBook) window.scrollTo(0, 0);
}

function updateWorkspaceTitle(route = readWorkspaceRoute()) {
  document.title = (route.bookId
    ? bookTitle(BOOKS.find(book => book.id === route.bookId))
    : w({home:"Home", library:"Library", mai:"M.AI", about:"About", settings:"Settings"}[route.page]))
    + " · INFINITE LEARNING";
}

function navigateTo(page) {
  const target = ["home", "library", "mai", "about", "settings"].includes(page) ? page : "home";
  const url = workspacePageUrl(target);
  if (window.location.protocol === "file:") {
    window.location.href = url.href;
    return;
  }
  if (window.location.pathname !== url.pathname || window.location.search) {
    window.history.pushState({infinitePage:true}, "", url);
  }
  applyWorkspaceRoute();
}

function openBook(bookId) {
  if (!BOOKS.some(book => book.id === bookId)) return;
  if (currentPage !== "library") navigateTo("library");
  const url = workspacePageUrl("library", bookId);
  if (window.location.protocol === "file:") {
    window.location.href = url.href;
    return;
  }
  window.history.pushState({infiniteBook:true}, "", url);
  applyWorkspaceRoute();
}

function closeBookReader() {
  if (bookReader.hidden) return;
  if (window.history.state?.infiniteBook) {
    window.history.back();
    return;
  }
  const url = workspacePageUrl("library");
  if (window.location.protocol === "file:") {
    window.location.replace(url.href);
    return;
  }
  window.history.replaceState({infinitePage:true}, "", url);
  applyWorkspaceRoute();
}

function startWorkspaceRouting() {
  const filename = window.location.pathname.split("/").pop().toLowerCase();
  if (window.location.protocol !== "file:" &&
      ["", "app.html", "index.html", "infinite_learning_sidebar.html"].includes(filename)) {
    window.history.replaceState({infinitePage:true}, "", workspacePageUrl("home"));
  } else if (filename === "book.html" && !readWorkspaceRoute().bookId &&
             window.location.protocol !== "file:") {
    window.history.replaceState({infinitePage:true}, "", workspacePageUrl("library"));
  } else if (filename === "book.html" && !window.history.state?.infiniteBook &&
             window.location.protocol !== "file:") {
    const bookUrl = window.location.href;
    window.history.replaceState({infinitePage:true}, "", workspacePageUrl("library"));
    window.history.pushState({infiniteBook:true}, "", bookUrl);
  }
  window.addEventListener("popstate", applyWorkspaceRoute);
  applyWorkspaceRoute();
}
