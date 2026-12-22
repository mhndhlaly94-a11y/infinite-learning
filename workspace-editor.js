const editorLanguages = [
  ["html","HTML","5","#e65c36","html","<!doctype html>\n<html>\n  <body>\n    <h1>Hello, World!</h1>\n  </body>\n</html>"],
  ["python","Python","Py","#3776ab","py","print(\"Hello, World!\")"],
  ["javascript","JavaScript","JS","#b18b09","js","console.log(\"Hello, World!\");"],
  ["java","Java","J","#dc6439","java","public class Main {\n  public static void main(String[] args) {\n    System.out.println(\"Hello, World!\");\n  }\n}"],
  ["mysql","MySQL","SQL","#397fa8","sql","SELECT 'Hello, World!' AS message;"],
  ["c","C","C","#4674ab","c","#include <stdio.h>\n\nint main(void) {\n  printf(\"Hello, World!\\n\");\n  return 0;\n}"],
  ["cpp","C++","C++","#3966a0","cpp","#include <iostream>\n\nint main() {\n  std::cout << \"Hello, World!\" << std::endl;\n}"],
  ["php","PHP","PHP","#686eaa","php","<?php\n echo \"Hello, World!\\n\";"],
  ["csharp","C#","C#","#8050a0","cs","using System;\n\nConsole.WriteLine(\"Hello, World!\");"],
  ["pytorch","PyTorch","Py","#e94c32","py","import torch\n\nprint(torch.tensor([1, 2, 3]))"],
  ["lua","Lua","Lua","#4546a0","lua","print(\"Hello, World!\")"],
  ["plsql","PL/SQL","PL","#c64645","sql","BEGIN\n  DBMS_OUTPUT.PUT_LINE('Hello, World!');\nEND;\n/"],
  ["nodejs","NodeJS","N","#448b48","js","console.log(\"Hello, World!\");"],
  ["mongodb","MongoDB","M","#258b54","js","print(\"Hello, World!\");"],
  ["spring","Spring Boot","S","#619c39","java","import org.springframework.boot.SpringApplication;\nimport org.springframework.boot.autoconfigure.SpringBootApplication;\nimport org.springframework.web.bind.annotation.GetMapping;\nimport org.springframework.web.bind.annotation.RestController;\n\n@SpringBootApplication\n@RestController\npublic class Main {\n  public static void main(String[] args) {\n    SpringApplication.run(Main.class, args);\n  }\n\n  @GetMapping(\"/\")\n  public String hello() {\n    return \"Hello, World!\";\n  }\n}"],
  ["react","React","⚛","#229db7","jsx","import React from 'react';\nimport { createRoot } from 'react-dom/client';\n\nfunction App() {\n  return <h1>Hello, World!</h1>;\n}\n\ncreateRoot(document.getElementById('root')).render(<App />);"],
  ["postgresql","PostgreSQL","PG","#426b94","sql","SELECT 'Hello, World!' AS message;"],
  ["pygame","Pygame","Pg","#597d36","py","import pygame\n\npygame.init()\nprint(\"Hello, World! Pygame is ready.\")\npygame.quit()"]
].map(([id,name,mark,color,extension,source]) => ({id,name,mark,color,extension,source}));

