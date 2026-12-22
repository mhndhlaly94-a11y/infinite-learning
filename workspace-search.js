const BOOK_CATEGORY_ALIASES = {
  Python: "بايثون",
  "C#": "سي شارب c sharp",
  "C++": "سي بلس بلس c plus plus",
  JavaScript: "جافاسكريبت جافا سكريبت js",
  "Web Development": "تطوير الويب تصميم مواقع",
  "AI & ML": "الذكاء الاصطناعي تعلم الالة artificial intelligence machine learning",
  Cybersecurity: "الأمن السيبراني cyber security"
};

function normalizeBookSearch(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06edـ]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ة/g, "ه")
    .replace(/[٠-٩]/g, digit => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[۰-۹]/g, digit => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .split(/[^\p{L}\p{N}+#]+/u)
    .filter(Boolean)
    .map(token => /^ال[\u0621-\u064a]{3,}$/.test(token) ? token.slice(2) : token)
    .join(" ");
}

function oneSearchEditApart(a, b) {
  if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
  if (a.length > b.length) return oneSearchEditApart(b, a);
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length === b.length) {
      if (a[i] === b[j + 1] && a[i + 1] === b[j]) { i += 2; j += 2; }
      else { i++; j++; }
    } else j++;
  }
  return edits + (b.length - j) <= 1;
}

function createBookSearchIndex(books, arabicTitle) {
  return books.map((book, position) => {
    const title = normalizeBookSearch(book.title);
    const translatedTitle = normalizeBookSearch(arabicTitle(book));
    const category = normalizeBookSearch(book.category);
    const translatedCategory = normalizeBookSearch(workspaceText(book.category, "ar"));
    const relatedTopics = Object.entries(BOOK_CATEGORY_ALIASES)
      .filter(([name, aliases]) => name !== book.category && normalizeBookSearch(aliases).split(" ")
        .some(token => token.length >= 5 && title.split(" ").includes(token)))
      .map(([name, aliases]) => `${name} ${aliases} ${workspaceText(name, "ar")}`)
      .join(" ");
    const fields = [
      [title, 20], [translatedTitle, 20],
      [category, 12], [translatedCategory, 12],
      [normalizeBookSearch(BOOK_CATEGORY_ALIASES[book.category] || ""), 8],
      [normalizeBookSearch(relatedTopics), 4],
      [normalizeBookSearch(book.edition), 0],
      [normalizeBookSearch(workspaceEdition(book.edition, "ar")), 0]
    ].filter(([text]) => text).map(([text, weight]) => ({ text, tokens:text.split(" "), weight }));
    return { book, position, title, translatedTitle, category, translatedCategory, fields };
  });
}

function searchBookIndex(index, query, category = "all") {
  const normalized = normalizeBookSearch(query);
  const terms = [...new Set(normalized.split(" ").filter(Boolean))];
  const candidates = index.filter(entry => category === "all" || entry.book.category === category);
  if (!terms.length) return candidates.map(entry => entry.book);
  return candidates.map(entry => {
    let score = 0;
    for (const term of terms) {
      let best = -1;
      for (const field of entry.fields) {
        for (const token of field.tokens) {
          const match = token === term ? 100
            : token.startsWith(term) ? 75
            : term.length >= 3 && token.includes(term) ? 50
            : oneSearchEditApart(term, token) ? 25 : -1;
          if (match >= 0) best = Math.max(best, match + field.weight);
        }
      }
      if (best < 0) return null;
      score += best;
    }
    if ([entry.title, entry.translatedTitle].includes(normalized)) score += 150;
    if ([entry.category, entry.translatedCategory].includes(normalized)) score += 70;
    return { entry, score };
  }).filter(Boolean)
    .sort((a, b) => b.score - a.score || a.entry.position - b.entry.position)
    .map(result => result.entry.book);
}
