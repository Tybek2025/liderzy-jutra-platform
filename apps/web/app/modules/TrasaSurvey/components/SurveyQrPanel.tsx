import { Check, ClipboardList, Copy, Download, MapPin, Maximize2, Minimize2, QrCode } from "lucide-react";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import { useEffect, useMemo, useRef, useState } from "react";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { cn } from "~/lib/utils";
import { getTrasaCityBySlug } from "~/modules/Trasa/trasa.data";

import { TOUR_CITIES, getCityBySlug } from "../survey.data";

interface SurveyQrPanelProps {
  initialCity: string;
}

type QrMode = "event" | "survey";

export function SurveyQrPanel({ initialCity }: SurveyQrPanelProps) {
  const [citySlug, setCitySlug] = useState(
    TOUR_CITIES.some((c) => c.slug === initialCity) ? initialCity : "krakow",
  );
  const [qrMode, setQrMode] = useState<QrMode>("event");
  const [origin, setOrigin] = useState("https://beta.liderzyjutra.com");
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const canvasWrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isFullscreen]);

  const city = useMemo(() => getCityBySlug(citySlug) ?? TOUR_CITIES[0], [citySlug]);
  const trasaCity = useMemo(() => getTrasaCityBySlug(city.slug), [city.slug]);
  const effectiveMode: QrMode = qrMode === "event" && trasaCity ? "event" : "survey";

  const qrUrl =
    effectiveMode === "event" && trasaCity
      ? `${origin}/wydarzenie/${encodeURIComponent(city.slug)}?kod=${encodeURIComponent(trasaCity.checkinCode)}`
      : `${origin}/badanie?miasto=${encodeURIComponent(city.slug)}`;

  const pngFilename =
    effectiveMode === "event"
      ? `liderzy-jutra-wydarzenie-qr-${city.slug}.png`
      : `liderzy-jutra-badanie-qr-${city.slug}.png`;

  const fullscreenHeadline =
    effectiveMode === "event"
      ? `Zeskanuj i odblokuj hub miasta: ${city.name}!`
      : "Zeskanuj i weź udział w badaniu!";

  const fullscreenSubtitle =
    effectiveMode === "event"
      ? "Odznaka uczestnika · Agenda na żywo · Prelegenci · Partnerzy · Discord"
      : "Młodzi – Głos, Odwaga, Przyszłość · 100% anonimowe";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(qrUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadPng = () => {
    const canvas = canvasWrapperRef.current?.querySelector("canvas");
    if (!canvas) return;
    const pngUrl = canvas.toDataURL("image/png");
    const anchor = document.createElement("a");
    anchor.href = pngUrl;
    anchor.download = pngFilename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  return (
    <div className="space-y-6">
      <Card className="border-[#E8DCE8] bg-white shadow-sm">
        <CardHeader className="pb-3">
          <Badge className="mb-1 w-fit border-[#FFA6CC]/60 bg-[#FFA6CC]/25 text-[#2E1C2E]">
            <QrCode className="mr-1 h-3.5 w-3.5 text-[#6C5CFF]" />
            Kody QR do wyświetlenia w auli
          </Badge>
          <CardTitle className="text-xl font-bold text-[#2E1C2E]">
            Generator QR dla 20 miast Trasy Liderów Jutra 2027
          </CardTitle>
          <CardDescription className="text-[#5E4A5E]">
            Wybierz tryb kodu QR: check-in wydarzenia (odznaka miasta + agenda, prelegenci,
            partnerzy i Discord) albo anonimowa ankieta badawcza z Uniwersytetem Civitas.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* 2-button QR mode toggle */}
          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setQrMode("event")}
              disabled={!trasaCity}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border px-4 py-3 text-left text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm",
                effectiveMode === "event"
                  ? "border-[#2E1C2E] bg-[#2E1C2E] text-white shadow-sm"
                  : "border-[#E8DCE8] bg-[#FAF6FA] text-[#2E1C2E] hover:border-[#6C5CFF]",
              )}
            >
              <MapPin
                className={cn(
                  "h-4 w-4 shrink-0",
                  effectiveMode === "event" ? "text-[#FFA6CC]" : "text-[#6C5CFF]",
                )}
              />
              <span>QR Wydarzenia i Odznaki Miasta</span>
            </button>
            <button
              type="button"
              onClick={() => setQrMode("survey")}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border px-4 py-3 text-left text-xs font-semibold transition-all sm:text-sm",
                effectiveMode === "survey"
                  ? "border-[#2E1C2E] bg-[#2E1C2E] text-white shadow-sm"
                  : "border-[#E8DCE8] bg-[#FAF6FA] text-[#2E1C2E] hover:border-[#6C5CFF]",
              )}
            >
              <ClipboardList
                className={cn(
                  "h-4 w-4 shrink-0",
                  effectiveMode === "survey" ? "text-[#FFA6CC]" : "text-[#6C5CFF]",
                )}
              />
              <span>QR Ankiety Badawczej (Civitas)</span>
            </button>
          </div>

          <div className="grid gap-6 md:grid-cols-12 md:items-center">
            <div className="space-y-4 md:col-span-7">
              <div className="space-y-1.5">
                <label htmlFor="qr-city-select" className="text-xs font-bold text-[#2E1C2E]">
                  Wybierz miasto Trasy
                </label>
                <select
                  id="qr-city-select"
                  value={citySlug}
                  onChange={(event) => setCitySlug(event.target.value)}
                  className="w-full rounded-xl border border-[#DFD1E4] bg-[#FAF6FA] px-3.5 py-2.5 text-sm font-semibold text-[#2E1C2E] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
                >
                  {TOUR_CITIES.map((item) => (
                    <option key={item.slug} value={item.slug}>
                      {item.name} {item.week > 0 ? `— ${item.date} (${item.venue})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              {!trasaCity && qrMode === "event" && (
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-900">
                  Dla opcji „Cała Polska (Online)” dostępny jest wyłącznie kod QR ankiety badawczej.
                </p>
              )}

              <div className="rounded-xl border border-[#ECE2EC] bg-[#FAF6FA] p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#6C5CFF]">
                  {effectiveMode === "event"
                    ? "Link check-in wydarzenia w kodzie QR"
                    : "Link ankiety badawczej w kodzie QR"}
                </p>
                <p className="mt-1 break-all font-mono text-xs text-[#2E1C2E]">{qrUrl}</p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <Button
                  type="button"
                  onClick={handleDownloadPng}
                  className="h-10 rounded-xl bg-[#6C5CFF] px-4 text-xs font-semibold normal-case tracking-normal text-white hover:bg-[#5848E8]"
                >
                  <Download className="mr-1.5 h-4 w-4" />
                  Pobierz QR jako PNG
                </Button>
                <Button
                  type="button"
                  onClick={() => setIsFullscreen(true)}
                  className="h-10 rounded-xl bg-[#2E1C2E] px-4 text-xs font-semibold normal-case tracking-normal text-white hover:bg-[#3A2046]"
                >
                  <Maximize2 className="mr-1.5 h-4 w-4 text-[#FFA6CC]" />
                  Pełny ekran na rzutnik
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => void handleCopy()}
                  className="h-10 rounded-xl border-[#DFD1E4] px-4 text-xs font-semibold normal-case tracking-normal text-[#2E1C2E]"
                >
                  {copied ? (
                    <Check className="mr-1.5 h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="mr-1.5 h-4 w-4" />
                  )}
                  {copied ? "Skopiowano link!" : "Kopiuj link"}
                </Button>
              </div>
            </div>

            <div className="flex flex-col items-center md:col-span-5">
              <div className="rounded-3xl border border-[#E8DCE8] bg-white p-5 text-center shadow-md">
                <div ref={canvasWrapperRef} className="inline-block rounded-2xl bg-white p-2">
                  <QRCodeCanvas
                    value={qrUrl}
                    size={210}
                    level="M"
                    includeMargin
                    fgColor="#2E1C2E"
                    bgColor="#FFFFFF"
                  />
                </div>
                <p className="mt-2 text-base font-bold text-[#2E1C2E]">{city.name}</p>
                <p className="text-xs font-medium text-[#6C5CFF]">
                  {effectiveMode === "event" ? "Check-in & Hub Miasta" : "Ankieta Civitas"} ·{" "}
                  {city.date}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {isFullscreen && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center text-white"
          style={{
            background: "linear-gradient(135deg, #2e1c2e 0%, #3a2046 50%, #3c22a9 100%)",
          }}
        >
          <Button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="absolute right-6 top-6 rounded-xl bg-white px-4 text-xs font-bold normal-case tracking-normal text-[#2E1C2E] hover:bg-[#FAF6FA]"
          >
            <Minimize2 className="mr-1.5 h-4 w-4" />
            Zamknij (Esc)
          </Button>
          <span className="rounded-full border border-[#FFA6CC]/60 bg-[#3A2046] px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#FFA6CC]">
            {effectiveMode === "event"
              ? `Trasa Liderów Jutra 2027 · ${city.name}`
              : `Liderzy Jutra × Uniwersytet Civitas · ${city.name}`}
          </span>
          <h2 className="mt-4 text-3xl font-bold md:text-5xl">{fullscreenHeadline}</h2>
          <p className="mt-2 text-sm text-[#E6D9EA] md:text-lg">{fullscreenSubtitle}</p>
          <div className="mt-8 rounded-3xl bg-white p-6 shadow-2xl">
            <QRCodeSVG
              value={qrUrl}
              size={300}
              level="M"
              includeMargin
              fgColor="#2E1C2E"
              bgColor="#FFFFFF"
            />
          </div>
          <p className="mt-6 font-mono text-sm text-[#FFD2E6] md:text-base">{qrUrl}</p>
        </div>
      )}
    </div>
  );
}
