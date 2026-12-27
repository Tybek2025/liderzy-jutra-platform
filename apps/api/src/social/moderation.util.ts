import { BadRequestException } from "@nestjs/common";

export type ModerationResult = { ok: true } | { ok: false; reason: string };

const POLISH_CHAR_MAP: Record<string, string> = {
  ą: "a",
  ć: "c",
  ę: "e",
  ł: "l",
  ń: "n",
  ó: "o",
  ś: "s",
  ź: "z",
  ż: "z",
};

const LEETSPEAK_MAP: Record<string, string> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "@": "a",
  $: "s",
  "!": "i",
};

const MAX_URLS_PER_FIELD = 5;

function foldPolishAndLower(text: string): string {
  return text
    .toLowerCase()
    .replace(/[ąćęłńóśźż]/g, (ch) => POLISH_CHAR_MAP[ch] ?? ch)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function applyLeetspeak(text: string): string {
  return text.replace(/[013457@$!]/g, (ch) => LEETSPEAK_MAP[ch] ?? ch);
}

function collapseRepeats(text: string): string {
  return text.replace(/([a-z])\1+/g, "$1");
}

function buildCompactSpacedRuns(text: string): string {
  // Collapse spaced-out single letters like "k u r w a" or "f u c k" without joining normal words.
  return text.replace(/\b(?:[a-z][\s.*_-]+){2,}[a-z]\b/g, (match) =>
    match.replace(/[^a-z]+/g, ""),
  );
}

function stripNonLettersInTokens(text: string): string {
  // Turns "k.u.r.w.a" / "p*i*z*d*a" / "j-e-b-a-c" into single alphanumeric tokens,
  // while keeping normal word boundaries separated by whitespace.
  return text
    .split(/\s+/)
    .map((token) => token.replace(/[^a-z]+/g, ""))
    .filter(Boolean)
    .join(" ");
}

/**
 * Patterns run against normalized lowercase ASCII strings (diacritics folded, leetspeak mapped).
 * Designed with explicit word boundaries / inflections to avoid false positives on normal Polish
 * words such as "skuteczny", "komputer", "okupacja", "analiza", "szukam", "sukces", "pizza".
 */
const PROFANITY_PATTERNS: RegExp[] = [
  // Polish vulgarities & insults
  /(?:^|[^a-z])(?:s|w|od|po|przy|roz|za|na|wy|do|u|prze|naj)?kurw[a-z]*/,
  /(?:^|[^a-z])korw(?:a|y|ie|e|o|ami|om|sko|sk[ai])(?:$|[^a-z])/,
  /(?:^|[^a-z])kurew[a-z]*/,
  /(?:^|[^a-z])(?:wy|po|za|na|od|przy)?c?huj(?:[aeiouy]|ow|ec|ni|st|a\b|\b)/,
  /(?:^|[^a-z])(?:s|w|wy|od|po|przy|roz|za|na|do|u|prze|op|wp|zap)?pierd[oa]l[a-z]*/,
  /(?:^|[^a-z])(?:po|wy|od|przy|roz|za|na|do|u|prze|w|z|o|naj)?jeb(?:a|i|n|u|s)[a-z]*/,
  /(?:^|[^a-z])spierd[a-z]*/,
  /(?:^|[^a-z])wypierd[a-z]*/,
  /(?:^|[^a-z])(?:wy|za|po|roz|o|s)?pizd[a-z]*/,
  /(?:^|[^a-z])cip(?:k[a-z]*|a|e|y|o|ie|ami|ach)(?:$|[^a-z])/,
  /(?:^|[^a-z])kutas[a-z]*(?:$|[^a-z])/,
  /(?:^|[^a-z])fiut[a-z]*(?:$|[^a-z])/,
  /(?:^|[^a-z])suk(?:a|i|o|e|ami|om)(?:$|[^a-z])/,
  /(?:^|[^a-z])dziwk[a-z]*(?:$|[^a-z])/,
  /(?:^|[^a-z])szmat(?:a|y|e|o|ami|ka|ki|ke|ko|lawiec)(?:$|[^a-z])/,
  /(?:^|[^a-z])cwel[a-z]*(?:$|[^a-z])/,
  /(?:^|[^a-z])debil[a-z]*(?:$|[^a-z])/,
  /(?:^|[^a-z])idiot(?:a|y|e|o|ow|ami|k[a-z]*|yzm[a-z]*)(?:$|[^a-z])/,
  /(?:^|[^a-z])pedal(?:a|e|em|i|ow|y|k[a-z]*)?(?:$|[^a-z])/,
  /(?:^|[^a-z])ciot(?:a|y|e|o|ami|k[a-z]*)(?:$|[^a-z])/,

  // English vulgarities & slurs
  /(?:^|[^a-z])(?:mother)?fuck[a-z]*(?:$|[^a-z])/,
  /(?:^|[^a-z])(?:bull)?shit(?:ty|s|head|ting|face|hole)?(?:$|[^a-z])/,
  /(?:^|[^a-z])bitch[a-z]*(?:$|[^a-z])/,
  /(?:^|[^a-z])cunt[a-z]*(?:$|[^a-z])/,
  /(?:^|[^a-z])whore[a-z]*(?:$|[^a-z])/,
  /(?:^|[^a-z])slut[a-z]*(?:$|[^a-z])/,
  /(?:^|[^a-z])nigg(?:a|er|ers|as)(?:$|[^a-z])/,
  /(?:^|[^a-z])fag(?:ot|ots|got|gots)(?:$|[^a-z])/,

  // NSFW / Adult / Self-harm
  /(?:^|[^a-z])porn[a-z]*(?:$|[^a-z])/,
  /(?:^|[^a-z])onlyfans(?:$|[^a-z])/,
  /(?:^|[^a-z])xvideos(?:$|[^a-z])/,
  /(?:^|[^a-z])pornhub(?:$|[^a-z])/,
  /(?:^|[^a-z])xnxx(?:$|[^a-z])/,
  /(?:^|[^a-z])redtube(?:$|[^a-z])/,
  /(?:^|[^a-z])xhamster(?:$|[^a-z])/,
  /(?:^|[^a-z])brazzers(?:$|[^a-z])/,
  /(?:^|[^a-z])chaturbate(?:$|[^a-z])/,
  /(?:^|[^a-z])stripchat(?:$|[^a-z])/,
  /(?:^|[^a-z])hentai(?:$|[^a-z])/,
  /(?:^|[^a-z])nudes?(?:$|[^a-z])/,
  /(?:^|[^a-z])nsfw(?:$|[^a-z])/,
  /(?:^|[^a-z])seksualn[a-z]*(?:$|[^a-z])/,
  /(?:^|[^a-z])sex(?:cam|tape|shop|chat)(?:$|[^a-z])/,
  /(?:^|[^a-z])samobojstw[a-z]*(?:$|[^a-z])/,
  /(?:^|[^a-z])zabij\s+sie(?:$|[^a-z])/,
  /(?:^|[^a-z])kill\s+yourself(?:$|[^a-z])/,
  /(?:^|[^a-z])kys(?:$|[^a-z])/,
];

/**
 * Masked/censored profanity variants such as "k*rwa", "ch*j", "p*zd*", "f*ck", "sh*t".
 */
const MASKED_PROFANITY_PATTERNS: RegExp[] = [
  /(?:^|[^a-z])k[*_.#-]+u?[*_.#-]*r[*_.#-]*w[a-z]*/,
  /(?:^|[^a-z])c?h[*_.#-]+j(?:$|[^a-z])/,
  /(?:^|[^a-z])j[*_.#-]+b[aie]*c(?:$|[^a-z])/,
  /(?:^|[^a-z])p[*_.#-]+i?[*_.#-]*z[*_.#-]*d[a-z]*/,
  /(?:^|[^a-z])f[*_.#-]+c?[*_.#-]*k(?:$|[^a-z])/,
  /(?:^|[^a-z])s[*_.#-]*h[*_.#-]+t(?:$|[^a-z])/,
];

const BLOCKED_DOMAINS_PATTERN =
  /(?:https?:\/\/|www\.|\b)(?:pornhub|xvideos|xnxx|onlyfans|redtube|xhamster|brazzers|chaturbate|stripchat|bet365|1xbet|roobet|stake\.com|crypto-airdrop|free-robux|darmowe-kasyno|kasyno-online|casino-online)\b|\b[a-z0-9-]+\.xxx\b/i;

const URL_PATTERN = /(?:https?:\/\/\S+|www\.\S+)/gi;

function containsProfanity(raw: string): boolean {
  const folded = foldPolishAndLower(raw);

  if (MASKED_PROFANITY_PATTERNS.some((pattern) => pattern.test(folded))) {
    return true;
  }

  const leet = applyLeetspeak(folded);
  const candidates = new Set<string>([
    folded,
    leet,
    collapseRepeats(leet),
    buildCompactSpacedRuns(leet),
    collapseRepeats(buildCompactSpacedRuns(leet)),
    stripNonLettersInTokens(leet),
    collapseRepeats(stripNonLettersInTokens(leet)),
  ]);

  for (const candidate of candidates) {
    if (!candidate) continue;
    if (PROFANITY_PATTERNS.some((pattern) => pattern.test(candidate))) {
      return true;
    }
  }

  return false;
}

export function moderateText(input: string, fieldLabel: string): ModerationResult {
  if (!input || typeof input !== "string") {
    return { ok: true };
  }

  const urlMatches = input.match(URL_PATTERN) ?? [];
  if (urlMatches.length > MAX_URLS_PER_FIELD) {
    return {
      ok: false,
      reason: `Pole „${fieldLabel}” zawiera zbyt wiele linków (maksymalnie ${MAX_URLS_PER_FIELD}).`,
    };
  }

  if (BLOCKED_DOMAINS_PATTERN.test(input)) {
    return {
      ok: false,
      reason: `Pole „${fieldLabel}” zawiera niedozwolony link (treści dla dorosłych, hazard lub spam).`,
    };
  }

  if (containsProfanity(input)) {
    return {
      ok: false,
      reason: `Pole „${fieldLabel}” zawiera niedozwolone słownictwo lub treści niezgodne z regulaminem społeczności.`,
    };
  }

  return { ok: true };
}

export function assertSafeText(input: string, fieldLabel: string): void {
  const result = moderateText(input, fieldLabel);
  if (!result.ok) {
    throw new BadRequestException(result.reason);
  }
}
