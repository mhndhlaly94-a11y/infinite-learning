let translate = (key) => key;

export function configureMarkdown(translator) {
  translate = translator;
}

export function refreshMarkdownLanguage() {
  document.querySelectorAll(".code-copy").forEach((button) => {
    button.setAttribute("aria-label", translate("copy"));
    button.title = translate("copy");
    button.querySelector(".code-copy-label").textContent = translate("copy");
    button.classList.remove("copied");
  });
  document.querySelectorAll(".markdown-table-wrap").forEach((table) => {
    table.setAttribute("aria-label", translate("scrollableTable"));
  });
  document.querySelectorAll("summary[data-translation-key]").forEach((summary) => {
    summary.textContent = `${translate(summary.dataset.translationKey)} · ${summary.dataset.count}`;
  });
}

function appendInlineMarkdown(parent, text) {
  const pattern = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\]|\*\*[^*]+?\*\*|__[^_]+?__|`[^`]+`|\*[^*\n]+?\*|_[^_\n]+?_|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > cursor) parent.append(document.createTextNode(text.slice(cursor, match.index)));
    const token = match[0];
    let element;
    if (token.startsWith("$") || token.startsWith("\\(" ) || token.startsWith("\\[")) {
      element = document.createElement("span");
      element.className = "math-source";
      element.textContent = token;
    } else if (token.startsWith("**") || token.startsWith("__")) {
      element = document.createElement("strong");
      element.textContent = token.slice(2, -2);
    } else if (token.startsWith("*") || token.startsWith("_")) {
      element = document.createElement("em");
      element.textContent = token.slice(1, -1);
    } else if (token.startsWith("`")) {
      element = document.createElement("code");
      element.textContent = token.slice(1, -1);
    } else {
      const link = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      element = document.createElement("a");
      element.textContent = link[1];
      element.href = link[2];
      element.target = "_blank";
      element.rel = "noopener noreferrer";
    }
    parent.append(element);
    cursor = match.index + token.length;
  }
  if (cursor < text.length) parent.append(document.createTextNode(text.slice(cursor)));
}

const CODE_LANGUAGE_ALIASES = {
  js: "javascript", jsx: "javascript", ts: "typescript", tsx: "typescript",
  py: "python", sh: "bash", shell: "bash", yml: "yaml", html: "xml", htm: "xml",
  md: "markdown", txt: "plaintext", text: "plaintext", cplusplus: "cpp", "c++": "cpp", "c#": "csharp",
};
const CODE_LANGUAGE_LABELS = {
  bash: "Bash", c: "C", cpp: "C++", csharp: "C#", css: "CSS", html: "HTML",
  javascript: "JavaScript", json: "JSON", markdown: "Markdown", python: "Python",
  sql: "SQL", typescript: "TypeScript", xml: "XML", yaml: "YAML", plaintext: "Code",
};

function normalizeCodeLanguage(language) {
  const normalized = String(language ?? "").trim().toLowerCase();
  return CODE_LANGUAGE_ALIASES[normalized] || normalized;
}

function readableCodeLanguage(language) {
  if (!language) return "Code";
  return CODE_LANGUAGE_LABELS[language] || language.replace(/[-_]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function highlightCode(code, language) {
  const highlighter = window.hljs;
  if (!highlighter) return "";

  if (language && highlighter.getLanguage(language)) {
    code.classList.add(`language-${language}`);
    highlighter.highlightElement(code);
    return language;
  }

  const result = highlighter.highlightAuto(code.textContent);
  code.innerHTML = result.value;
  if (result.language) code.className = `hljs language-${result.language}`;
  return result.language || "";
}

export async function copyCodeText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fall back to the selection-based copy for browsers that deny clipboard access.
    }
  }

  const temporaryInput = document.createElement("textarea");
  temporaryInput.value = text;
  temporaryInput.setAttribute("readonly", "");
  temporaryInput.style.position = "fixed";
  temporaryInput.style.opacity = "0";
  document.body.append(temporaryInput);
  temporaryInput.select();
  const copied = document.execCommand("copy");
  temporaryInput.remove();
  if (!copied) throw new Error("Clipboard copy failed.");
}

