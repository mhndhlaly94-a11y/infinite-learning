// Static page URLs also work when opened directly or refreshed on GitHub Pages.
let lastWorkspaceRoute = "";

function workspacePageUrl(page) {
  return new URL(page + ".html", window.location.href);
}

function readWorkspaceRoute() {
  const url = new URL(window.location.href);
  const filename = url.pathname.split("/").pop().toLowerCase();
  const pages = ["home", "library", "mai", "about", "settings"];
  if (filename === "book.html") return { page:"library", bookId:null };
  const page = pages.find(item => filename === item + ".html") || "home";
  return { page, bookId:null };
}

function applyWorkspaceRoute() {
  const key = window.location.pathname + window.location.search;
  if (key === lastWorkspaceRoute) return;
  const route = readWorkspaceRoute();
  const first = !lastWorkspaceRoute;
  lastWorkspaceRoute = key;
  if (first || currentPage !== route.page) renderNavigation(route.page);
  updateWorkspaceTitle(route);
  navItems.forEach(item => {
    if (item.dataset.page === route.page) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });
  if (!first) window.scrollTo(0, 0);
}

function updateWorkspaceTitle(route = readWorkspaceRoute()) {
  document.title = w({home:"Home", library:"Library", mai:"M.AI", about:"About", settings:"Settings"}[route.page])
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
  const book = BOOKS.find(item => item.id === bookId);
  if (!book) return;
  const pdfUrl = new URL("Books/" + encodeURIComponent(book.id) + ".pdf", document.baseURI);
  window.open(pdfUrl.href, "_blank", "noopener,noreferrer");
}

function startWorkspaceRouting() {
  const filename = window.location.pathname.split("/").pop().toLowerCase();
  if (window.location.protocol !== "file:" &&
      ["", "app.html", "index.html", "infinite_learning_sidebar.html"].includes(filename)) {
    window.history.replaceState({infinitePage:true}, "", workspacePageUrl("home"));
  } else if (filename === "book.html") {
    if (window.location.protocol === "file:") window.location.replace(workspacePageUrl("library").href);
    else window.history.replaceState({infinitePage:true}, "", workspacePageUrl("library"));
  }
  window.addEventListener("popstate", applyWorkspaceRoute);
  applyWorkspaceRoute();
}
