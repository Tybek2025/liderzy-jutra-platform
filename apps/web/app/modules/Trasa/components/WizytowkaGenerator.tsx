import { Link } from "@remix-run/react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Download,
  ImagePlus,
  Loader2,
  LogIn,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { cn } from "~/lib/utils";

import { TRASA_HOURS } from "../trasa.data";

import type { TrasaCity } from "../trasa.data";
import type { ChangeEvent } from "react";

export interface WizytowkaGeneratorProps {
  city: TrasaCity;
  defaultName?: string;
  defaultRole?: string;
  isAuthenticated: boolean;
}

type WizytowkaPhase = "przed" | "trwa" | "po-m" | "po-f";

interface PhaseOption {
  id: WizytowkaPhase;
  label: string;
  headline: string;
}

const PHASE_OPTIONS: readonly PhaseOption[] = [
  { id: "przed", label: "Będę na", headline: "Będę na" },
  { id: "trwa", label: "Jestem na", headline: "Jestem na" },
  { id: "po-m", label: "Byłem na", headline: "Byłem na" },
  { id: "po-f", label: "Byłam na", headline: "Byłam na" },
];

const ENABLE_SOCIAL_FEED_PUBLISH = false;

const CANVAS_SIZE = 1080;
const PHOTO_CENTER_X = 782;
const PHOTO_CENTER_Y = 482;
const PHOTO_RADIUS = 234;
const PHOTO_RING_RADIUS = 247;
const FONT_FAMILY = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function getWarsawIsoDate(): string {
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Warsaw",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    return formatter.format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function detectInitialPhase(isoDate: string): WizytowkaPhase {
  const today = getWarsawIsoDate();
  if (today < isoDate) return "przed";
  if (today === isoDate) return "trwa";
  return "po-m";
}

function formatIsoDateToPl(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  return `${day}.${month}.${year}`;
}

function extractInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "LJ";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  const first = parts[0][0] ?? "";
  const last = parts[parts.length - 1][0] ?? "";
  return `${first}${last}`.toUpperCase() || "LJ";
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else if (!current) {
      lines.push(word);
      current = "";
    } else {
      lines.push(current);
      current = word;
    }

    if (lines.length === maxLines) {
      break;
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  return lines.slice(0, maxLines);
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawBrandMark(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  const size = 96;

  // Outer translucent rounded badge tinted in brand pink
  ctx.save();
  drawRoundedRectPath(ctx, x, y, size, size, 26);
  ctx.fillStyle = "rgba(255, 166, 204, 0.14)";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#ffa6cc";
  ctx.stroke();

  // Stylized geometric spark / upward arrow emblem
  ctx.fillStyle = "#ffa6cc";
  ctx.beginPath();
  ctx.moveTo(x + 48, y + 18);
  ctx.lineTo(x + 76, y + 48);
  ctx.lineTo(x + 62, y + 48);
  ctx.lineTo(x + 62, y + 74);
  ctx.lineTo(x + 34, y + 74);
  ctx.lineTo(x + 34, y + 48);
  ctx.lineTo(x + 20, y + 48);
  ctx.closePath();
  ctx.fill();

  // Inner plum cut-out chevron for crisp Liderzy Jutra mark feel
  ctx.fillStyle = "#2e1c2e";
  ctx.beginPath();
  ctx.moveTo(x + 48, y + 36);
  ctx.lineTo(x + 58, y + 50);
  ctx.lineTo(x + 52, y + 50);
  ctx.lineTo(x + 52, y + 66);
  ctx.lineTo(x + 44, y + 66);
  ctx.lineTo(x + 44, y + 50);
  ctx.lineTo(x + 38, y + 50);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawWizytowkaCanvas(
  canvas: HTMLCanvasElement,
  params: {
    city: TrasaCity;
    phase: WizytowkaPhase;
    displayName: string;
    roleText: string;
    photoImage: HTMLImageElement | null;
    zoom: number;
    offsetX: number;
    offsetY: number;
  },
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const { city, phase, displayName, roleText, photoImage, zoom, offsetX, offsetY } = params;

  ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // 1. Base plum background
  ctx.fillStyle = "#2e1c2e";
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // 2. Diagonal violet/pink ribbon gradient (0 -> 1080, 1080 -> 0)
  const ribbonGrad = ctx.createLinearGradient(0, CANVAS_SIZE, CANVAS_SIZE, 0);
  ribbonGrad.addColorStop(0.16, "rgba(46, 28, 46, 0)");
  ribbonGrad.addColorStop(0.32, "rgba(108, 92, 255, 0.5)");
  ribbonGrad.addColorStop(0.46, "rgba(108, 92, 255, 0.42)");
  ribbonGrad.addColorStop(0.58, "rgba(255, 166, 204, 0.26)");
  ribbonGrad.addColorStop(0.76, "rgba(46, 28, 46, 0)");
  ctx.fillStyle = ribbonGrad;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // 3. Soft ambient glow behind the photo circle
  const glowGrad = ctx.createRadialGradient(
    PHOTO_CENTER_X,
    PHOTO_CENTER_Y,
    40,
    PHOTO_CENTER_X,
    PHOTO_CENTER_Y,
    380,
  );
  glowGrad.addColorStop(0, "rgba(108, 92, 255, 0.24)");
  glowGrad.addColorStop(0.55, "rgba(255, 166, 204, 0.08)");
  glowGrad.addColorStop(1, "rgba(46, 28, 46, 0)");
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // 4. Vertical ribbed overlay every 18px
  for (let x = 0; x < CANVAS_SIZE; x += 18) {
    const ribGrad = ctx.createLinearGradient(x, 0, x + 18, 0);
    ribGrad.addColorStop(0, "rgba(0, 0, 0, 0.28)");
    ribGrad.addColorStop(0.45, "rgba(0, 0, 0, 0)");
    ribGrad.addColorStop(0.9, "rgba(255, 255, 255, 0.09)");
    ribGrad.addColorStop(1, "rgba(0, 0, 0, 0.32)");
    ctx.fillStyle = ribGrad;
    ctx.fillRect(x, 0, 18, CANVAS_SIZE);
  }

  // 5. Left readability scrim
  const leftScrim = ctx.createLinearGradient(0, 0, CANVAS_SIZE * 0.62, 0);
  leftScrim.addColorStop(0, "rgba(46, 28, 46, 0.72)");
  leftScrim.addColorStop(1, "rgba(46, 28, 46, 0)");
  ctx.fillStyle = leftScrim;
  ctx.fillRect(0, 0, CANVAS_SIZE * 0.62, CANVAS_SIZE);

  // 6. Bottom readability scrim
  const bottomScrim = ctx.createLinearGradient(0, 760, 0, CANVAS_SIZE);
  bottomScrim.addColorStop(0, "rgba(46, 28, 46, 0)");
  bottomScrim.addColorStop(0.35, "rgba(46, 28, 46, 0.8)");
  bottomScrim.addColorStop(1, "rgba(46, 28, 46, 0.88)");
  ctx.fillStyle = bottomScrim;
  ctx.fillRect(0, 760, CANVAS_SIZE, CANVAS_SIZE - 760);

  // 7. Inner border frame
  ctx.save();
  ctx.strokeStyle = "rgba(108, 92, 255, 0.55)";
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, 1000, 1000);
  ctx.restore();

  // 8. Bottom accent bar (#6c5cff -> #ffa6cc)
  const barGrad = ctx.createLinearGradient(0, 0, CANVAS_SIZE, 0);
  barGrad.addColorStop(0, "#6c5cff");
  barGrad.addColorStop(0.55, "#6c5cff");
  barGrad.addColorStop(1, "#ffa6cc");
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, 1066, CANVAS_SIZE, 14);

  // 9. Top-left brand mark (#ffa6cc)
  drawBrandMark(ctx, 80, 78);

  // 10. Top-right wordmark LIDERZY JUTRA (#ffffff)
  ctx.save();
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 32px ${FONT_FAMILY}`;
  ctx.fillText("LIDERZY JUTRA", 1000, 114);
  ctx.fillStyle = "#ffa6cc";
  ctx.font = `700 18px ${FONT_FAMILY}`;
  ctx.fillText("TRASA 2027 · OFICJALNA WIZYTÓWKA", 1000, 148);
  ctx.restore();

  // 11. Circular photo slot
  ctx.save();
  ctx.beginPath();
  ctx.arc(PHOTO_CENTER_X, PHOTO_CENTER_Y, PHOTO_RADIUS, 0, Math.PI * 2);
  ctx.clip();

  if (photoImage && photoImage.naturalWidth > 0 && photoImage.naturalHeight > 0) {
    const diameter = PHOTO_RADIUS * 2;
    const imgW = photoImage.naturalWidth;
    const imgH = photoImage.naturalHeight;
    const coverScale = Math.max(diameter / imgW, diameter / imgH);
    const finalScale = coverScale * zoom;
    const drawW = imgW * finalScale;
    const drawH = imgH * finalScale;
    const maxPanX = Math.max(0, (drawW - diameter) / 2);
    const maxPanY = Math.max(0, (drawH - diameter) / 2);
    const panX = (offsetX / 100) * Math.max(maxPanX, 40);
    const panY = (offsetY / 100) * Math.max(maxPanY, 40);
    const drawX = PHOTO_CENTER_X - drawW / 2 + panX;
    const drawY = PHOTO_CENTER_Y - drawH / 2 + panY;

    ctx.fillStyle = "#3a2340";
    ctx.fillRect(PHOTO_CENTER_X - PHOTO_RADIUS, PHOTO_CENTER_Y - PHOTO_RADIUS, diameter, diameter);
    ctx.drawImage(photoImage, drawX, drawY, drawW, drawH);
  } else {
    const emptyFill = ctx.createRadialGradient(
      PHOTO_CENTER_X,
      PHOTO_CENTER_Y - 40,
      20,
      PHOTO_CENTER_X,
      PHOTO_CENTER_Y,
      PHOTO_RADIUS,
    );
    emptyFill.addColorStop(0, "#4c2c58");
    emptyFill.addColorStop(1, "#3a2340");
    ctx.fillStyle = emptyFill;
    ctx.fillRect(
      PHOTO_CENTER_X - PHOTO_RADIUS,
      PHOTO_CENTER_Y - PHOTO_RADIUS,
      PHOTO_RADIUS * 2,
      PHOTO_RADIUS * 2,
    );

    // Dashed inner ring
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = 3;
    ctx.setLineDash([14, 12]);
    ctx.beginPath();
    ctx.arc(PHOTO_CENTER_X, PHOTO_CENTER_Y, 194, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Large crisp initials
    const initials = extractInitials(displayName);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffa6cc";
    ctx.font = `800 132px ${FONT_FAMILY}`;
    ctx.fillText(initials, PHOTO_CENTER_X, PHOTO_CENTER_Y - 12);

    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    ctx.font = `700 22px ${FONT_FAMILY}`;
    ctx.fillText("TRASA 2027", PHOTO_CENTER_X, PHOTO_CENTER_Y + 96);
  }

  ctx.restore();

  // Outer gradient ring
  ctx.save();
  const ringGrad = ctx.createLinearGradient(
    PHOTO_CENTER_X - PHOTO_RING_RADIUS,
    PHOTO_CENTER_Y - PHOTO_RING_RADIUS,
    PHOTO_CENTER_X + PHOTO_RING_RADIUS,
    PHOTO_CENTER_Y + PHOTO_RING_RADIUS,
  );
  ringGrad.addColorStop(0, "#6c5cff");
  ringGrad.addColorStop(0.5, "#6c5cff");
  ringGrad.addColorStop(1, "#ffa6cc");
  ctx.strokeStyle = ringGrad;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(PHOTO_CENTER_X, PHOTO_CENTER_Y, PHOTO_RING_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 12. Phase-aware headline block
  const phaseOption = PHASE_OPTIONS.find((opt) => opt.id === phase) ?? PHASE_OPTIONS[0];
  ctx.save();
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = "#ffffff";
  ctx.font = `800 70px ${FONT_FAMILY}`;
  ctx.fillText(phaseOption.headline, 80, 330);

  let headlineY = 402;
  ctx.fillStyle = "#ffa6cc";
  let headlineFontSize = 60;
  ctx.font = `800 ${headlineFontSize}px ${FONT_FAMILY}`;
  let headlineLines = wrapTextLines(ctx, "Trasie Liderów Jutra!", 440, 2);
  if (headlineLines.length === 2 && ctx.measureText(headlineLines[1]).width > 440) {
    headlineFontSize = 54;
    ctx.font = `800 ${headlineFontSize}px ${FONT_FAMILY}`;
    headlineLines = wrapTextLines(ctx, "Trasie Liderów Jutra!", 440, 2);
  }
  for (const line of headlineLines) {
    ctx.fillText(line, 80, headlineY);
    headlineY += headlineFontSize + 10;
  }

  // Divider pill 90x7px #ffa6cc
  const pillY = headlineY - headlineFontSize + 24;
  ctx.fillStyle = "#ffa6cc";
  drawRoundedRectPath(ctx, 80, pillY, 90, 7, 4);
  ctx.fill();

  // Student Name
  const resolvedName = displayName.trim() || "Imię i nazwisko";
  let nameFontSize = 44;
  ctx.font = `700 ${nameFontSize}px ${FONT_FAMILY}`;
  let nameLines = wrapTextLines(ctx, resolvedName, 420, 2);
  if (nameLines.length > 1 && ctx.measureText(nameLines[0]).width > 420) {
    nameFontSize = 36;
    ctx.font = `700 ${nameFontSize}px ${FONT_FAMILY}`;
    nameLines = wrapTextLines(ctx, resolvedName, 420, 2);
  }

  ctx.fillStyle = "#ffffff";
  let textCursorY = pillY + 62;
  for (const line of nameLines) {
    ctx.fillText(line, 80, textCursorY);
    textCursorY += nameFontSize + 10;
  }

  // Role / School
  const resolvedRole = roleText.trim();
  if (resolvedRole) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
    let roleFontSize = 28;
    ctx.font = `500 ${roleFontSize}px ${FONT_FAMILY}`;
    let roleLines = wrapTextLines(ctx, resolvedRole, 420, 2);
    if (roleLines.some((l) => ctx.measureText(l).width > 420)) {
      roleFontSize = 25;
      ctx.font = `500 ${roleFontSize}px ${FONT_FAMILY}`;
      roleLines = wrapTextLines(ctx, resolvedRole, 420, 2);
    }
    textCursorY += 4;
    for (const line of roleLines) {
      if (textCursorY > 785) break;
      ctx.fillText(line, 80, textCursorY);
      textCursorY += roleFontSize + 9;
    }
  }
  ctx.restore();

  // 13. Footer divider line at y=812 (920x2px)
  ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
  ctx.fillRect(80, 812, 920, 2);

  // 14. Footer city, date, voivodeship, domain
  ctx.save();
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  let cityFontSize = 58;
  ctx.font = `800 ${cityFontSize}px ${FONT_FAMILY}`;
  while (cityFontSize > 30 && ctx.measureText(city.city).width > 620) {
    cityFontSize -= 2;
    ctx.font = `800 ${cityFontSize}px ${FONT_FAMILY}`;
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillText(city.city, 80, 898);

  const formattedDate = `${formatIsoDateToPl(city.isoDate)} · ${TRASA_HOURS}`;
  ctx.fillStyle = "#ffa6cc";
  ctx.font = `600 30px ${FONT_FAMILY}`;
  ctx.fillText(formattedDate, 80, 948);

  ctx.fillStyle = "rgba(255, 255, 255, 0.74)";
  ctx.font = `500 26px ${FONT_FAMILY}`;
  ctx.fillText(`woj. ${city.voivodeship}`, 80, 990);

  ctx.textAlign = "right";
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 26px ${FONT_FAMILY}`;
  ctx.fillText("liderzyjutra.com", 1000, 948);
  ctx.restore();
}

