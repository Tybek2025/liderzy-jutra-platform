import { Link } from "@remix-run/react";
import { Award, Clock, GraduationCap, MapPin, Target, Wifi } from "lucide-react";

import { getBadgeClass, getFullName } from "~/modules/Social/social.api";

import {
  getProjectHoursLabel,
  getProjectModeLabel,
  getProjectStageLabel,
  getProjectTypeLabel,
} from "../projects.data";

import { PersonAvatar } from "./PersonAvatar";

import type { CofounderProject } from "../projects.api";

const BADGE_CLASS =
  "inline-flex items-center gap-1 rounded-full border border-[#E2D6E8] bg-[#FAF6FA] px-2.5 py-1 text-[11px] font-semibold text-[#4A374C]";

export function ProjectMetaBadges({ project }: { project: CofounderProject }) {
  const isOnline = project.mode === "online";
  const place = isOnline || !project.city ? getProjectModeLabel(project.mode) : project.city;

  return (
    <div className="flex flex-wrap gap-1.5">
      <span className="inline-flex items-center gap-1 rounded-full border border-[#CBBFFF] bg-[#EDE9FF] px-2.5 py-1 text-[11px] font-bold text-[#4C35DE]">
        {getProjectTypeLabel(project.projectType)}
      </span>
      <span className={BADGE_CLASS}>
        <Target className="size-3 text-[#6C5CFF]" />
        <span>{getProjectStageLabel(project.stage)}</span>
      </span>
      <span className={BADGE_CLASS}>
        {isOnline ? (
          <Wifi className="size-3 text-[#6C5CFF]" />
        ) : (
          <MapPin className="size-3 text-[#6C5CFF]" />
        )}
        <span>{place}</span>
      </span>
      <span className={BADGE_CLASS}>
        <Clock className="size-3 text-[#6C5CFF]" />
        <span>{getProjectHoursLabel(project.hoursPerWeek)}</span>
      </span>
    </div>
  );
}

export function ProjectRolesSlots({ project }: { project: CofounderProject }) {
  const filled = project.teamMembers?.length ?? 0;
  const slotsLeft = Math.max(0, project.maxTeamSize - 1 - filled);

  return (
    <div className="space-y-1.5">
      <p className="text-[11px] font-bold uppercase tracking-wider text-[#6B5A73]">
        Szukamy ({slotsLeft} {slotsLeft === 1 ? "wolne miejsce" : "wolnych miejsc"})
      </p>
      <div className="flex flex-wrap gap-1.5">
        {project.rolesNeeded.map((role) => (
          <span
            key={role}
            className="rounded-full border border-dashed border-[#9E8CF7] bg-white px-2.5 py-1 text-[11px] font-bold text-[#3C22A9]"
          >
            {role}
          </span>
        ))}
      </div>
    </div>
  );
}

export function ProjectOwnerLine({ project }: { project: CofounderProject }) {
  const owner = project.owner;
  if (!owner) {
    return null;
  }

  const badges = (owner.badges ?? []).slice(0, 3);
  const courses = owner.completedCoursesCount ?? 0;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#EFE6F3] bg-[#FCFAFD] p-3">
      <PersonAvatar
        firstName={owner.firstName}
        lastName={owner.lastName}
        avatarUrl={owner.avatarUrl}
        sizeClass="size-10"
      />
      <div className="min-w-0 flex-1">
        <Link
          to={`/profile/${encodeURIComponent(owner.id)}`}
          className="text-sm font-extrabold text-[#2E1C2E] hover:text-[#6C5CFF] hover:underline"
        >
          {getFullName(owner.firstName, owner.lastName)}
        </Link>
        {owner.headline && (
          <p className="line-clamp-1 text-[11px] text-[#6B5A73]">{owner.headline}</p>
        )}
        <div className="mt-1 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
            <GraduationCap className="size-3" />
            <span>{courses} ukończonych kursów</span>
          </span>
          {badges.map((badge) => (
            <span
              key={badge.id}
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${getBadgeClass(badge.id)}`}
            >
              <Award className="size-3" />
              <span>{badge.label}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
