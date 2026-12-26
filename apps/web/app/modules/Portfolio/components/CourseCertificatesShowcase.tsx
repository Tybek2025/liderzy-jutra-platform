import { Link } from "@remix-run/react";
import { COURSE_CERTIFICATE_PARTNERS, type CourseCertificatePartner } from "@repo/shared";
import { ArrowRight, Award, Eye } from "lucide-react";
import { useState } from "react";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "~/components/ui/dialog";
import CertificateContent from "~/modules/Profile/Certificates/CertificateContent";

const ACTIVE_COURSE_PARTNER_IDS = new Set([
  "founders-path",
  "kogito-ventures",
  "calmsie",
  "wyciskarka-potencjalu",
]);

export interface CourseCertificatesShowcaseProps {
  studentName?: string;
}

export function CourseCertificatesShowcase({ studentName }: CourseCertificatesShowcaseProps) {
  const [selectedPartner, setSelectedPartner] = useState<CourseCertificatePartner | null>(null);

  const coursePartners = COURSE_CERTIFICATE_PARTNERS.filter((partner) =>
    ACTIVE_COURSE_PARTNER_IDS.has(partner.id),
  );

  const previewName = studentName?.trim() || "Jan Kowalski";
  const todayLabel = new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-5">
      <Card className="border-[#E9DDF0] bg-white">
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg font-bold text-[#2E1C2E]">
                <Award className="size-5 text-[#6C5CFF]" />
                Oficjalne Certyfikaty Kursów (Liderzy Jutra × Partnerzy Merytoryczni)
              </CardTitle>
              <CardDescription className="mt-1 text-[#5D4A62]">
                Każdy kurs na platformie kończy się automatycznym wygenerowaniem imiennego
                certyfikatu A4 (PDF + grafika na LinkedIn) sygnowanego logotypem Liderów Jutra oraz
                partnera merytorycznego danego kursu.
              </CardDescription>
            </div>
            <Button
              asChild
              size="sm"
              className="gap-1.5 bg-[#6C5CFF] normal-case tracking-normal text-white hover:bg-[#5A49F5]"
            >
              <Link to="/courses">
                Przejdź do kursów
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-2">
          {coursePartners.map((partner) => (
            <div
              key={partner.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#E9DDF0] bg-[#FAF6FA] shadow-sm transition hover:border-[#6C5CFF]/50 hover:shadow-md"
            >
              <div className="p-3">
                <div className="overflow-hidden rounded-xl border border-[#E5DDF5] bg-white shadow-sm">
                  <CertificateContent
                    studentName={previewName}
                    courseName={partner.courseTitleSample}
                    completionDate={todayLabel}
                    lang="pl"
                    certificateId={`LJ-2026-${partner.id.slice(0, 4).toUpperCase()}`}
                  />
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-3 px-4 pb-4 pt-1">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="bg-[#2E1C2E] text-[11px] font-semibold text-white hover:bg-[#2E1C2E]">
                      Partner: {partner.name}
                    </Badge>
                    <span className="text-xs font-medium text-[#6B5A70]">
                      {partner.authorName}
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-[#2E1C2E]">
                    {partner.courseTitleSample}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedPartner(partner)}
                    className="gap-1.5 border-[#D8C7E2] bg-white normal-case tracking-normal text-[#2E1C2E] hover:bg-[#FAF6FA]"
                  >
                    <Eye className="size-4 text-[#6C5CFF]" />
                    Podgląd certyfikatu A4
                  </Button>
                  <Link
                    to="/courses"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#6C5CFF] hover:underline"
                  >
                    Zdobądź w kursie
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(selectedPartner)}
        onOpenChange={(open) => {
          if (!open) setSelectedPartner(null);
        }}
      >
        <DialogContent className="z-50 max-w-5xl border-[#E9DDF0] bg-white p-4 sm:p-6">
          {selectedPartner && (
            <>
              <DialogHeader>
                <DialogTitle className="flex flex-wrap items-center gap-2 text-[#2E1C2E]">
                  <span>{selectedPartner.courseTitleSample}</span>
                  <Badge className="bg-[#6C5CFF] text-xs text-white hover:bg-[#6C5CFF]">
                    Liderzy Jutra × {selectedPartner.name}
                  </Badge>
                </DialogTitle>
              </DialogHeader>
              <div className="mt-2 overflow-hidden rounded-xl border border-[#E5DDF5]">
                <CertificateContent
                  studentName={previewName}
                  courseName={selectedPartner.courseTitleSample}
                  completionDate={todayLabel}
                  isModal
                  lang="pl"
                  certificateId={`LJ-2026-${selectedPartner.id.slice(0, 4).toUpperCase()}`}
                />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
