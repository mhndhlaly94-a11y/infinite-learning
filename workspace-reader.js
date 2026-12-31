import * as pdfjsLib from "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs";
import { supabase } from "./supabase-client.js?v=1";

pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs";

const $ = (id) => document.getElementById(id);
const sidebar = $("readerSidebar");
const sidebarList = $("readerSidebarList");
const status = $("readerStatus");
const pageInput = $("readerPageNumber");
const pageCount = $("readerPageCount");
const pageScroll = $("readerPageScroll");
const pageHost = $("readerPageHost");
const canvas = $("readerCanvas");
const textLayer = $("readerTextLayer");
const highlightLayer = $("readerHighlightLayer");
const searchInput = $("readerSearch");
const searchStatus = $("readerSearchStatus");
const noteEditor = $("readerNoteEditor");
const noteInput = $("readerNoteInput");
const sidebarToggle = $("readerSidebarToggle");

let activeBook = null;
let activePdfUrl = "";
let pdfDocument = null;
let pageNumber = 1;
let zoom = 1;
let zoomSequence = 0;
let pageTexts = new Map();
let annotations = [];
let activeUser = null;
let renderingTask = null;
let renderSequence = 0;
let searchSequence = 0;
let loadedBookKey = "";

const tr = (en, ar) => document.documentElement.lang === "ar" ? ar : en;
const say = (en, ar) => { if (status) status.textContent = tr(en, ar); };

function localizeReader() {
  const labels = [
    ["readerSidebarToggle", "Contents", "المحتويات"], ["readerTocTab", "Contents", "المحتويات"],
    ["readerAnnotationsTab", "Bookmarks & notes", "العلامات والملاحظات"], ["readerSearch", "", ""],
    ["readerSearchButton", "Search", "بحث"], ["readerNote", "Add note", "إضافة ملاحظة"],
    ["readerSaveNote", "Save note", "حفظ الملاحظة"], ["readerBookmark", "Bookmark", "إشارة مرجعية"],
    ["readerHighlight", "Highlight selection", "تمييز التحديد"], ["readerAskMai", "Ask M.AI", "اسأل M.AI"],
  ];
  for (const [id, en, ar] of labels) {
    const node = $(id);
    if (!node) continue;
    if (id === "readerSearch") { node.placeholder = tr("Find in book", "ابحث داخل الكتاب"); continue; }
    node.textContent = tr(en, ar);
  }
  const pageLabel = document.querySelector(".reader-page-label > span:first-child");
  if (pageLabel) pageLabel.textContent = tr("Page", "صفحة");
  const noteLabel = document.querySelector('label[for="readerNoteInput"]');
  if (noteLabel) noteLabel.textContent = tr("Note for this page", "ملاحظة لهذه الصفحة");
  noteInput.placeholder = tr("Write a private note…", "اكتب ملاحظة خاصة…");
}

async function getPageText(number) {
  if (pageTexts.has(number)) return pageTexts.get(number);
  const page = await pdfDocument.getPage(number);
  const content = await page.getTextContent();
  const text = content.items.map((item) => `${item.str || ""}${item.hasEOL ? "\n" : " "}`).join("").replace(/[ \t]+\n/g, "\n").trim();
  pageTexts.set(number, text);
  return text;
}

function updateContext() {
  if (!activeBook || !pdfDocument) return;
  const text = pageTexts.get(pageNumber) || "";
  const url = new URL(activePdfUrl);
  url.hash = `page=${pageNumber}`;
  window.setActiveBookPageContext?.({
    bookKey: activeBook.id,
    title: activeBookTitle,
    page: pageNumber,
    totalPages: pdfDocument.numPages,
    text,
    url: url.href,
  });
}

let activeBookTitle = "";