function splitMarkdownTableRow(line) {
  let source = line.trim();
  if (source.startsWith("|")) source = source.slice(1);
  if (source.endsWith("|") && !source.endsWith("\\|")) source = source.slice(0, -1);
  const cells = [];
  let cell = "";
  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (character === "\\" && source[index + 1] === "|") {
      cell += "|";
      index += 1;
    } else if (character === "|") {
      cells.push(cell.trim());
      cell = "";
    } else {
      cell += character;
    }
  }
  cells.push(cell.trim());
  return cells;
}

function getMarkdownTableAlignment(line) {
  const cells = splitMarkdownTableRow(line);
  if (!cells.length || !cells.every((cell) => /^:?-{3,}:?$/.test(cell))) return null;
  return cells.map((cell) => cell.startsWith(":") && cell.endsWith(":") ? "center" : cell.endsWith(":") ? "right" : cell.startsWith(":") ? "left" : "");
}

function renderMarkdownTable(lines, startIndex, fragment) {
  if (startIndex + 1 >= lines.length) return 0;
  const headers = splitMarkdownTableRow(lines[startIndex]);
  const alignments = getMarkdownTableAlignment(lines[startIndex + 1]);
  if (!alignments || headers.length !== alignments.length) return 0;

  const wrapper = document.createElement("div");
  wrapper.className = "markdown-table-wrap";
  wrapper.setAttribute("role", "region");
  wrapper.setAttribute("aria-label", translate("scrollableTable"));
  wrapper.tabIndex = 0;
  const table = document.createElement("table");
  table.className = "markdown-table";
  const head = document.createElement("thead");
  const headerRow = document.createElement("tr");
  headers.forEach((text, column) => {
    const cell = document.createElement("th");
    cell.scope = "col";
    if (alignments[column]) cell.style.textAlign = alignments[column];
    appendInlineMarkdown(cell, text);
    headerRow.append(cell);
  });
  head.append(headerRow);
  const body = document.createElement("tbody");
  let index = startIndex + 2;
  while (index < lines.length && lines[index].trim() && lines[index].includes("|")) {
    const values = splitMarkdownTableRow(lines[index]);
    const row = document.createElement("tr");
    headers.forEach((_, column) => {
      const cell = document.createElement("td");
      if (alignments[column]) cell.style.textAlign = alignments[column];
      appendInlineMarkdown(cell, values[column] || "");
      row.append(cell);
    });
    body.append(row);
    index += 1;
  }
  table.append(head, body);
  wrapper.append(table);
  fragment.append(wrapper);
  return index - startIndex;
}

