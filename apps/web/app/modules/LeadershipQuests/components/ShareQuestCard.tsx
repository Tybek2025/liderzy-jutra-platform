import { Check, Download, Flame, Share2, Sparkles, Trophy, Zap } from "lucide-react";
import { useState } from "react";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";

import { LEADERSHIP_SCENARIOS, getQuestRank } from "../quests.data";

import type { QuestsState } from "../quests.data";

interface ShareQuestCardProps {
  state: QuestsState;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function renderStoryPngBlob(state: QuestsState, nickname: string): Promise<Blob | null> {
  return new Promise((resolve) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      resolve(null);
      return;
    }

    const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1920);
    bgGrad.addColorStop(0, "#2E1C2E");
    bgGrad.addColorStop(0.5, "#3A2046");
    bgGrad.addColorStop(1, "#3C22A9");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1080, 1920);

    const pinkGlow = ctx.createRadialGradient(860, 320, 40, 860, 320, 460);
    pinkGlow.addColorStop(0, "rgba(255, 166, 204, 0.34)");
    pinkGlow.addColorStop(1, "rgba(255, 166, 204, 0)");
    ctx.fillStyle = pinkGlow;
    ctx.fillRect(0, 0, 1080, 1920);

    const indigoGlow = ctx.createRadialGradient(220, 1460, 40, 220, 1460, 520);
    indigoGlow.addColorStop(0, "rgba(108, 92, 255, 0.42)");
    indigoGlow.addColorStop(1, "rgba(108, 92, 255, 0)");
    ctx.fillStyle = indigoGlow;
    ctx.fillRect(0, 0, 1080, 1920);

    ctx.textAlign = "center";

    // Eyebrow pill
    drawRoundedRect(ctx, 290, 240, 500, 74, 37);
    ctx.fillStyle = "rgba(255, 166, 204, 0.18)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 166, 204, 0.55)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#FFD2E6";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText("LIDERZY JUTRA · SYMULACJE", 540, 288);

    // Main title
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 76px sans-serif";
    const displayName = nickname.trim() || "Młody Lider";
    ctx.fillText(displayName, 540, 470);

    ctx.fillStyle = "#FFA6CC";
    ctx.font = "bold 46px sans-serif";
    ctx.fillText(`Ranga: ${getQuestRank(state.totalXp)}`, 540, 550);

    // Central streak card
    drawRoundedRect(ctx, 130, 680, 820, 420, 48);
    ctx.fillStyle = "rgba(255, 255, 255, 0.10)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#FFA6CC";
    ctx.font = "bold 34px sans-serif";
    ctx.fillText("DAILY STREAK", 540, 775);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 170px sans-serif";
    ctx.fillText(`${state.streakDays}`, 540, 955);

    const streakUnit = state.streakDays === 1 ? "dzień z rzędu" : "dni z rzędu";
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.font = "600 40px sans-serif";
    ctx.fillText(streakUnit, 540, 1030);

    // Two stat pills
    drawRoundedRect(ctx, 130, 1150, 390, 230, 36);
    ctx.fillStyle = "rgba(108, 92, 255, 0.32)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#FFD2E6";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText("QUEST XP", 325, 1225);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 76px sans-serif";
    ctx.fillText(`${state.totalXp}`, 325, 1315);

    drawRoundedRect(ctx, 560, 1150, 390, 230, 36);
    ctx.fillStyle = "rgba(255, 166, 204, 0.20)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#FFD2E6";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText("SYMULACJE", 755, 1225);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 76px sans-serif";
    ctx.fillText(`${state.completedIds.length}/${LEADERSHIP_SCENARIOS.length}`, 755, 1315);

    // Footer tagline
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.font = "500 34px sans-serif";
    ctx.fillText("Ćwicz decyzje, które naprawdę liczą się w życiu.", 540, 1555);

    drawRoundedRect(ctx, 270, 1620, 540, 82, 41);
    ctx.fillStyle = "#6C5CFF";
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 32px sans-serif";
    ctx.fillText("beta.liderzyjutra.com/quests", 540, 1673);

    canvas.toBlob((blob) => resolve(blob), "image/png");
  });
}