function buildDefaultCaption(cityName: string): string {
  return `Widzimy się na Trasie Liderów Jutra 2027 - ${cityName}! 🚀 Kto jeszcze będzie z tego miasta?`;
}

function extractApiErrorMessage(payload: unknown): string {
  if (!payload || typeof payload !== "object") {
    return "Nie udało się opublikować posta. Spróbuj ponownie za chwilę.";
  }
  const obj = payload as Record<string, unknown>;
  if (typeof obj.message === "string" && obj.message.trim()) {
    return obj.message;
  }
  if (Array.isArray(obj.message) && typeof obj.message[0] === "string") {
    return obj.message[0];
  }
  if (typeof obj.error === "string" && obj.error.trim()) {
    return obj.error;
  }
  return "Nie udało się opublikować posta. Sprawdź treść i spróbuj ponownie.";
}

export function WizytowkaGenerator({
  city,
  defaultName = "",
  defaultRole = "",
  isAuthenticated,
}: WizytowkaGeneratorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const photoObjectUrlRef = useRef<string | null>(null);
  const hasSyncedDefaultNameRef = useRef(Boolean(defaultName));

  const [name, setName] = useState(defaultName.slice(0, 40));
  const [role, setRole] = useState(defaultRole.slice(0, 70));
  const [phase, setPhase] = useState<WizytowkaPhase>(() => detectInitialPhase(city.isoDate));
  const [photoImage, setPhotoImage] = useState<HTMLImageElement | null>(null);
  const [photoFileName, setPhotoFileName] = useState<string>("");
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [isDownloading, setIsDownloading] = useState(false);

  // Feed publish state
  const [showComposer, setShowComposer] = useState(false);
  const [caption, setCaption] = useState(() => buildDefaultCaption(city.city));
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishedSuccess, setPublishedSuccess] = useState(false);

  // Sync default name once when currentUser finishes loading
  useEffect(() => {
    if (defaultName && !hasSyncedDefaultNameRef.current) {
      hasSyncedDefaultNameRef.current = true;
      setName(defaultName.slice(0, 40));
    }
  }, [defaultName]);

  // Reset phase & default caption when switching between unlocked cities
  useEffect(() => {
    setPhase(detectInitialPhase(city.isoDate));
    setCaption(buildDefaultCaption(city.city));
    setPublishedSuccess(false);
    setPublishError(null);
  }, [city.slug, city.city, city.isoDate]);

  // Cleanup object URL on unmount
  useEffect(() => {
    return () => {
      if (photoObjectUrlRef.current) {
        URL.revokeObjectURL(photoObjectUrlRef.current);
      }
    };
  }, []);

  const canvasAccessibleLabel = useMemo(
    () => `Podgląd wizytówki Trasy Liderów Jutra 2027 dla miasta ${city.city}`,
    [city.city],
  );

  // Render canvas whenever any input changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawWizytowkaCanvas(canvas, {
      city,
      phase,
      displayName: name,
      roleText: role,
      photoImage,
      zoom,
      offsetX,
      offsetY,
    });
  }, [city, phase, name, role, photoImage, zoom, offsetX, offsetY]);

  const handlePhotoSelect = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setPhotoError(null);
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
      setPhotoError("Wybierz plik JPG, PNG lub WebP.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setPhotoError("Maksymalny rozmiar zdjęcia to 8 MB.");
      event.target.value = "";
      return;
    }

    const nextUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (photoObjectUrlRef.current) {
        URL.revokeObjectURL(photoObjectUrlRef.current);
      }
      photoObjectUrlRef.current = nextUrl;
      setPhotoImage(img);
      setPhotoFileName(file.name);
      setZoom(1);
      setOffsetX(0);
      setOffsetY(0);
    };
    img.onerror = () => {
      URL.revokeObjectURL(nextUrl);
      setPhotoError("Nie udało się wczytać zdjęcia. Spróbuj innego pliku.");
    };
    img.src = nextUrl;
  }, []);

  const handleRemovePhoto = useCallback(() => {
    if (photoObjectUrlRef.current) {
      URL.revokeObjectURL(photoObjectUrlRef.current);
      photoObjectUrlRef.current = null;
    }
    setPhotoImage(null);
    setPhotoFileName("");
    setPhotoError(null);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  const handleResetFraming = useCallback(() => {
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
  }, []);

  const handleDownloadPng = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setIsDownloading(true);
    canvas.toBlob(
      (blob) => {
        setIsDownloading(false);
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `trasa-liderow-jutra-${city.slug}.png`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      },
      "image/png",
      1,
    );
  }, [city.slug]);

  const handlePublishToFeed = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const trimmedCaption = caption.trim();
    if (trimmedCaption.length < 3) {
      setPublishError("Wpisz krótki opis przed publikacją na Feedzie.");
      return;
    }

    setPublishError(null);
    setPublishedSuccess(false);
    setIsPublishing(true);

    try {
      const jpegBlob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((b) => resolve(b), "image/jpeg", 0.92);
      });

      if (!jpegBlob) {
        setPublishError("Nie udało się wygenerować obrazu wizytówki.");
        setIsPublishing(false);
        return;
      }

      const formData = new FormData();
      formData.append("image", jpegBlob, `wizytowka-${city.slug}.jpg`);
      formData.append("content", trimmedCaption);
      formData.append("category", "trasa");
      formData.append("wizytowkaCity", city.slug);

      const response = await fetch("/api/social/posts", {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!response.ok) {
        let errorPayload: unknown = null;
        try {
          errorPayload = await response.json();
        } catch {
          errorPayload = null;
        }
        setPublishError(extractApiErrorMessage(errorPayload));
        setIsPublishing(false);
        return;
      }

      setPublishedSuccess(true);
      setShowComposer(false);
    } catch {
      setPublishError("Błąd połączenia z serwerem. Spróbuj ponownie.");
    } finally {
      setIsPublishing(false);
    }
  }, [caption, city.slug]);

  return (
    <Card className="overflow-hidden border-[#E9DDF0] bg-white shadow-lg">
      <div
        className="h-1.5 w-full"
        style={{
          background: "linear-gradient(90deg, #2E1C2E 0%, #6C5CFF 55%, #FFA6CC 100%)",
        }}
      />
      <CardHeader className="pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge className="w-fit border-0 bg-[#6C5CFF]/10 px-3 py-1 text-xs font-bold text-[#3C22A9] hover:bg-[#6C5CFF]/10">
            <Sparkles className="mr-1.5 size-3.5 text-[#6C5CFF]" />
            Wizytówka Trasy 2027 · 1080×1080 px
          </Badge>
          <span className="text-xs font-semibold text-[#5D4A62]">
            {city.city} · {formatIsoDateToPl(city.isoDate)}
          </span>
        </div>
        <CardTitle className="mt-2 text-2xl font-extrabold tracking-tight text-[#2E1C2E]">
          Wygeneruj swoją Wizytówkę Trasy Liderów Jutra
        </CardTitle>
        <CardDescription className="text-sm text-[#5D4A62]">
          Dodaj zdjęcie, ustaw swój podpis i pochwal się udziałem - pobierz gotowy kwadrat PNG na
          Instagrama lub LinkedIna albo jednym kliknięciem wrzuć na nasz Feed społeczności!
        </CardDescription>
      </CardHeader>

      <CardContent className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Live 1080×1080 Canvas Preview */}
        <div className="space-y-3 lg:col-span-6">
          <div className="relative mx-auto aspect-square w-full max-w-[520px] overflow-hidden rounded-2xl border-2 border-[#E9DDF0] bg-[#2E1C2E] shadow-xl">
            <canvas
              ref={canvasRef}
              width={CANVAS_SIZE}
              height={CANVAS_SIZE}
              role="img"
              aria-label={canvasAccessibleLabel}
              className="block h-full w-full"
            />
          </div>
          <p className="text-center text-[11px] font-medium text-[#5D4A62]">
            Podgląd na żywo w rozdzielczości 1080×1080 px (bez znaków wodnych firm trzecich).
          </p>
        </div>

        {/* Right: Interactive Form Controls & Publish Actions */}
        <div className="space-y-5 lg:col-span-6">
          {/* Phase selector */}
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide text-[#2E1C2E]">
              Nagłówek wizytówki
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {PHASE_OPTIONS.map((option) => {
                const isSelected = phase === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setPhase(option.id)}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-xs font-bold transition-colors",
                      isSelected
                        ? "border-[#2E1C2E] bg-[#2E1C2E] text-[#FFA6CC]"
                        : "border-[#E9DDF0] bg-[#FAF6FA] text-[#2E1C2E] hover:border-[#6C5CFF]",
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Name & Role inputs */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="wizytowka-name"
                  className="text-xs font-bold text-[#2E1C2E]"
                >
                  Imię i nazwisko
                </label>
                <span className="text-[11px] text-[#5D4A62]">{name.length}/40</span>
              </div>
              <input
                id="wizytowka-name"
                type="text"
                maxLength={40}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="np. Anna Kowalska"
                className="w-full rounded-xl border border-[#DFD1E4] bg-[#FAF6FA] px-3.5 py-2.5 text-sm text-[#2E1C2E] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="wizytowka-role"
                  className="text-xs font-bold text-[#2E1C2E]"
                >
                  Rola / Szkoła (opcjonalnie)
                </label>
                <span className="text-[11px] text-[#5D4A62]">{role.length}/70</span>
              </div>
              <input
                id="wizytowka-role"
                type="text"
                maxLength={70}
                value={role}
                onChange={(event) => setRole(event.target.value)}
                placeholder="np. Uczestnik · Liceum / Pasjonat AI"
                className="w-full rounded-xl border border-[#DFD1E4] bg-[#FAF6FA] px-3.5 py-2.5 text-sm text-[#2E1C2E] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
              />
            </div>
          </div>

          {/* Photo upload & framing sliders */}
          <div className="space-y-3 rounded-2xl border border-[#E9DDF0] bg-[#FAF6FA] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#2E1C2E]">
                Twoje zdjęcie w kółku (opcjonalnie)
              </span>
              {photoFileName && (
                <span className="max-w-[200px] truncate text-[11px] text-[#5D4A62]">
                  {photoFileName}
                </span>
              )}
            </div>

            <input
              ref={fileInputRef}
              id="wizytowka-photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoSelect}
              className="sr-only"
            />

            <div className="flex flex-wrap gap-2">
              <label
                htmlFor="wizytowka-photo"
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#6C5CFF] bg-white px-4 py-2 text-xs font-bold text-[#2E1C2E] transition-colors hover:bg-[#F3F1FF]"
              >
                <ImagePlus className="size-4 text-[#6C5CFF]" />
                {photoImage ? "Zmień zdjęcie" : "Dodaj zdjęcie (JPG/PNG/WebP)"}
              </label>

              {photoImage && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50"
                >
                  <Trash2 className="size-3.5" />
                  Usuń
                </button>
              )}
            </div>

            <p className="text-[11px] leading-snug text-[#5D4A62]">
              Dodając zdjęcie, potwierdzasz prawo do publikacji swojego wizerunku (nie wrzucaj zdjęć
              innych osób bez ich zgody).
            </p>

            {photoError && (
              <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                <AlertCircle className="size-3.5 shrink-0" />
                {photoError}
              </p>
            )}

            {photoImage && (
              <div className="space-y-3 border-t border-[#E9DDF0] pt-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2E1C2E]">
                    <SlidersHorizontal className="size-3.5 text-[#6C5CFF]" />
                    Kadrowanie zdjęcia
                  </span>
                  <button
                    type="button"
                    onClick={handleResetFraming}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6C5CFF] hover:underline"
                  >
                    <RotateCcw className="size-3" />
                    Resetuj kadr
                  </button>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-medium text-[#5D4A62]">
                    <label htmlFor="wizytowka-zoom">Przybliżenie (Zoom)</label>
                    <span>{zoom.toFixed(2)}×</span>
                  </div>
                  <input
                    id="wizytowka-zoom"
                    type="range"
                    min={1}
                    max={3}
                    step={0.05}
                    value={zoom}
                    onChange={(event) => setZoom(Number(event.target.value))}
                    className="h-2 w-full cursor-pointer accent-[#6C5CFF]"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-medium text-[#5D4A62]">
                      <label htmlFor="wizytowka-pan-x">Pozycja X (lewo/prawo)</label>
                      <span>{offsetX}%</span>
                    </div>
                    <input
                      id="wizytowka-pan-x"
                      type="range"
                      min={-100}
                      max={100}
                      step={2}
                      value={offsetX}
                      onChange={(event) => setOffsetX(Number(event.target.value))}
                      className="h-2 w-full cursor-pointer accent-[#6C5CFF]"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-medium text-[#5D4A62]">
                      <label htmlFor="wizytowka-pan-y">Pozycja Y (góra/dół)</label>
                      <span>{offsetY}%</span>
                    </div>
                    <input
                      id="wizytowka-pan-y"
                      type="range"
                      min={-100}
                      max={100}
                      step={2}
                      value={offsetY}
                      onChange={(event) => setOffsetY(Number(event.target.value))}
                      className="h-2 w-full cursor-pointer accent-[#6C5CFF]"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Primary Actions */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              disabled={isDownloading}
              onClick={handleDownloadPng}
              className="h-11 flex-1 rounded-xl bg-[#2E1C2E] px-5 text-sm font-bold normal-case tracking-normal text-white hover:bg-[#3A2046]"
            >
              {isDownloading ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <Download className="mr-2 size-4 text-[#FFA6CC]" />
              )}
              Pobierz wizytówkę PNG
            </Button>

            {ENABLE_SOCIAL_FEED_PUBLISH && isAuthenticated && (
              <Button
                type="button"
                onClick={() => {
                  setPublishError(null);
                  setPublishedSuccess(false);
                  setShowComposer((prev) => !prev);
                }}
                className="h-11 flex-1 rounded-xl bg-[#6C5CFF] px-5 text-sm font-bold normal-case tracking-normal text-white hover:bg-[#5A49F5]"
              >
                <Send className="mr-2 size-4" />
                Opublikuj na naszym Feedzie!
              </Button>
            )}
          </div>

          {/* Inline Feed Composer (Authenticated) */}
          {ENABLE_SOCIAL_FEED_PUBLISH && isAuthenticated && showComposer && (
            <div className="space-y-3 rounded-2xl border-2 border-[#6C5CFF]/40 bg-[#F3F1FF]/60 p-4">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="wizytowka-feed-caption"
                  className="text-xs font-bold text-[#2E1C2E]"
                >
                  Podpis do posta w Społeczności (kategoria: Trasa 2027)
                </label>
                <span className="text-[11px] text-[#5D4A62]">{caption.length}/500</span>
              </div>
              <textarea
                id="wizytowka-feed-caption"
                rows={3}
                maxLength={500}
                value={caption}
                onChange={(event) => {
                  setCaption(event.target.value);
                  setPublishError(null);
                }}
                placeholder="Napisz kilka słów do uczestników..."
                className="w-full rounded-xl border border-[#DFD1E4] bg-white px-3.5 py-2.5 text-sm text-[#2E1C2E] focus:border-[#6C5CFF] focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
              />
              <p className="text-[11px] text-[#5D4A62]">
                Wizytówka i opis przechodzą automatyczną moderację bezpieczeństwa przed publikacją.
              </p>

              {publishError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <span>{publishError}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowComposer(false)}
                  className="h-9 rounded-xl border-[#DFD1E4] bg-white px-4 text-xs font-semibold normal-case tracking-normal text-[#2E1C2E]"
                >
                  Anuluj
                </Button>
                <Button
                  type="button"
                  disabled={isPublishing}
                  onClick={() => void handlePublishToFeed()}
                  className="h-9 rounded-xl bg-[#6C5CFF] px-4 text-xs font-bold normal-case tracking-normal text-white hover:bg-[#5A49F5]"
                >
                  {isPublishing ? (
                    <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                  ) : (
                    <Send className="mr-1.5 size-3.5" />
                  )}
                  {isPublishing ? "Publikowanie..." : "Wrzuć wizytówkę na Feed"}
                </Button>
              </div>
            </div>
          )}

          {/* Published Confirmation */}
          {ENABLE_SOCIAL_FEED_PUBLISH && publishedSuccess && (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="flex items-center gap-2 text-sm font-bold">
                <CheckCircle2 className="size-5 shrink-0 text-emerald-600" />
                Twoja wizytówka jest już na Feedzie Społeczności!
              </span>
              <Link
                to="/spolecznosc"
                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-800"
              >
                Zobacz swój post w Społeczności
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          )}

          {/* Guest prompt */}
          {ENABLE_SOCIAL_FEED_PUBLISH && !isAuthenticated && (
            <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-[#6C5CFF]/50 bg-[#FAF6FA] p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-[#5D4A62]">
                <strong className="text-[#2E1C2E]">Chcesz opublikować ją jednym kliknięciem?</strong>{" "}
                Zaloguj się, aby od razu wrzucić swoją wizytówkę na Feed społeczności i zdobyć
                odznakę!
              </p>
              <Button
                asChild
                size="sm"
                className="shrink-0 rounded-xl bg-[#6C5CFF] px-4 text-xs font-bold normal-case tracking-normal text-white hover:bg-[#5A49F5]"
              >
                <Link to="/auth/login">
                  <LogIn className="mr-1.5 size-3.5" />
                  Zaloguj się
                </Link>
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
