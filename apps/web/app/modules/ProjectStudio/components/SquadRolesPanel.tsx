import { Copy, ExternalLink, MessageSquare, ShieldAlert, Users } from "lucide-react";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";

import {
  buildSquadInviteMessage,
  buildStandupMessage,
  SQUAD_ROLES,
  TEENBOND_LIVE_URL,
} from "../projectStudio.data";

import type { ProjectStudioState, SquadRoleId } from "../projectStudio.data";

interface SquadRolesPanelProps {
  state: ProjectStudioState;
  onUpdateRole: (roleId: SquadRoleId, patch: { memberAlias?: string; focusNote?: string }) => void;
  onCopyText: (text: string, successMessage: string) => void;
}

export function SquadRolesPanel({ state, onUpdateRole, onCopyText }: SquadRolesPanelProps) {
  return (
    <div className="space-y-5">
      {/* Privacy reminder */}
      <div className="flex items-start gap-3 rounded-xl border border-[#FFA6CC]/50 bg-[#FFA6CC]/15 p-4 text-sm text-[#2E1C2E]">
        <ShieldAlert className="mt-0.5 size-5 shrink-0 text-[#3C22A9]" />
        <p>
          <strong>Prywatność zespołu (RODO):</strong> wszystkie role zapisują się wyłącznie w Twojej
          przeglądarce. Wpisuj tylko <strong>imiona lub pseudonimy</strong> (np. „Ania”, „Kuba_dev”)
          — bez nazwisk, numerów telefonów i danych wrażliwych.
        </p>
      </div>

      {/* Action copy bar */}
      <Card className="border-[#E9DDF0] bg-white">
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-[#2E1C2E]">
              Szybka koordynacja na Discordzie / WhatsAppie
            </p>
            <p className="text-xs text-[#5D4A62]">
              Skopiuj gotową wiadomość zamiast przepisywać statusy ręcznie.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                onCopyText(
                  buildSquadInviteMessage(state),
                  "Skopiowano zaproszenie zespołu do schowka!",
                )
              }
              className="gap-1.5 border-[#D8C7E2] normal-case tracking-normal text-[#2E1C2E]"
            >
              <Users className="size-4 text-[#6C5CFF]" />
              Kopiuj zaproszenie
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() =>
                onCopyText(
                  buildStandupMessage(state),
                  "Skopiowano daily standup do schowka!",
                )
              }
              className="gap-1.5 bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5A49F5]"
            >
              <Copy className="size-4" />
              Kopiuj daily standup
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 4 Squad role cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {SQUAD_ROLES.map((role) => {
          const assignment = state.squad[role.id];
          const inputAliasId = `role-alias-${role.id}`;
          const inputNoteId = `role-note-${role.id}`;
          return (
            <Card key={role.id} className="overflow-hidden border-[#E9DDF0] bg-white">
              <div className="h-1.5 w-full" style={{ background: role.accentBg }} />
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-base font-bold text-[#2E1C2E]">{role.title}</CardTitle>
                    <CardDescription className="mt-0.5 text-xs text-[#5D4A62]">
                      {role.mission}
                    </CardDescription>
                  </div>
                  <Badge className="border-0 bg-[#6C5CFF]/10 text-[10px] font-semibold text-[#3C22A9]">
                    {role.motivatorHint}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label htmlFor={inputAliasId} className="text-xs font-semibold text-[#2E1C2E]">
                    Imię lub pseudonim
                  </Label>
                  <Input
                    id={inputAliasId}
                    fieldSize="sm"
                    value={assignment.memberAlias}
                    onChange={(e) => onUpdateRole(role.id, { memberAlias: e.target.value })}
                    placeholder="np. Maja lub Alex_UI"
                    className="mt-1 bg-[#FAF6FA]"
                  />
                </div>
                <div>
                  <Label htmlFor={inputNoteId} className="text-xs font-semibold text-[#2E1C2E]">
                    Najważniejszy rezultat tej osoby
                  </Label>
                  <Input
                    id={inputNoteId}
                    fieldSize="sm"
                    value={assignment.focusNote}
                    onChange={(e) => onUpdateRole(role.id, { focusNote: e.target.value })}
                    placeholder={role.keyDeliverable}
                    className="mt-1 bg-[#FAF6FA]"
                  />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* TeenBond live bridge */}
      <Card
        className="border-0 text-white"
        style={{
          background: "linear-gradient(135deg, #2e1c2e 0%, #3a2046 50%, #3c22a9 100%)",
        }}
      >
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFA6CC]">
              <MessageSquare className="size-3.5" />
              Integracja z TeenBond
            </p>
            <h3 className="text-base font-bold text-white">
              Zanim ruszycie z zadaniami, sprawdźcie chemię zespołu na żywo
            </h3>
            <p className="max-w-xl text-xs text-white/80">
              Zagrajcie 15–20 minut w <em>Karty Motywatorów</em> lub <em>Przetrwanie na Księżycu</em>
              , żeby każdy powiedział, co naprawdę go napędza.
            </p>
          </div>
          <a
            href={TEENBOND_LIVE_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#FFA6CC] px-4 py-2.5 text-sm font-bold text-[#2E1C2E] transition-opacity hover:opacity-90"
          >
            Otwórz teenbond.com
            <ExternalLink className="size-4" />
          </a>
        </CardContent>
      </Card>
    </div>
  );
}