export function ShareQuestCard({ state }: ShareQuestCardProps) {
  const [nickname, setNickname] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const rank = getQuestRank(state.totalXp);

  const handleDownload = async () => {
    setIsExporting(true);
    setStatusMessage(null);
    try {
      const blob = await renderStoryPngBlob(state, nickname);
      if (!blob) {
        setStatusMessage("Nie udało się wygenerować obrazu w tej przeglądarce.");
        return;
      }
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `liderzy-jutra-streak-${state.streakDays}.png`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      setStatusMessage("Pobrano kartę PNG 1080×1920 — gotowa na Instagram Stories!");
    } finally {
      setIsExporting(false);
    }
  };

  const handleNativeShare = async () => {
    setIsExporting(true);
    setStatusMessage(null);
    try {
      const blob = await renderStoryPngBlob(state, nickname);
      if (!blob) {
        setStatusMessage("Nie udało się przygotować karty do udostępnienia.");
        return;
      }
      const file = new File([blob], `liderzy-jutra-streak-${state.streakDays}.png`, {
        type: "image/png",
      });
      if (
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: "Mój streak w Liderach Jutra",
          text: `Mam ${state.streakDays} dni serii i ${state.totalXp} XP w Symulacjach Lidera!`,
          files: [file],
        });
        setStatusMessage("Udostępniono kartę!");
      } else {
        await handleDownload();
      }
    } catch {
      setStatusMessage("Anulowano udostępnianie.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
      <div className="space-y-4 lg:col-span-7">
        <Card className="border-[#E8DCE8] bg-white shadow-sm">
          <CardHeader className="pb-3">
            <Badge className="mb-1 w-fit border-[#FFA6CC]/60 bg-[#FFA6CC]/25 text-[#2E1C2E]">
              <Sparkles className="mr-1 h-3.5 w-3.5 text-[#6C5CFF]" />
              Format 1080×1920 PNG
            </Badge>
            <CardTitle className="text-xl font-bold text-[#2E1C2E]">
              Karta na Instagram Stories, TikTok i LinkedIn
            </CardTitle>
            <CardDescription className="text-[#5E4A5E]">
              Obraz generuje się lokalnie w Twojej przeglądarce — zero danych wysyłanych na serwer.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="share-card-nickname" className="text-xs font-bold text-[#2E1C2E]">
                Twoje imię lub pseudonim na karcie (opcjonalnie)
              </label>
              <input
                id="share-card-nickname"
                type="text"
                maxLength={28}
                value={nickname}
                onChange={(event) => setNickname(event.target.value)}
                placeholder="Np. Zuzia, Kuba, Młody Lider..."
                className="w-full rounded-xl border border-[#DFD1E4] bg-[#FAF6FA] px-3.5 py-2.5 text-sm text-[#2E1C2E] placeholder:text-[#98849D] focus:border-[#6C5CFF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6C5CFF]/20"
              />
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Button
                type="button"
                disabled={isExporting}
                onClick={() => void handleDownload()}
                className="h-11 rounded-xl bg-[#6C5CFF] px-5 text-sm font-semibold normal-case tracking-normal text-white hover:bg-[#5848E8]"
              >
                <Download className="mr-2 h-4 w-4" />
                Pobierz PNG (Stories)
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={isExporting}
                onClick={() => void handleNativeShare()}
                className="h-11 rounded-xl border-[#DFD1E4] px-5 text-sm font-semibold normal-case tracking-normal text-[#2E1C2E]"
              >
                <Share2 className="mr-2 h-4 w-4 text-[#6C5CFF]" />
                Udostępnij z telefonu
              </Button>
            </div>

            {statusMessage && (
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <Check className="h-4 w-4" />
                {statusMessage}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-center lg:col-span-5">
        <div
          className="relative flex aspect-[9/16] w-full max-w-[270px] flex-col items-center justify-between overflow-hidden rounded-3xl p-5 text-center text-white shadow-xl"
          style={{
            background: "linear-gradient(135deg, #2e1c2e 0%, #3a2046 50%, #3c22a9 100%)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 top-6 h-36 w-36 rounded-full bg-[#FFA6CC]/30 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-12 bottom-10 h-36 w-36 rounded-full bg-[#6C5CFF]/35 blur-2xl"
          />

          <span className="relative rounded-full border border-[#FFA6CC]/50 bg-[#FFA6CC]/15 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-[#FFD2E6]">
            Liderzy Jutra · Symulacje
          </span>

          <div className="relative space-y-1">
            <p className="truncate text-lg font-bold">{nickname.trim() || "Młody Lider"}</p>
            <p className="text-xs font-semibold text-[#FFA6CC]">Ranga: {rank}</p>
          </div>

          <div className="relative w-full rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
            <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#FFA6CC]">
              <Flame className="h-3.5 w-3.5" />
              Daily Streak
            </p>
            <p className="mt-1 text-5xl font-bold leading-none">{state.streakDays}</p>
            <p className="mt-1 text-xs text-white/80">
              {state.streakDays === 1 ? "dzień z rzędu" : "dni z rzędu"}
            </p>
          </div>

          <div className="relative grid w-full grid-cols-2 gap-2">
            <div className="rounded-xl border border-white/15 bg-[#6C5CFF]/30 p-2.5">
              <p className="inline-flex items-center gap-0.5 text-[9px] font-bold text-[#FFD2E6]">
                <Zap className="h-2.5 w-2.5" />
                XP
              </p>
              <p className="text-lg font-bold">{state.totalXp}</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-[#FFA6CC]/20 p-2.5">
              <p className="inline-flex items-center gap-0.5 text-[9px] font-bold text-[#FFD2E6]">
                <Trophy className="h-2.5 w-2.5" />
                QUIZ
              </p>
              <p className="text-lg font-bold">
                {state.completedIds.length}/{LEADERSHIP_SCENARIOS.length}
              </p>
            </div>
          </div>

          <span className="relative rounded-full bg-[#6C5CFF] px-3 py-1 text-[9px] font-bold">
            beta.liderzyjutra.com/quests
          </span>
        </div>
      </div>
    </div>
  );
}
