import { Link } from "@remix-run/react";
import { Rocket, Users } from "lucide-react";

type ProjectsSwitcherProps = {
  active: "feed" | "projects";
};

const ACTIVE_CLASS =
  "inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#2E1C2E] px-4 py-2 text-xs font-bold text-white shadow-sm sm:text-sm";
const IDLE_CLASS =
  "inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-[#5E4D66] transition hover:bg-[#F3EFFF] hover:text-[#2E1C2E] sm:text-sm";

export function ProjectsSwitcher({ active }: ProjectsSwitcherProps) {
  return (
    <nav className="inline-flex w-full flex-wrap gap-1 rounded-2xl border border-[#E8DCE8] bg-white p-1 shadow-sm sm:w-auto">
      <Link
        to="/spolecznosc"
        aria-current={active === "feed" ? "page" : undefined}
        className={active === "feed" ? ACTIVE_CLASS : IDLE_CLASS}
      >
        <Users className="size-4" />
        <span>Feed społeczności</span>
      </Link>
      <Link
        to="/projekty"
        aria-current={active === "projects" ? "page" : undefined}
        className={active === "projects" ? ACTIVE_CLASS : IDLE_CLASS}
      >
        <Rocket className="size-4" />
        <span>Co-Founder Match (Projekty)</span>
      </Link>
    </nav>
  );
}