const editorWords = {
  "Code editor":"محرر الأكواد", "Choose a language":"اختر لغة",
  "Select a language to open its editor and run your code.":"اختر لغة لفتح محررها وتشغيل الكود.",
  "Back to languages":"العودة للغات", "Run":"تشغيل", "Stop":"إيقاف",
  "Console":"وحدة النتائج", "Preview":"المعاينة", "Full screen":"ملء الشاشة",
  "Download":"تنزيل", "Clear output":"مسح النتائج", "Reset code":"إعادة ضبط الكود",
  "Reset this code to its starting example?":"إرجاع الكود للمثال الأول؟",
  "Find in code":"بحث في الكود", "Find next":"النتيجة التالية", "Close":"إغلاق",
  "Undo":"تراجع", "Editor options":"خيارات المحرر",
  "Saved locally":"محفوظ محليًا", "Not saved locally":"تعذّر الحفظ محليًا",
  "Running…":"جارٍ التشغيل…", "Stopped.":"تم الإيقاف.", "No output yet. Run your code to see the result.":"لا توجد نتائج بعد. شغّل الكود لعرض النتيجة.",
  "Local runner unavailable. Start editor_server.py and open the site at http://127.0.0.1:8765.":"المشغّل المحلي غير متاح. شغّل editor_server.py وافتح الموقع على http://127.0.0.1:8765.",
  "This runtime is not installed or configured. See EDITOR_SETUP.md.":"هذه اللغة تحتاج تثبيتًا أو إعدادًا محليًا. راجع EDITOR_SETUP.md.",
  "Runtime setup required.":"يلزم إعداد مشغّل هذه اللغة.",
  "Open setup guide":"دليل الإعداد",
  "Run failed":"تعذّر التشغيل", "Code":"الكود", "Ready":"جاهز", "Shortcuts":"الاختصارات",
  "No matches":"لا توجد نتائج", "Exit code":"رمز الخروج"
};
function editorText(key) { return workspaceLanguage === "ar" ? (editorWords[key] || key) : key; }
function editorEscape(value) {
  return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function editorIcon(name) {
  const paths = {
    back:"M19 12H5m6-6-6 6 6 6", play:"m8 5 11 7-11 7Z", stop:"M6 6h12v12H6Z",
    down:"m6 9 6 6 6-6", more:"M12 5h.01M12 12h.01M12 19h.01",
    expand:"M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7",
    download:"M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4",
    clear:"M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7",
    reset:"M4 10a8 8 0 1 1 2 8M4 4v6h6",
    search:"M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm5 12 5 5"
  };
  return '<svg class="editor-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[name] + '"/></svg>';
}
function editorMark(language) {
  const shapes = {
    html:'<path d="m5 3 2 17 5 2 5-2 2-17Z"/><path d="M9 7h6l-1 10-2 1-2-1-.3-3m5-3H9"/>',
    python:'<path d="M12 3c-5 0-5 2-5 5v2h6v1H5c-3 0-3 7 0 7h2v-3c0-2 2-3 4-3h4c2 0 3-2 3-4V6c0-2-2-3-6-3Z"/><path d="M12 21c5 0 5-2 5-5v-2h-6v-1h8c3 0 3-7 0-7h-1"/><circle cx="10" cy="6" r=".8"/>',
    javascript:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M11 8v8c0 2-3 3-5 1m12-8c-4-3-7 2-3 4s4 4 0 4"/>',
    java:'<path d="M5 13h12v3c0 4-12 4-12 0Zm12 1c5-2 5 3 0 3M4 21h15M10 10c-4-3 5-4 2-8m2 9c-2-2 4-4 3-6"/>',
    mysql:'<path d="M3 15c5-9 10-10 16-5l2 1-4 1-3 5-3-3-5 3 2-4Z"/><circle cx="16" cy="10" r=".7"/>',
    c:'<path d="m12 2 9 5v10l-9 5-9-5V7Z"/><path d="M15 8a5 5 0 1 0 0 8"/>',
    cpp:'<path d="m12 2 9 5v10l-9 5-9-5V7Z"/><path d="M13 8a5 5 0 1 0 0 8m2-6v4m-2-2h4m3-2v4m-2-2h4"/>',
    php:'<ellipse cx="12" cy="12" rx="10" ry="6"/><path d="m6 16 2-7h3c3 0 2 5-1 5H7m6 2 2-8m-1 4c5-5 5-1 4 2"/>',
    csharp:'<path d="m12 2 9 5v10l-9 5-9-5V7Z"/><path d="M13 8a5 5 0 1 0 0 8m3-7-1 6m4-6-1 6m-4-4h6m-7 2h6"/>',
    pytorch:'<path d="M14 2c1 5-8 7-8 13a7 7 0 0 0 14 0c0-3-2-5-4-7M14 2l-1 5"/>',
    lua:'<circle cx="11" cy="13" r="8"/><circle cx="19" cy="5" r="3"/><path d="M9 8c-4 5-2 10 3 12"/>',
    plsql:'<rect x="3" y="7" width="18" height="10" rx="5"/><path d="M6 19h12"/>',
    nodejs:'<path d="m12 2 9 5v10l-9 5-9-5V7Z"/><path d="M11 7v8c0 3-3 3-5 1m11-8c-5-2-5 3-1 4s3 4-1 4"/>',
    mongodb:'<path d="M12 2c-7 6-9 13 0 19 9-6 7-13 0-19Zm0 3v17"/>',
    spring:'<path d="M21 3c-3 2-8 1-12 4-8 5-7 14 1 14 7 0 12-8 11-18ZM5 18c4-5 9-7 14-9"/>',
    react:'<ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1.5"/>',
    postgresql:'<path d="M6 5c-4 3-3 11 1 12l3-2v4c0 4 6 3 6-1v-6c5 4 6-4 3-7-3-4-9-3-13 0Zm5 2c4-1 5 2 5 6m-9-4h.1m7 8c2 1 4 0 6-2"/>'
  };
  return shapes[language.id] ? '<svg class="editor-mark-svg" viewBox="0 0 24 24" aria-hidden="true">' +
    shapes[language.id] + '</svg>' : language.mark;
}
const editorStore = "infinite-learning-editor-v2";
const editorBuffers = Object.fromEntries(editorLanguages.map(l => [l.id,l.source]));
try {
  const stored = JSON.parse(localStorage.getItem(editorStore) || "{}");
  for (const l of editorLanguages) if (typeof stored[l.id] === "string") editorBuffers[l.id] = stored[l.id];
  if (!Object.keys(stored).length) {
    const old = JSON.parse(localStorage.getItem("infinite-learning-code-editor-v1") || "{}");
    if (typeof old.html === "string") editorBuffers.html = old.html;
    if (typeof old.js === "string") editorBuffers.javascript = old.js;
  }
} catch {}
const editorHistory = Object.fromEntries(editorLanguages.map(l => [l.id, {values:[editorBuffers[l.id]], index:0}]));
let editorLanguage = null;
let editorPoll = 0;
let editorRunId = null;
let editorGeneration = 0;
let previewWorker = null;
let previewWorkerUrl = null;
const editorApi = location.port === "8765" ? "" : "http://127.0.0.1:8765";
function editorPersist() {
  try { localStorage.setItem(editorStore, JSON.stringify(editorBuffers)); return true; }
  catch { return false; }
}
function disposeWorkspaceEditor() {
  if (previewWorker) { previewWorker.terminate(); previewWorker = null; }
  if (previewWorkerUrl) { URL.revokeObjectURL(previewWorkerUrl); previewWorkerUrl = null; }
  editorGeneration++;
  clearTimeout(editorPoll);
  if (editorRunId) {
    fetch(editorApi + "/api/runs/" + editorRunId + "/stop", {
      method:"POST", headers:{"Content-Type":"application/json"}, body:"{}"
    }).catch(() => {});
    editorRunId = null;
  }
}
function editorHighlight(source) {
  const pattern = /(<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|\/\/[^\n]*|#[^\n]*|--[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b\d+(?:\.\d+)?\b|\b(?:import|from|as|def|class|return|if|else|elif|for|while|in|and|or|not|True|False|None|const|let|var|function|new|public|static|void|int|using|namespace|include|print|console|SELECT|FROM|WHERE|BEGIN|END|AS|INSERT|INTO|VALUES|UPDATE|CREATE|TABLE)\b)/g;
  let result = "", last = 0;
  for (const match of source.matchAll(pattern)) {
    const token = match[0];
    const kind = /^(\/\/|\/\*|#|--|<!--)/.test(token) ? "comment" :
      /^["']/.test(token) ? "string" : /^\d/.test(token) ? "number" : "keyword";
    result += editorEscape(source.slice(last, match.index)) + '<span class="syntax-' + kind + '">' + editorEscape(token) + '</span>';
    last = match.index + token.length;
  }
  return result + editorEscape(source.slice(last)) + "\n";
}
function renderWorkspaceEditor(container) {
  disposeWorkspaceEditor();
  const t = editorText;
  if (!editorLanguage) {
    container.innerHTML = '<section class="editor-home"><header class="editor-intro">' +
      '<p class="design-eyebrow">' + t("Code editor") + '</p><h1>' + t("Choose a language") + '</h1>' +
      '<p>' + t("Select a language to open its editor and run your code.") + '</p></header>' +
      '<div class="editor-language-grid">' + editorLanguages.map(l =>
        '<button type="button" class="editor-language-card" data-editor-language="' + l.id + '" style="--lang-color:' + l.color + '">' +
        '<span class="editor-language-mark" aria-hidden="true">' + editorMark(l) + '</span><strong dir="ltr">' + l.name + '</strong>' +
        '<span class="editor-card-arrow">' + editorIcon("down") + '</span></button>').join("") + '</div></section>';
    container.querySelectorAll("[data-editor-language]").forEach(button => button.addEventListener("click", () => {
      editorLanguage = button.dataset.editorLanguage;
      renderWorkspaceEditor(container);
    }));
    return;
  }
  const language = editorLanguages.find(l => l.id === editorLanguage);
  container.innerHTML = '<section class="editor-workbench">' +
    '<div class="editor-toolbar"><button type="button" class="editor-back">' + editorIcon("back") + '<span>' + t("Back to languages") + '</span></button>' +
    '<label class="editor-language-select"><span class="editor-select-mark" style="--lang-color:' + language.color + '">' + editorMark(language) + '</span>' +
    '<select aria-label="' + t("Choose a language") + '">' + editorLanguages.map(l =>
      '<option value="' + l.id + '"' + (l.id === language.id ? " selected" : "") + '>' + l.name + '</option>').join("") +
    '</select>' + editorIcon("down") + '</label><span class="editor-toolbar-spacer"></span>' +
    '<button type="button" class="editor-run">' + editorIcon("play") + t("Run") + '</button>' +
    '<details class="editor-menu"><summary aria-label="' + t("Editor options") + '">' + editorIcon("more") + '</summary><div class="editor-menu-items">' +
    [["download","Download"],["clear","Clear output"],["reset","Reset code"]].map(([icon,label]) =>
      '<button type="button" data-editor-action="' + icon + '">' + editorIcon(icon) + t(label) + '</button>').join("") +
    '</div></details></div>' +
    '<div class="editor-panes"><section class="editor-source-panel"><div class="editor-panel-header">' +
    '<span class="editor-file-name" dir="ltr">main.' + language.extension + '</span><button class="editor-find-toggle" type="button" title="' + t("Find in code") + '">' + editorIcon("search") + '</button></div>' +
    '<div class="editor-find-bar" hidden><input type="search" placeholder="' + t("Find in code") + '"><button type="button" class="editor-find-next">' + t("Find next") + '</button><button type="button" class="editor-find-close">' + t("Close") + '</button></div>' +
    '<div class="editor-code-area" dir="ltr"><div class="editor-gutter" aria-hidden="true"></div>' +
    '<div class="editor-code-stack"><pre class="editor-highlight" aria-hidden="true"><code></code></pre>' +
    '<textarea class="editor-textarea" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="' + t("Code") + '"></textarea></div></div>' +
    '<div class="editor-status" role="status"></div></section>' +
    '<section class="editor-output-panel"><div class="editor-panel-header"><strong>' + t(language.id === "html" || language.id === "react" ? "Preview" : "Console") + '</strong>' +
    '<button class="editor-fullscreen" type="button" title="' + t("Full screen") + '" aria-label="' + t("Full screen") + '">' + editorIcon("expand") + '</button></div>' +
    '<pre class="editor-output" dir="ltr" aria-live="polite"></pre><iframe class="editor-preview" title="' + t("Preview") + '" sandbox="allow-scripts" hidden></iframe></section></div>' +
    '<div class="editor-runtime-note" hidden><span>' + t("Runtime setup required.") + '</span> <a href="EDITOR_SETUP.md" target="_blank" rel="noopener">' + t("Open setup guide") + '</a></div>' +
    '<div class="editor-shortcuts">Ctrl + Enter · ' + t("Run") + ' &nbsp; / &nbsp; Ctrl + Z · ' + t("Undo") + ' &nbsp; / &nbsp; Ctrl + F · ' + t("Find in code") + '</div></section>';
  const root = container.querySelector(".editor-workbench");
  const input = root.querySelector(".editor-textarea");
  const highlight = root.querySelector(".editor-highlight");
  const gutter = root.querySelector(".editor-gutter");
  const status = root.querySelector(".editor-status");
  const output = root.querySelector(".editor-output");
  const preview = root.querySelector(".editor-preview");
  const runButton = root.querySelector(".editor-run");
  const panel = root.querySelector(".editor-output-panel");
  const menu = root.querySelector(".editor-menu");
  const findBar = root.querySelector(".editor-find-bar");
  const findInput = findBar.querySelector("input");
  const history = editorHistory[language.id];
  if (false && language.id !== "html") {
    fetch(editorApi + "/api/status", {cache:"no-store"}).then(response => response.json()).then(result => {
      if (root.isConnected && !result.runtimes[language.id]) root.querySelector(".editor-runtime-note").hidden = false;
    }).catch(() => {});
  }
  let running = false;
  input.value = editorBuffers[language.id];
  output.textContent = t("No output yet. Run your code to see the result.");
  function draw() {
    highlight.firstElementChild.innerHTML = editorHighlight(input.value);
    gutter.textContent = Array.from({length:input.value.split("\n").length}, (_,i) => i+1).join("\n");
    highlight.scrollTop = input.scrollTop;
    highlight.scrollLeft = input.scrollLeft;
    gutter.scrollTop = input.scrollTop;
  }
  function commit(record = true) {
    editorBuffers[language.id] = input.value;
    if (record && history.values[history.index] !== input.value) {
      history.values.splice(history.index + 1);
      history.values.push(input.value);
      if (history.values.length > 300) history.values.shift();
      history.index = history.values.length - 1;
    }
    status.textContent = t(editorPersist() ? "Saved locally" : "Not saved locally");
    draw();
  }
  function moveHistory(delta) {
    const next = history.index + delta;
    if (next < 0 || next >= history.values.length) return;
    history.index = next;
    input.value = history.values[next];
    commit(false);
  }
  function findNext() {
    const query = findInput.value;
    if (!query) return;
    let index = input.value.toLowerCase().indexOf(query.toLowerCase(), input.selectionEnd);
    if (index < 0) index = input.value.toLowerCase().indexOf(query.toLowerCase());
    if (index < 0) { findInput.setCustomValidity(t("No matches")); findInput.reportValidity(); return; }
    findInput.setCustomValidity("");
    input.focus();
    input.setSelectionRange(index, index + query.length);
  }
  function setRunning(value) {
    running = value;
    runButton.innerHTML = editorIcon(value ? "stop" : "play") + t(value ? "Stop" : "Run");
  }
  function clearOutput() {
    output.textContent = "";
    output.hidden = false;
    preview.hidden = true;
    preview.srcdoc = "";
  }
  async function runCode() {
    if (running) {
      const id = editorRunId;
      disposeWorkspaceEditor();
      setRunning(false);
      output.hidden = false;
      output.textContent += "\n" + t("Stopped.");
      return;
    }
    clearOutput();
    if (language.id === "html") {
      preview.srcdoc = input.value;
      preview.hidden = false;
      output.hidden = true;
      return;
    }
    if (language.id === "javascript") {
      const workerSource = `self.onmessage = async ({data}) => {
        const format = value => { try { return typeof value === "string" ? value : JSON.stringify(value) ?? String(value); } catch { return String(value); } };
        const send = (...values) => self.postMessage(values.map(format).join(" "));
        const console = {log:send, info:send, warn:send, error:send, table:send, debug:send};
        try { await (new Function("console", data))(console); } catch (error) { send(String(error)); }
        self.postMessage({done:true});
      }`;
      const url = URL.createObjectURL(new Blob([workerSource], {type:"text/javascript"}));
      const worker = new Worker(url);
      previewWorker = worker;
      previewWorkerUrl = url;
      const finish = () => { worker.terminate(); URL.revokeObjectURL(url); previewWorker = null; previewWorkerUrl = null; clearTimeout(editorPoll); setRunning(false); };
      setRunning(true);
      output.textContent = "";
      worker.onmessage = ({data}) => { if (data && data.done) finish(); else output.textContent += String(data) + "\n"; };
      worker.onerror = event => { output.textContent += event.message; finish(); };
      editorPoll = setTimeout(() => { output.textContent += "\n" + t("Stopped."); finish(); }, 10000);
      worker.postMessage(input.value);
      return;
    }
    if (["nodejs", "react", "mongodb", "python", "java", "mysql", "c", "cpp", "php", "csharp", "pytorch", "lua", "plsql", "spring", "postgresql", "pygame"].includes(language.id)) {
      output.textContent = workspaceLanguage === "ar" ? "تشغيل هذه اللغة يحتاج إلى المشغّل المحلي في نسخة المشروع." : "This language requires the local project runner.";
      return;
    }
    const generation = ++editorGeneration;
    setRunning(true);
    output.textContent = t("Running…");
    try {
      const response = await fetch(editorApi + "/api/run", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({language:language.id, code:input.value})
      });
      const data = await response.json();
      if (generation !== editorGeneration) {
        if (data.id) fetch(editorApi + "/api/runs/" + data.id + "/stop", {
          method:"POST", headers:{"Content-Type":"application/json"}, body:"{}"
        }).catch(() => {});
        return;
      }
      if (!response.ok) {
        output.textContent = t("This runtime is not installed or configured. See EDITOR_SETUP.md.");
        setRunning(false);
        return;
      }
      editorRunId = data.id;
      async function poll() {
        try {
          const response = await fetch(editorApi + "/api/runs/" + data.id, {cache:"no-store"});
          if (!response.ok) throw new Error("Runner unavailable");
          const result = await response.json();
          if (generation !== editorGeneration) return;
          output.textContent = (result.stdout || "") + (result.stderr || "");
          if (result.done) {
            editorRunId = null;
            setRunning(false);
            if (language.id === "react" && result.bundle) {
              preview.srcdoc = '<!doctype html><html><body><div id="root"></div><script>' +
                result.bundle.replace(/<\/script/gi, "<\\/script") + '</script></body></html>';
              preview.hidden = false;
              output.hidden = true;
            } else if (!output.textContent) {
              output.textContent = result.exitCode === 0 ? t("Ready") : t("Run failed") + " (" + result.exitCode + ")";
            }
            return;
          }
          if (!output.textContent) output.textContent = t("Running…");
          editorPoll = setTimeout(poll, 250);
        } catch {
          if (generation !== editorGeneration) return;
          output.textContent = t("Local runner unavailable. Start editor_server.py and open the site at http://127.0.0.1:8765.");
          editorRunId = null;
          setRunning(false);
        }
      }
      poll();
    } catch {
      if (generation !== editorGeneration) return;
      output.textContent = t("Local runner unavailable. Start editor_server.py and open the site at http://127.0.0.1:8765.");
      setRunning(false);
    }
  }
  root.querySelector(".editor-back").addEventListener("click", () => {
    editorLanguage = null;
    renderWorkspaceEditor(container);
  });
  root.querySelector("select").addEventListener("change", event => {
    editorLanguage = event.target.value;
    renderWorkspaceEditor(container);
  });
  input.addEventListener("input", () => commit());
  input.addEventListener("scroll", draw);
  root.querySelector(".editor-find-toggle").addEventListener("click", () => {
    findBar.hidden = !findBar.hidden;
    if (!findBar.hidden) { findInput.focus(); findInput.select(); }
  });
  root.querySelector(".editor-find-close").addEventListener("click", () => { findBar.hidden = true; input.focus(); });
  root.querySelector(".editor-find-next").addEventListener("click", findNext);
  findInput.addEventListener("input", () => findInput.setCustomValidity(""));
  findInput.addEventListener("keydown", event => {
    if (event.key === "Enter") { event.preventDefault(); findNext(); }
    if (event.key === "Escape") { findBar.hidden = true; input.focus(); }
  });
  root.addEventListener("keydown", event => {
    const mod = event.ctrlKey || event.metaKey;
    if (mod && event.key === "Enter") { event.preventDefault(); runCode(); }
    else if (mod && event.key.toLowerCase() === "s") { event.preventDefault(); commit(false); }
    else if (mod && event.key.toLowerCase() === "f") {
      event.preventDefault(); findBar.hidden = false; findInput.focus(); findInput.select();
    } else if (event.target === input && mod && ["z","y"].includes(event.key.toLowerCase())) {
      event.preventDefault();
      moveHistory(event.key.toLowerCase() === "y" || event.shiftKey ? 1 : -1);
    } else if (event.target === input && event.key === "Tab" && !event.shiftKey) {
      event.preventDefault(); input.setRangeText("  ", input.selectionStart, input.selectionEnd, "end"); commit();
    }
  });
  runButton.addEventListener("click", runCode);
  root.querySelector(".editor-fullscreen").addEventListener("click", async () => {
    try {
      if (document.fullscreenElement === panel) await document.exitFullscreen();
      else await panel.requestFullscreen();
    } catch { panel.classList.toggle("editor-expanded"); }
  });
  root.querySelectorAll("[data-editor-action]").forEach(button => button.addEventListener("click", () => {
    menu.open = false;
    if (button.dataset.editorAction === "clear") { clearOutput(); return; }
    if (button.dataset.editorAction === "reset") {
      if (confirm(t("Reset this code to its starting example?"))) { input.value = language.source; commit(); }
      return;
    }
    const url = URL.createObjectURL(new Blob([input.value], {type:"text/plain;charset=utf-8"}));
    const link = document.createElement("a");
    link.href = url; link.download = "main." + language.extension; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }));
  draw();
}
