import { diffWords } from "diff";
import { stripHtml } from "./slugify.js";

function countSegmentWords(text = "") {
  const cleaned = String(text || "").trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export function htmlToReadableText(html = "") {
  const source = String(html || "").trim();
  if (!source) return "";

  if (typeof DOMParser === "undefined") {
    return stripHtml(source);
  }

  try {
    const doc = new DOMParser().parseFromString(source, "text/html");
    const blocks = [];
    const nodes = doc.body.querySelectorAll("p, h1, h2, h3, h4, blockquote, li, figure");

    if (nodes.length === 0) {
      return stripHtml(source);
    }

    for (const node of nodes) {
      if (node.tagName === "P" && node.closest("li, blockquote, figure")) {
        continue;
      }
      if (node.tagName === "FIGURE") {
        const caption = node.querySelector("figcaption")?.textContent?.trim();
        const alt = node.querySelector("img")?.getAttribute("alt")?.trim();
        blocks.push(`[Ảnh: ${caption || alt || "Ảnh minh họa"}]`);
        continue;
      }
      const text = (node.textContent || "").replace(/\s+/g, " ").trim();
      if (text) {
        blocks.push(text);
      }
    }

    return blocks.join("\n\n");
  } catch {
    return stripHtml(source);
  }
}

export function computeFieldDiff(oldText = "", newText = "") {
  const left = String(oldText || "").trim();
  const right = String(newText || "").trim();
  const parts = diffWords(left, right);

  let addedWords = 0;
  let removedWords = 0;
  let hasChanges = false;

  for (const part of parts) {
    if (part.added) {
      addedWords += countSegmentWords(part.value);
      hasChanges = true;
    } else if (part.removed) {
      removedWords += countSegmentWords(part.value);
      hasChanges = true;
    }
  }

  return { parts, addedWords, removedWords, hasChanges };
}

export function computeRevisionDiff(oldRev, newRev) {
  const title = computeFieldDiff(oldRev?.title ?? "", newRev?.title ?? "");
  const sapo = computeFieldDiff(oldRev?.sapo ?? "", newRev?.sapo ?? "");
  const body = computeFieldDiff(
    htmlToReadableText(oldRev?.contentHtml ?? ""),
    htmlToReadableText(newRev?.contentHtml ?? "")
  );

  return {
    title,
    sapo,
    body,
    addedWords: title.addedWords + sapo.addedWords + body.addedWords,
    removedWords: title.removedWords + sapo.removedWords + body.removedWords,
    hasAnyTextChange: title.hasChanges || sapo.hasChanges || body.hasChanges,
  };
}
