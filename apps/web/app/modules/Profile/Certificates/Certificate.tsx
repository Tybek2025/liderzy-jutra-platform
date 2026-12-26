import { resolveCourseCertificatePartner } from "@repo/shared";

import { CertificateTrophy } from "~/assets/svgs";
import { Button } from "~/components/ui/button";

import type { CertificateType } from "~/types/certificate";
interface CertificateProps {
  courseName: string;
  courseCompletionDate: string;
  courseExpiryDate?: string;
  certData?: CertificateType;
  platformLogo?: string | null;
  backgroundImageUrl?: string | null;
  onOpenCertificatePreview?: (data: {
    studentName: string;
    courseName: string;
    completionDate: string;
    expiryDate?: string;
    certData?: CertificateType;
  }) => void;
}

const Certificate = ({
  courseName,
  courseCompletionDate,
  courseExpiryDate,
  certData,
  onOpenCertificatePreview,
}: CertificateProps) => {
  const resolvedCourseName = certData?.courseTitle || courseName;
  const partner = resolveCourseCertificatePartner(resolvedCourseName);

  const handlePreviewClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (onOpenCertificatePreview) {
      onOpenCertificatePreview({
        studentName: certData?.fullName || "Student Name",
        courseName: resolvedCourseName,
        completionDate: courseCompletionDate,
        expiryDate: courseExpiryDate,
        certData: certData,
      });
    }
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-4">
        <div className="relative">
          <Button
            variant="outline"
            className="flex min-h-24 max-w-64 items-center gap-2 border-2 border-[#6C5CFF]/40 bg-white p-3 text-left text-[#2E1C2E] shadow-sm transition hover:border-[#6C5CFF] hover:bg-[#FAF6FA]"
            onClick={handlePreviewClick}
          >
            <CertificateTrophy className="min-h-10 min-w-10 text-[#6C5CFF]" />
            <div className="flex flex-col overflow-x-hidden pl-2">
              <h3 className="body-sm-md truncate font-semibold text-[#2E1C2E]">
                {resolvedCourseName}
              </h3>
              {partner && (
                <span className="truncate text-[11px] font-semibold text-[#6C5CFF]">
                  × {partner.name}
                </span>
              )}
              <h4 className="details text-[#6B5A70]">{courseCompletionDate}</h4>
            </div>
          </Button>
        </div>
      </div>
    </>
  );
};

export default Certificate;
