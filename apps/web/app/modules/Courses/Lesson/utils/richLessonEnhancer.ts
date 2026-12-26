export type ExtractedLoomVideo = {
  id: string;
  shareUrl: string;
  embedUrl: string;
};

export type RichLessonSection = {
  id: string;
  title: string;
  html: string;
  previewText: string;
  readingMinutes: number;
};

export type EnhancedRichLesson = {
  loomVideos: ExtractedLoomVideo[];
  readingMinutes: number;
  introHtml: string;
  sections: RichLessonSection[];
  shouldUseCards: boolean;
  bodyHtml: string;
  checklistItems: string[];
};

const LOOM_URL_PATTERN =
  /https?:\/\/(?:www\.)?loom\.com\/(?:share|embed)\/([a-zA-Z0-9]+)(?:\?[^"'\s<]*)?/gi;
const LOOM_ANCHOR_PATTERN =
  /(?:(?:video|wideo)\s+uzupe[łl]niaj[ąa]ce(?:\s+do\s+(?:kursu|lekcji))?\s*[-–—:]?\s*(?:<br\s*\/?>\s*)*)?<a\b[^>]*href=["']https?:\/\/(?:www\.)?loom\.com\/(?:share|embed)\/[a-zA-Z0-9]+(?:\?[^"']*)?["'][^>]*>[\s\S]*?<\/a>\s*(?:<br\s*\/?>\s*)*/gi;
const LOOM_RAW_LINE_PATTERN =
  /(?:(?:video|wideo)\s+uzupe[łl]niaj[ąa]ce(?:\s+do\s+(?:kursu|lekcji))?\s*[-–—:]?\s*(?:<br\s*\/?>\s*)*)?https?:\/\/(?:www\.)?loom\.com\/(?:share|embed)\/[a-zA-Z0-9]+(?:\?[^"'\s<]*)?\s*(?:<br\s*\/?>\s*)*/gi;
const ORPHAN_LOOM_INTRO_PARAGRAPH_PATTERN =
  /<p\b[^>]*>\s*(?:video|wideo)\s+uzupe[łl]niaj[ąa]ce(?:\s+do\s+(?:kursu|lekcji))?\s*[-–—:.,]?\s*(?:<br\s*\/?>\s*)*<\/p>/gi;
const CHECKBOX_LINE_REGEX =
  /<(p|li)\b[^>]*>\s*(?:<(?:strong|b)\b[^>]*>\s*)?[□☐](?:\s*<\/(?:strong|b)>)?\s*([\s\S]*?)<\/\1>/gi;
const EMPTY_PARAGRAPH_REGEX = /<p\b[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi;
const MIN_HTML_LENGTH_FOR_SECTION_CARDS = 2000;
const WORDS_PER_MINUTE = 190;

const decodeHtmlEntities = (value: string): string =>
  value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&ndash;/gi, "–")
    .replace(/&mdash;/gi, "—")
    .replace(/&hellip;/gi, "…")
    .replace(/&#(\d+);/g, (_, code: string) => {
      const parsed = Number.parseInt(code, 10);
      return Number.isFinite(parsed) ? String.fromCharCode(parsed) : "";
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => {
      const parsed = Number.parseInt(hex, 16);
      return Number.isFinite(parsed) ? String.fromCharCode(parsed) : "";
    });

const stripTagsToText = (html: string): string =>
  decodeHtmlEntities(
    html
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();

export const estimateReadingMinutes = (html: string): number => {
  const plain = stripTagsToText(html);
  if (!plain) return 0;

  const wordCount = plain.split(/\s+/).filter(Boolean).length;
  if (wordCount < 15) return 0;

  return Math.max(1, Math.round(wordCount / WORDS_PER_MINUTE));
};

export const extractLoomVideos = (
  html: string,
): { videos: ExtractedLoomVideo[]; cleanedHtml: string } => {
  if (!html) return { videos: [], cleanedHtml: "" };

  const seenIds = new Set<string>();
  const videos: ExtractedLoomVideo[] = [];

  for (const match of html.matchAll(LOOM_URL_PATTERN)) {
    const id = match[1];
    if (!id || seenIds.has(id)) continue;

    seenIds.add(id);
    videos.push({
      id,
      shareUrl: `https://www.loom.com/share/${id}`,
      embedUrl: `https://www.loom.com/embed/${id}?hide_owner=true&hide_share=true&hide_title=true&hideEmbedTopBar=true`,
    });
  }

  if (videos.length === 0) {
    return { videos: [], cleanedHtml: html };
  }

  let cleanedHtml = html.replace(
    /<iframe\b[^>]*src=["'][^"']*loom\.com[^"']*["'][^>]*>[\s\S]*?<\/iframe>/gi,
    "",
  );

  // Strip Loom anchor links and any adjacent "Video uzupełniające do kursu -" intro surgically,
  // preserving prose after <br> inside the same <p>.
  cleanedHtml = cleanedHtml.replace(LOOM_ANCHOR_PATTERN, "");
  cleanedHtml = cleanedHtml.replace(LOOM_RAW_LINE_PATTERN, "");
  // Remove orphaned intro paragraph when the Loom link lived in the next <p>.
  cleanedHtml = cleanedHtml.replace(ORPHAN_LOOM_INTRO_PARAGRAPH_PATTERN, "");
  // Remove leading/trailing <br> inside paragraphs left after stripping.
  cleanedHtml = cleanedHtml.replace(/(<p\b[^>]*>)(?:\s|<br\s*\/?>)+/gi, "$1");
  cleanedHtml = cleanedHtml.replace(/(?:\s|<br\s*\/?>)+(<\/p>)/gi, "$1");
  cleanedHtml = cleanedHtml.replace(EMPTY_PARAGRAPH_REGEX, "").trim();

  return { videos, cleanedHtml };
};

export const extractChecklistItems = (
  html: string,
): { items: string[]; cleanedHtml: string } => {
  if (!html || (!html.includes("□") && !html.includes("☐"))) {
    return { items: [], cleanedHtml: html };
  }

  const items: string[] = [];

  CHECKBOX_LINE_REGEX.lastIndex = 0;
  for (const match of html.matchAll(CHECKBOX_LINE_REGEX)) {
    const itemText = stripTagsToText(match[2] ?? "");
    if (itemText.length >= 3) {
      items.push(itemText);
    }
  }

  if (items.length < 2) {
    return { items: [], cleanedHtml: html };
  }

  let cleanedHtml = html.replace(CHECKBOX_LINE_REGEX, "");
  cleanedHtml = cleanedHtml.replace(/<ul\b[^>]*>\s*<\/ul>/gi, "");
  cleanedHtml = cleanedHtml.replace(/<ol\b[^>]*>\s*<\/ol>/gi, "");
  cleanedHtml = cleanedHtml.replace(EMPTY_PARAGRAPH_REGEX, "").trim();

  return { items, cleanedHtml };
};

const getHeadingMatches = (html: string, level: 1 | 2) => {
  const regex = new RegExp(`<h${level}\\b[^>]*>([\\s\\S]*?)<\\/h${level}>`, "gi");
  const matches: Array<{ index: number; endIndex: number; title: string }> = [];

  for (const match of html.matchAll(regex)) {
    if (match.index === undefined) continue;
    const title = stripTagsToText(match[1] ?? "");
    if (!title) continue;

    matches.push({
      index: match.index,
      endIndex: match.index + match[0].length,
      title,
    });
  }

  return matches;
};

export const splitIntoSections = (
  html: string,
): { introHtml: string; sections: RichLessonSection[]; shouldUseCards: boolean } => {
  if (!html || html.length <= MIN_HTML_LENGTH_FOR_SECTION_CARDS) {
    return { introHtml: html, sections: [], shouldUseCards: false };
  }

  const h1Matches = getHeadingMatches(html, 1);
  const h2Matches = getHeadingMatches(html, 2);
  let splitMatches: Array<{ index: number; endIndex: number; title: string }> = [];
  if (h1Matches.length >= 2) {
    splitMatches = h1Matches;
  } else if (h2Matches.length >= 2) {
    splitMatches = h2Matches;
  }

  if (splitMatches.length < 2) {
    return { introHtml: html, sections: [], shouldUseCards: false };
  }

  const introHtml = html.slice(0, splitMatches[0].index).replace(EMPTY_PARAGRAPH_REGEX, "").trim();
  const sections: RichLessonSection[] = [];

  splitMatches.forEach((heading, index) => {
    const nextHeading = splitMatches[index + 1];
    const sectionBodyHtml = html
      .slice(heading.endIndex, nextHeading ? nextHeading.index : html.length)
      .replace(EMPTY_PARAGRAPH_REGEX, "")
      .trim();

    if (!sectionBodyHtml) return;

    const previewSource = stripTagsToText(sectionBodyHtml);
    const previewText =
      previewSource.length > 130 ? `${previewSource.slice(0, 127).trim()}…` : previewSource;

    sections.push({
      id: `section-${index + 1}`,
      title: heading.title,
      html: sectionBodyHtml,
      previewText,
      readingMinutes: estimateReadingMinutes(sectionBodyHtml),
    });
  });

  if (sections.length < 2) {
    return { introHtml: html, sections: [], shouldUseCards: false };
  }

  return {
    introHtml,
    sections,
    shouldUseCards: true,
  };
};

export const enhanceRichLesson = (rawHtml: string): EnhancedRichLesson => {
  const safeHtml = rawHtml ?? "";
  const { videos: loomVideos, cleanedHtml: withoutLoom } = extractLoomVideos(safeHtml);
  const { items: checklistItems, cleanedHtml: bodyHtml } = extractChecklistItems(withoutLoom);
  const readingMinutes = estimateReadingMinutes(withoutLoom);
  const { introHtml, sections, shouldUseCards } = splitIntoSections(bodyHtml);

  return {
    loomVideos,
    readingMinutes,
    introHtml,
    sections,
    shouldUseCards,
    bodyHtml,
    checklistItems,
  };
};
