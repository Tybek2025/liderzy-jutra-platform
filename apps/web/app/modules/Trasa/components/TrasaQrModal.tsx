import { Link } from "@remix-run/react";
import { ArrowRight, Copy, Download, QrCode, UserPlus, X } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";

import type { RefObject } from "react";
import type { TrasaCity } from "../trasa.data";

interface TrasaQrModalProps {
  city: TrasaCity | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNotify: (message: string) => void;
}

const DEFAULT_ORIGIN = "https://beta.liderzyjutra.com";

export function TrasaQrModal({ city, open, onOpenChange, onNotify }: TrasaQrModalProps) {
  const { t } = useTranslation();
  const [origin, setOrigin] = useState(DEFAULT_ORIGIN);
  const surveyCanvasWrapRef = useRef<HTMLDivElement | null>(null);
  const registerCanvasWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  if (!city) return null;

  const surveyUrl = `${origin}/badanie?miasto=${city.slug}`;
  const registerUrl = `${origin}/auth/register?miasto=${city.slug}`;

  const handleDownloadCanvas = (
    wrapRef: RefObject<HTMLDivElement>,
    filename: string,
    label: string,
  ) => {
    const canvas = wrapRef.current?.querySelector("canvas");
    if (!canvas) {
      onNotify("Nie udało się wygenerować pliku PNG.");
      return;
    }
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onNotify(`Pobrano kod QR (${label}) jako PNG!`);
  };

  const handleCopy = async (url: string, label: string) => {
    try {
      await navigator.clipboard.writeText(url);
      onNotify(`Skopiowano link (${label}) do schowka!`);
    } catch {
      onNotify("Nie udało się skopiować linku — zaznacz go ręcznie.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        noCloseButton
        className="max-h-[90vh] overflow-y-auto border-[#E9DDF0] bg-[#FAF6FA] p-0 sm:max-w-3xl"
      >
        <div
          className="relative rounded-t-lg px-6 pb-5 pr-12 pt-6 text-[#FFFFFF]"
          style={{
            background: "linear-gradient(135deg, #2e1c2e 0%, #3a2046 50%, #3c22a9 100%)",
          }}
        >
          <DialogClose className="absolute right-4 top-4 rounded-lg p-1.5 text-[#FFFFFF] transition hover:bg-[#FFFFFF]/15 focus:outline-none focus:ring-2 focus:ring-[#FFA6CC]">
            <X className="size-4" />
            <span className="sr-only">{t("common.button.close")}</span>
          </DialogClose>
          <DialogHeader className="text-left">
            <div
              className="mb-2 inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-[#FFA6CC]"
              style={{ backgroundColor: "rgba(255, 166, 204, 0.16)" }}
            >
              <QrCode className="size-3.5" />
              Kody QR na aulę • {city.dateLabel}.2027
            </div>
            <DialogTitle className="text-xl font-bold text-[#FFFFFF] sm:text-2xl">
              {city.city} — Kody QR miasta
            </DialogTitle>
            <DialogDescription className="text-sm text-[#EBDFF0]">{city.venue}</DialogDescription>
          </DialogHeader>
        </div>

        <div className="grid gap-5 p-6 md:grid-cols-2">
          {/* QR 1: Badanie */}
          <div className="flex flex-col items-center rounded-2xl border border-[#E9DDF0] bg-white p-5 text-center shadow-sm">
            <span className="mb-2 rounded-full bg-[#6C5CFF]/10 px-3 py-1 text-xs font-bold text-[#3C22A9]">
              QR 1 • Ankieta Badawcza na żywo
            </span>
            <p className="mb-4 text-xs text-[#5D4A62]">
              Do wyświetlenia na slajdzie podczas wydarzenia (Liderzy Jutra × Uniwersytet Civitas).
            </p>
            <div
              ref={surveyCanvasWrapRef}
              className="rounded-2xl border border-[#E9DDF0] bg-white p-3 shadow-sm"
            >
              <QRCodeCanvas
                value={surveyUrl}
                size={210}
                level="M"
                bgColor="#FFFFFF"
                fgColor="#2E1C2E"
                includeMargin={true}
              />
            </div>
            <p className="mt-3 max-w-full break-all rounded-lg bg-[#FAF6FA] px-2.5 py-1.5 text-[11px] font-medium text-[#5D4A62]">
              {surveyUrl}
            </p>
            <div className="mt-4 flex w-full flex-wrap justify-center gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() =>
                  handleDownloadCanvas(
                    surveyCanvasWrapRef,
                    `qr-badanie-${city.slug}.png`,
                    "Ankieta",
                  )
                }
                className="gap-1.5 bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5A49F5]"
              >
                <Download className="size-3.5" />
                Pobierz PNG
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleCopy(surveyUrl, "Ankieta")}
                className="gap-1.5 border-[#D8C7E2] normal-case tracking-normal text-[#2E1C2E]"
              >
                <Copy className="size-3.5" />
                Kopiuj link
              </Button>
            </div>
            <Link
              to={`/badanie?miasto=${city.slug}`}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#6C5CFF] hover:underline"
            >
              Otwórz Badanie dla miasta {city.city}
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {/* QR 2: Rejestracja */}
          <div className="flex flex-col items-center rounded-2xl border border-[#E9DDF0] bg-white p-5 text-center shadow-sm">
            <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-[#FFA6CC]/25 px-3 py-1 text-xs font-bold text-[#2E1C2E]">
              <UserPlus className="size-3.5" />
              QR 2 • Darmowe konto na Platformie
            </span>
            <p className="mb-4 text-xs text-[#5D4A62]">
              Dla uczestników chcących od razu założyć konto (wymóg 16+ lub zgoda rodzica).
            </p>
            <div
              ref={registerCanvasWrapRef}
              className="rounded-2xl border border-[#E9DDF0] bg-white p-3 shadow-sm"
            >
              <QRCodeCanvas
                value={registerUrl}
                size={210}
                level="M"
                bgColor="#FFFFFF"
                fgColor="#3C22A9"
                includeMargin={true}
              />
            </div>
            <p className="mt-3 max-w-full break-all rounded-lg bg-[#FAF6FA] px-2.5 py-1.5 text-[11px] font-medium text-[#5D4A62]">
              {registerUrl}
            </p>
            <div className="mt-4 flex w-full flex-wrap justify-center gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() =>
                  handleDownloadCanvas(
                    registerCanvasWrapRef,
                    `qr-rejestracja-${city.slug}.png`,
                    "Rejestracja",
                  )
                }
                className="gap-1.5 bg-[#2E1C2E] normal-case tracking-normal text-white hover:bg-[#3A2046]"
              >
                <Download className="size-3.5" />
                Pobierz PNG
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleCopy(registerUrl, "Rejestracja")}
                className="gap-1.5 border-[#D8C7E2] normal-case tracking-normal text-[#2E1C2E]"
              >
                <Copy className="size-3.5" />
                Kopiuj link
              </Button>
            </div>
            <Link
              to={`/auth/register?miasto=${city.slug}`}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#2E1C2E] hover:underline"
            >
              Otwórz formularz rejestracji
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