async function renderPage(nextPage = pageNumber) {
  if (!pdfDocument) return;
  const target = Math.min(pdfDocument.numPages, Math.max(1, Number(nextPage) | 0));
  const previousPage = pageNumber;
  pageNumber = target;
  if (target !== previousPage) {
    pageScroll.scrollTop = 0;
    pageScroll.scrollLeft = 0;
  }
  pageInput.value = String(target);
  const sequence = ++renderSequence;
  renderingTask?.cancel?.();
  say(tr("Loading page…", "جارٍ تحميل الصفحة…"), tr("جارٍ تحميل الصفحة…", "جارٍ تحميل الصفحة…"));
  const page = await pdfDocument.getPage(target);
  if (sequence !== renderSequence) return;
  const baseViewport = page.getViewport({ scale: 1 });
  const availableWidth = Math.max(240, pageScroll.clientWidth - 48);
  const fitScale = Math.max(.38, Math.min(1.7, availableWidth / baseViewport.width));
  const scale = fitScale * zoom;
  const viewport = page.getViewport({ scale });
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  pageHost.style.width = `${Math.ceil(viewport.width)}px`;
  pageHost.style.height = `${Math.ceil(viewport.height)}px`;
  canvas.width = Math.ceil(viewport.width * pixelRatio);
  canvas.height = Math.ceil(viewport.height * pixelRatio);
  canvas.style.width = `${Math.ceil(viewport.width)}px`;
  canvas.style.height = `${Math.ceil(viewport.height)}px`;
  const context = canvas.getContext("2d", { alpha: false });
  renderingTask = page.render({ canvasContext: context, viewport, transform: pixelRatio === 1 ? null : [pixelRatio, 0, 0, pixelRatio, 0, 0] });
  try { await renderingTask.promise; }
  catch (error) { if (error?.name !== "RenderingCancelledException") throw error; }
  if (sequence !== renderSequence) return;
  textLayer.replaceChildren();
  const textContent = await page.getTextContent();
  const layer = new pdfjsLib.TextLayer({ textContentSource: textContent, container: textLayer, viewport });
  await layer.render();
  if (sequence !== renderSequence) return;
  pageCount.textContent = `${tr("of", "من")} ${pdfDocument.numPages}`;
  $("readerZoomLabel").textContent = `${Math.round(zoom * 100)}%`;
  $("readerPrev").disabled = target <= 1;
  $("readerNext").disabled = target >= pdfDocument.numPages;
  drawHighlights();
  const text = await getPageText(target);
  if (sequence !== renderSequence) return;
  updateContext();
  await saveProgress();
  say(tr("Ready", "جاهز"), tr("جاهز", "جاهز"));
  if (window.matchMedia("(max-width: 850px)").matches) sidebar.hidden = true;
}

async function changeZoom(nextZoom) {
  if (!pdfDocument) return;
  const sequence = ++zoomSequence;
  const oldWidth = pageHost.clientWidth || 1;
  const oldHeight = pageHost.clientHeight || 1;
  const anchorX = Math.min(oldWidth, Math.max(0, pageScroll.scrollLeft + pageScroll.clientWidth / 2 - pageHost.offsetLeft)) / oldWidth;
  const anchorY = Math.min(oldHeight, Math.max(0, pageScroll.scrollTop + pageScroll.clientHeight / 2 - pageHost.offsetTop)) / oldHeight;
  zoom = Math.max(.45, Math.min(3, nextZoom));
  await renderPage(pageNumber);
  if (sequence !== zoomSequence) return;
  pageScroll.scrollLeft = Math.max(0, pageHost.offsetLeft + pageHost.clientWidth * anchorX - pageScroll.clientWidth / 2);
  pageScroll.scrollTop = Math.max(0, pageHost.offsetTop + pageHost.clientHeight * anchorY - pageScroll.clientHeight / 2);
}

function drawHighlights() {
  highlightLayer.replaceChildren();
  const matches = annotations.filter((item) => item.annotation_type === "highlight" && item.page_number === pageNumber);
  for (const annotation of matches) {
    for (const rect of annotation.location?.rects || []) {
      const mark = document.createElement("div");
      mark.className = "reader-highlight-rect";
      mark.dataset.color = annotation.color || "yellow";
      mark.style.left = `${Math.max(0, Number(rect.x) * 100)}%`;
      mark.style.top = `${Math.max(0, Number(rect.y) * 100)}%`;
      mark.style.width = `${Math.max(0, Number(rect.width) * 100)}%`;
      mark.style.height = `${Math.max(0, Number(rect.height) * 100)}%`;
      highlightLayer.append(mark);
    }
  }
}

function storeLocalProgress() {
  if (!activeBook) return;
  try { localStorage.setItem(`mai-reader-progress:${activeBook.id}`, String(pageNumber)); } catch {}
}