export function renderMarkdown(container, markdown) {
  const source = String(markdown)
    .replace(/\\([*#_>`-])/g, "$1")
    .replace(/\r\n?/g, "\n");
  const lines = source.split("\n");
  const fragment = document.createDocumentFragment();
  let index = 0;

  const isBlockStart = (line) => /^(\s*```|\s{0,3}#{1,4}\s|\s{0,3}>\s?|\s*[-*+]\s+|\s*\d+\.\s+|\s*(---+|\*\*\*+|___+)\s*$)/.test(line);

  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) { index++; continue; }

    if (/^\s*```/.test(line)) {
      const rawLanguage = line.match(/^\s*```([^\s`]*)/)?.[1] || "";
      const language = normalizeCodeLanguage(rawLanguage);
      index++;
      const codeLines = [];
      while (index < lines.length && !/^\s*```/.test(lines[index])) codeLines.push(lines[index++]);
      if (index < lines.length) index++;
      const block = document.createElement("div");
      block.className = "code-block";
      const toolbar = document.createElement("div");
      toolbar.className = "code-toolbar";
      const languageLabel = document.createElement("span");
      languageLabel.className = "code-language";
      languageLabel.textContent = readableCodeLanguage(language);
      const copyButton = document.createElement("button");
      copyButton.className = "code-copy";
      copyButton.type = "button";
      copyButton.setAttribute("aria-label", translate("copy"));
      copyButton.title = translate("copy");
      const copyIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      copyIcon.setAttribute("viewBox", "0 0 16 16");
      copyIcon.setAttribute("aria-hidden", "true");
      const copyShape = document.createElementNS("http://www.w3.org/2000/svg", "path");
      copyShape.setAttribute("d", "M5.5 5.5V3.75A1.25 1.25 0 0 1 6.75 2.5h5.5a1.25 1.25 0 0 1 1.25 1.25v6.5a1.25 1.25 0 0 1-1.25 1.25H10.5M3.75 5.5h5.5A1.25 1.25 0 0 1 10.5 6.75v6.5a1.25 1.25 0 0 1-1.25 1.25h-5.5A1.25 1.25 0 0 1 2.5 13.25v-6.5A1.25 1.25 0 0 1 3.75 5.5Z");
      copyIcon.append(copyShape);
      const copyLabel = document.createElement("span");
      copyLabel.className = "code-copy-label";
      copyLabel.textContent = translate("copy");
      copyButton.append(copyIcon, copyLabel);
      const code = document.createElement("code");
      code.textContent = codeLines.join("\n");
      const detectedLanguage = highlightCode(code, language);
      if (!language && detectedLanguage) languageLabel.textContent = readableCodeLanguage(detectedLanguage);
      copyButton.addEventListener("click", async () => {
        try {
          await copyCodeText(code.textContent);
          copyLabel.textContent = translate("copied");
          copyButton.classList.add("copied");
        } catch {
          copyLabel.textContent = translate("copyFailed");
        }
        window.setTimeout(() => {
          copyLabel.textContent = translate("copy");
          copyButton.classList.remove("copied");
        }, 1500);
      });
      toolbar.append(languageLabel, copyButton);
      const pre = document.createElement("pre");
      pre.append(code);
      block.append(toolbar, pre);
      fragment.append(block);
      continue;
    }

    const displayDelimiter = line.trim() === "$$" ? "$$" : line.trim() === "\\[" ? "\\[" : "";
    if (displayDelimiter) {
      const closingDelimiter = displayDelimiter === "$$" ? "$$" : "\\]";
      let end = index + 1;
      while (end < lines.length && lines[end].trim() !== closingDelimiter) end += 1;
      if (end < lines.length) {
        const mathBlock = document.createElement("div");
        mathBlock.className = "math-display-source";
        mathBlock.textContent = `${displayDelimiter}\n${lines.slice(index + 1, end).join("\n")}\n${closingDelimiter}`;
        fragment.append(mathBlock);
        index = end + 1;
        continue;
      }
    }

    const tableLength = renderMarkdownTable(lines, index, fragment);
    if (tableLength) {
      index += tableLength;
      continue;
    }

    const heading = line.match(/^\s{0,3}(#{1,4})\s+(.+)$/);
    if (heading) {
      const element = document.createElement(`h${Math.min(heading[1].length + 1, 4)}`);
      appendInlineMarkdown(element, heading[2].trim());
      fragment.append(element);
      index++;
      continue;
    }

    if (/^\s*(---+|\*\*\*+|___+)\s*$/.test(line)) {
      fragment.append(document.createElement("hr"));
      index++;
      continue;
    }

    const listMatch = line.match(/^\s*([-*+]\s+|\d+\.\s+)/);
    if (listMatch) {
      const ordered = /^\s*\d+\./.test(line);
      const list = document.createElement(ordered ? "ol" : "ul");
      const itemPattern = ordered ? /^\s*\d+\.\s+(.*)$/ : /^\s*[-*+]\s+(.*)$/;
      while (index < lines.length && itemPattern.test(lines[index])) {
        const item = document.createElement("li");
        appendInlineMarkdown(item, lines[index].match(itemPattern)[1]);
        list.append(item);
        index++;
      }
      fragment.append(list);
      continue;
    }

    if (/^\s{0,3}>/.test(line)) {
      const quote = document.createElement("blockquote");
      while (index < lines.length && /^\s{0,3}>/.test(lines[index])) {
        const paragraph = document.createElement("p");
        appendInlineMarkdown(paragraph, lines[index++].replace(/^\s{0,3}>\s?/, ""));
        quote.append(paragraph);
      }
      fragment.append(quote);
      continue;
    }

    const paragraphLines = [];
    while (index < lines.length && lines[index].trim() && !isBlockStart(lines[index])) paragraphLines.push(lines[index++]);
    if (!paragraphLines.length) paragraphLines.push(lines[index++]);
    const paragraph = document.createElement("p");
    paragraphLines.forEach((part, lineIndex) => {
      if (lineIndex) paragraph.append(document.createElement("br"));
      appendInlineMarkdown(paragraph, part);
    });
    fragment.append(paragraph);
  }

  container.replaceChildren(fragment);
  if (typeof window.renderMathInElement === "function") {
    window.renderMathInElement(container, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\[", right: "\\]", display: true },
        { left: "\\(", right: "\\)", display: false },
        { left: "$", right: "$", display: false },
      ],
      throwOnError: false,
      trust: false,
      strict: "ignore",
    });
  }
}

export function renderActivities(container, activities) {
  if (!Array.isArray(activities) || !activities.length) return;
  const details = document.createElement("details");
  details.className = "activity-log";
  const summary = document.createElement("summary");
  summary.dataset.translationKey = "activity";
  summary.dataset.count = activities.length;
  summary.textContent = `${translate("activity")} · ${activities.length}`;
  const list = document.createElement("ul");
  activities.forEach((activity) => {
    const item = document.createElement("li");
    item.textContent = typeof activity === "string"
      ? activity
      : activity.label || activity.title || activity.name || activity.tool || translate("toolUsed");
    list.append(item);
  });
  details.append(summary, list);
  container.append(details);
}

export function normalizeSources(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const sources = [];
  for (const source of value) {
    const candidate = typeof source === "string"
      ? { url: source }
      : source && typeof source === "object"
        ? source
        : null;
    if (!candidate) continue;
    const rawUrl = candidate.url || candidate.link || candidate.href || candidate.source?.url;
    if (typeof rawUrl !== "string") continue;
    let parsedUrl;
    try {
      parsedUrl = new URL(rawUrl);
    } catch {
      continue;
    }
    if (!/^https?:$/.test(parsedUrl.protocol) || seen.has(parsedUrl.href)) continue;
    seen.add(parsedUrl.href);
    const domain = parsedUrl.hostname.replace(/^www\./i, "");
    sources.push({
      url: parsedUrl.href,
      domain,
      title: String(candidate.title || candidate.name || candidate.source?.title || domain).trim(),
      snippet: String(candidate.snippet || candidate.content || candidate.description || candidate.excerpt || "").trim().slice(0, 220),
    });
    if (sources.length === 8) break;
  }
  return sources;
}

export function findPayloadArray(payload, fieldNames, depth = 0, seen = new Set()) {
  if (!payload || typeof payload !== "object" || depth > 6 || seen.has(payload)) return [];
  seen.add(payload);
  if (Array.isArray(payload)) {
    for (const item of payload) {
      const found = findPayloadArray(item, fieldNames, depth + 1, seen);
      if (found.length) return found;
    }
    return [];
  }
  for (const [key, value] of Object.entries(payload)) {
    if (fieldNames.includes(key.toLowerCase()) && Array.isArray(value)) {
      const normalized = fieldNames.includes("sources") ? normalizeSources(value) : value;
      if (normalized.length) return normalized;
    }
  }
  for (const value of Object.values(payload)) {
    if (value && typeof value === "object") {
      const found = findPayloadArray(value, fieldNames, depth + 1, seen);
      if (found.length) return found;
    }
  }
  return [];
}

export function renderSources(container, sources) {
  let usableSources = normalizeSources(sources);
  if (!usableSources.length) {
    usableSources = normalizeSources(Array.from(container.querySelectorAll("p a, li a, blockquote a"), (link) => ({
      title: link.textContent,
      url: link.href,
    })));
  }
  if (!usableSources.length) return;
  const details = document.createElement("details");
  details.className = "source-panel";
  const summary = document.createElement("summary");
  summary.dataset.translationKey = "sources";
  summary.dataset.count = usableSources.length;
  summary.textContent = `${translate("sources")} · ${usableSources.length}`;
  const list = document.createElement("ol");
  list.className = "source-list";
  usableSources.forEach((source) => {
    const item = document.createElement("li");
    item.className = "source-item";
    const link = document.createElement("a");
    link.href = source.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = source.title || source.domain || source.url;
    const domain = document.createElement("span");
    domain.className = "source-domain";
    domain.textContent = source.domain || new URL(source.url).hostname.replace(/^www\./i, "");
    item.append(link, domain);
    if (source.snippet) {
      const snippet = document.createElement("p");
      snippet.className = "source-snippet";
      snippet.textContent = source.snippet;
      item.append(snippet);
    }
    list.append(item);
  });
  details.append(summary, list);
  container.append(details);
}

const EXECUTION_STAGES = {
  searching_web: "searching",
  reading_references: "reading",
  preparing_answer: "preparing",
};