async function saveProgress() {
  if (!activeBook || !pdfDocument) return;
  storeLocalProgress();
  if (!activeUser) return;
  const { error } = await supabase.from("mai_book_progress").upsert({
    user_id: activeUser.id,
    book_key: activeBook.id,
    page_number: pageNumber,
    total_pages: pdfDocument.numPages,
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id,book_key" });
  if (error) say(error.message, error.message);
}

function getCachedPage() {
  try { return Number(localStorage.getItem(`mai-reader-progress:${activeBook?.id}`)) || 1; }
  catch { return 1; }
}

async function refreshAnnotations() {
  annotations = [];
  if (!activeBook) return;
  const { data: sessionData } = await supabase.auth.getSession();
  activeUser = sessionData.session?.user || null;
  if (activeUser) {
    const { data, error } = await supabase.from("mai_book_annotations").select("id,book_key,page_number,annotation_type,selected_text,body,color,location,created_at,updated_at").eq("book_key", activeBook.id).order("created_at", { ascending: true });
    if (error) say(error.message, error.message);
    else annotations = data || [];
  }
  drawHighlights();
  renderAnnotations();
}

function renderAnnotations() {
  const shown = annotations.filter((item) => item.annotation_type !== "note" || item.body.trim());
  sidebarList.replaceChildren();
  if (!activeUser) {
    const signIn = document.createElement("button");
    signIn.textContent = tr("Sign in to save bookmarks, highlights, and notes.", "سجّل الدخول لحفظ العلامات والتحديدات والملاحظات.");
    signIn.addEventListener("click", () => window.dispatchEvent(new CustomEvent("open-mai-account")));
    sidebarList.append(signIn);
    return;
  }
  if (!shown.length) {
    const empty = document.createElement("div");
    empty.className = "chat-history-empty";
    empty.textContent = tr("No saved items for this book.", "لا توجد عناصر محفوظة لهذا الكتاب.");
    sidebarList.append(empty);
    return;
  }
  for (const annotation of shown) {
    const row = document.createElement("div");
    row.className = "reader-annotation-row";
    const open = document.createElement("button");
    open.type = "button";
    const snippet = annotation.annotation_type === "bookmark" ? tr("Bookmark", "إشارة مرجعية") : annotation.annotation_type === "note" ? annotation.body : annotation.selected_text;
    const prefix = annotation.annotation_type === "bookmark" ? "🔖 " : annotation.annotation_type === "note" ? "✎ " : "🟨 ";
    open.innerHTML = "";
    const label = document.createElement("span");
    label.textContent = `${prefix}${snippet || tr("Page", "صفحة")} · ${annotation.page_number}`;
    open.append(label);
    open.addEventListener("click", () => {
      pageScroll.scrollTop = 0;
      renderPage(annotation.page_number);
      if (annotation.annotation_type === "note") {
        noteEditor.hidden = false;
        noteEditor.dataset.annotationId = annotation.id;
        noteInput.value = annotation.body;
      }
    });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = tr("Remove", "حذف");
    remove.setAttribute("aria-label", `${tr("Remove", "حذف")} ${snippet}`);
    remove.addEventListener("click", () => deleteAnnotation(annotation));
    row.append(open, remove);
    sidebarList.append(row);
  }
}

async function createAnnotation(annotation) {
  if (!activeUser) {
    window.dispatchEvent(new CustomEvent("open-mai-account"));
    say(tr("Sign in first to save this item.", "سجّل الدخول أولًا لحفظ هذا العنصر."), tr("سجّل الدخول أولًا لحفظ هذا العنصر.", "سجّل الدخول أولًا لحفظ هذا العنصر."));
    return null;
  }
  const { data, error } = await supabase.from("mai_book_annotations").insert({
    user_id: activeUser.id,
    book_key: activeBook.id,
    page_number: pageNumber,
    annotation_type: annotation.annotation_type,
    selected_text: annotation.selected_text || "",
    body: annotation.body || "",
    color: annotation.color || "yellow",
    location: annotation.location || {},
  }).select("id,book_key,page_number,annotation_type,selected_text,body,color,location,created_at,updated_at").single();
  if (error) { say(error.message, error.message); return null; }
  annotations.push(data);
  renderAnnotations();
  drawHighlights();
  return data;
}

async function deleteAnnotation(annotation) {
  if (!window.confirm(tr("Remove this saved item?", "هل تريد حذف هذا العنصر المحفوظ؟"))) return;
  const { error } = await supabase.from("mai_book_annotations").delete().eq("id", annotation.id);
  if (error) { say(error.message, error.message); return; }
  annotations = annotations.filter((item) => item.id !== annotation.id);
  renderAnnotations();
  drawHighlights();
}

async function toggleBookmark() {
  const existing = annotations.find((item) => item.annotation_type === "bookmark" && item.page_number === pageNumber);
  if (existing) return deleteAnnotation(existing);
  await createAnnotation({ annotation_type: "bookmark", body: "Bookmark" });
}

function selectionLocation(selection) {
  if (!selection?.rangeCount) return null;
  const range = selection.getRangeAt(0);
  if (!textLayer.contains(range.startContainer) || !textLayer.contains(range.endContainer)) return null;
  const bounds = pageHost.getBoundingClientRect();
  const rects = Array.from(range.getClientRects()).filter((rect) => rect.width > 0 && rect.height > 0).map((rect) => ({
    x: (rect.left - bounds.left) / bounds.width,
    y: (rect.top - bounds.top) / bounds.height,
    width: rect.width / bounds.width,
    height: rect.height / bounds.height,
  }));
  return rects.length ? { rects } : null;
}

async function saveHighlight() {
  const selection = window.getSelection();
  const selectedText = selection?.toString().trim() || "";
  const location = selectionLocation(selection);
  if (!selectedText || !location) {
    say(tr("Select text on the page, then choose Highlight selection.", "حدّد نصًا في الصفحة ثم اختر تمييز التحديد."), tr("حدّد نصًا في الصفحة ثم اختر تمييز التحديد.", "حدّد نصًا في الصفحة ثم اختر تمييز التحديد."));
    return;
  }
  const annotation = await createAnnotation({ annotation_type: "highlight", selected_text: selectedText.slice(0, 5000), location });
  if (annotation) selection.removeAllRanges();
}

async function saveNote() {
  const body = noteInput.value.trim();
  if (!body) { say(tr("Write a note first.", "اكتب الملاحظة أولًا."), tr("اكتب الملاحظة أولًا.", "اكتب الملاحظة أولًا.")); return; }
  const annotationId = noteEditor.dataset.annotationId;
  if (annotationId) {
    const { data, error } = await supabase.from("mai_book_annotations").update({ body, updated_at: new Date().toISOString() }).eq("id", annotationId).select("id,book_key,page_number,annotation_type,selected_text,body,color,location,created_at,updated_at").single();
    if (error) { say(error.message, error.message); return; }
    annotations = annotations.map((item) => item.id === annotationId ? data : item);
  } else if (await createAnnotation({ annotation_type: "note", body }) == null) return;
  noteEditor.dataset.annotationId = "";
  noteEditor.hidden = true;
  noteInput.value = "";
  renderAnnotations();
  say(tr("Note saved.", "تم حفظ الملاحظة."), tr("تم حفظ الملاحظة.", "تم حفظ الملاحظة."));
}

async function showContents() {
  if (!pdfDocument) return;
  const outline = await pdfDocument.getOutline();
  sidebarList.replaceChildren();
  if (!outline?.length) {
    const empty = document.createElement("div");
    empty.className = "chat-history-empty";
    empty.textContent = tr("This PDF has no table of contents.", "لا يحتوي ملف PDF على فهرس." );
    sidebarList.append(empty);
    return;
  }
  const addItems = async (items, depth = 0) => {
    for (const item of items) {
      const button = document.createElement("button");
      button.className = "reader-outline-row";
      button.style.setProperty("--depth", depth);
      button.type = "button";
      button.textContent = item.title || tr("Untitled section", "قسم بلا عنوان");
      button.addEventListener("click", async () => {
        try {
          let destination = item.dest;
          if (typeof destination === "string") destination = await pdfDocument.getDestination(destination);
          const ref = Array.isArray(destination) ? destination[0] : null;
          const target = ref ? await pdfDocument.getPageIndex(ref) + 1 : 1;
          await renderPage(target);
          sidebar.hidden = window.matchMedia("(max-width: 850px)").matches;
        } catch { say(tr("Could not open this section.", "تعذّر فتح هذا القسم."), tr("تعذّر فتح هذا القسم.", "تعذّر فتح هذا القسم.")); }
      });
      sidebarList.append(button);
      if (item.items?.length) await addItems(item.items, depth + 1);
    }
  };
  await addItems(outline);
}

async function searchBook() {
  if (!pdfDocument) return;
  const query = searchInput.value.trim().toLowerCase();
  const sequence = ++searchSequence;
  if (!query) { searchStatus.textContent = ""; await showContents(); return; }
  sidebarList.replaceChildren();
  searchStatus.textContent = tr("Searching pages…", "جارٍ البحث في الصفحات…");
  const matches = [];
  let nextPage = 1;
  const workers = Array.from({ length: Math.min(4, pdfDocument.numPages) }, async () => {
    while (nextPage <= pdfDocument.numPages && sequence === searchSequence) {
      const current = nextPage++;
      const pageText = await getPageText(current);
      if (pageText.toLowerCase().includes(query)) matches.push({ page: current, snippet: pageText.slice(Math.max(0, pageText.toLowerCase().indexOf(query) - 70), pageText.toLowerCase().indexOf(query) + query.length + 120).replace(/\s+/g, " ") });
      searchStatus.textContent = tr(`Checked ${Math.min(current, pdfDocument.numPages)} of ${pdfDocument.numPages} pages…`, `تم فحص ${Math.min(current, pdfDocument.numPages)} من ${pdfDocument.numPages} صفحة…`);
    }
  });
  await Promise.all(workers);
  if (sequence !== searchSequence) return;
  searchStatus.textContent = matches.length ? tr(`${matches.length} matching page(s)`, `${matches.length} صفحة مطابقة`) : tr("No matches found.", "لم يتم العثور على نتائج.");
  for (const match of matches.slice(0, 100)) {
    const button = document.createElement("button");
    button.className = "reader-outline-row";
    button.textContent = `${tr("Page", "صفحة")} ${match.page} · ${match.snippet}`;
    button.addEventListener("click", () => renderPage(match.page));
    sidebarList.append(button);
  }
}

async function loadBookData() {
  const localPage = getCachedPage();
  let startPage = localPage;
  const { data: sessionData } = await supabase.auth.getSession();
  activeUser = sessionData.session?.user || null;
  if (activeUser) {
    const { data: progress, error } = await supabase.from("mai_book_progress").select("page_number").eq("book_key", activeBook.id).maybeSingle();
    if (error) say(error.message, error.message);
    else if (progress?.page_number) startPage = progress.page_number;
  }
  await refreshAnnotations();
  await renderPage(Math.min(startPage, pdfDocument.numPages));
}

async function openBook(book, url, title) {
  localizeReader();
  activeBook = book;
  activeBookTitle = title;
  activePdfUrl = url;
  const isSame = loadedBookKey === book.id && pdfDocument;
  if (isSame) {
    await renderPage(pageNumber);
    return;
  }
  loadedBookKey = book.id;
  pdfDocument?.destroy?.();
  pdfDocument = null;
  pageTexts = new Map();
  annotations = [];
  pageNumber = 1;
  zoom = 1;
  noteEditor.hidden = true;
  pageScroll.scrollTop = 0;
  sidebar.hidden = window.matchMedia("(max-width: 850px)").matches;
  searchStatus.textContent = "";
  say(tr("Opening book…", "جارٍ فتح الكتاب…"), tr("جارٍ فتح الكتاب…", "جارٍ فتح الكتاب…"));
  try {
    const task = pdfjsLib.getDocument({ url, rangeChunkSize: 65536, disableAutoFetch: true, disableStream: false });
    task.onProgress = ({ loaded, total }) => {
      if (total) say(tr(`Loading PDF · ${Math.round(loaded / total * 100)}%`, `تحميل PDF · ${Math.round(loaded / total * 100)}٪`), tr(`تحميل PDF · ${Math.round(loaded / total * 100)}٪`, `تحميل PDF · ${Math.round(loaded / total * 100)}٪`));
    };
    pdfDocument = await task.promise;
    pageInput.max = String(pdfDocument.numPages);
    await showContents();
    await loadBookData();
  } catch (error) {
    say(error?.message || tr("Could not open this PDF.", "تعذّر فتح ملف PDF."), error?.message || tr("تعذّر فتح ملف PDF.", "تعذّر فتح ملف PDF."));
  }
}

function closeBook() {
  renderingTask?.cancel?.();
  pdfDocument?.destroy?.();
  pdfDocument = null;
  loadedBookKey = "";
  activeBook = null;
  activeBookTitle = "";
  activePdfUrl = "";
  window.setActiveBookPageContext?.(null);
}

function openContents() { sidebar.hidden = false; void showContents(); }
$("readerTocTab").addEventListener("click", () => { $("readerTocTab").setAttribute("aria-pressed", "true"); $("readerAnnotationsTab").setAttribute("aria-pressed", "false"); noteEditor.hidden = true; searchInput.value = ""; searchStatus.textContent = ""; void showContents(); });
$("readerAnnotationsTab").addEventListener("click", () => { $("readerTocTab").setAttribute("aria-pressed", "false"); $("readerAnnotationsTab").setAttribute("aria-pressed", "true"); searchInput.value = ""; searchStatus.textContent = ""; renderAnnotations(); });
sidebarToggle.addEventListener("click", () => { sidebar.hidden = !sidebar.hidden; if (!sidebar.hidden) openContents(); });
$("readerPrev").addEventListener("click", () => renderPage(pageNumber - 1));
$("readerNext").addEventListener("click", () => renderPage(pageNumber + 1));
pageInput.addEventListener("change", () => renderPage(Number(pageInput.value)));
$("readerZoomIn").addEventListener("click", () => { void changeZoom(zoom + .15); });
$("readerZoomOut").addEventListener("click", () => { void changeZoom(zoom - .15); });
pageScroll.addEventListener("wheel", (event) => {
  if (!event.ctrlKey || !pdfDocument) return;
  event.preventDefault();
  void changeZoom(zoom + (event.deltaY < 0 ? .1 : -.1));
}, { passive: false });
window.addEventListener("keydown", (event) => {
  if ($("bookReader").hidden || !(event.ctrlKey || event.metaKey)) return;
  if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
  if (["+", "=", "Add", "Numpad_Add"].includes(event.key)) { event.preventDefault(); void changeZoom(zoom + .15); }
  else if (["-", "Subtract", "Numpad_Subtract"].includes(event.key)) { event.preventDefault(); void changeZoom(zoom - .15); }
  else if (event.key === "0") { event.preventDefault(); void changeZoom(1); }
});
$("readerBookmark").addEventListener("click", toggleBookmark);
$("readerHighlight").addEventListener("click", saveHighlight);
$("readerNote").addEventListener("click", () => {
  const existing = annotations.find((item) => item.annotation_type === "note" && item.page_number === pageNumber);
  noteEditor.hidden = !noteEditor.hidden;
  noteEditor.dataset.annotationId = existing?.id || "";
  noteInput.value = existing?.body || "";
  if (!noteEditor.hidden) noteInput.focus();
});
$("readerSaveNote").addEventListener("click", saveNote);
$("readerSearchButton").addEventListener("click", searchBook);
searchInput.addEventListener("keydown", (event) => { if (event.key === "Enter") searchBook(); if (event.key === "Escape") { searchInput.value = ""; searchStatus.textContent = ""; void showContents(); } });
$("readerAskMai").addEventListener("click", () => {
  void getPageText(pageNumber).then((text) => {
    const selection = window.getSelection();
    const selectedText = textLayer.contains(selection?.anchorNode) ? selection.toString().trim() : "";
    window.setActiveBookPageContext?.({ bookKey: activeBook.id, title: activeBookTitle, page: pageNumber, totalPages: pdfDocument.numPages, text: selectedText || text, url: `${activePdfUrl}#page=${pageNumber}` });
    window.openMaiWithCurrentBook?.();
  });
});

window.openWorkspaceBookReader = openBook;
window.closeWorkspaceBookReader = closeBook;
const routedBookId = new URLSearchParams(window.location.search).get("book");
if (routedBookId && !$("bookReader").hidden) {
  const routedUrl = new URL(`Books/${encodeURIComponent(routedBookId)}.pdf`, document.baseURI).href;
  void openBook({ id: routedBookId }, routedUrl, $("readerBookName").textContent || routedBookId);
}
window.addEventListener("mai-language-change", localizeReader);
window.addEventListener("mai-auth-changed", () => { if (activeBook && pdfDocument) void loadBookData(); });
window.addEventListener("resize", () => { if (activeBook && pdfDocument) renderPage(pageNumber); });
supabase.auth.onAuthStateChange((_event, session) => {
  activeUser = session?.user || null;
  if (activeBook && pdfDocument) void loadBookData();
});
