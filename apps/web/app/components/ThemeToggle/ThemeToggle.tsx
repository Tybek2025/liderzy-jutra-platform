import { type LucideProps, Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";
import { match } from "ts-pattern";

import { cn } from "~/lib/utils";
import { useThemeStore } from "~/modules/Theme/themeStore";

import { Button, type ButtonProps } from "../ui/button";

type ThemeToggleProps = {
  variant?: ButtonProps["variant"];
  className?: string;
};

export default function ThemeToggle({ className, variant = "ghost" }: ThemeToggleProps) {
  const { t } = useTranslation();
  const { theme, toggleTheme } = useThemeStore();
  const label = t(theme === "light" ? "a11y.switchToDarkMode" : "a11y.switchToLightMode");

  const ToggleIcon: React.FC<LucideProps> = (props) =>
    match(theme)
      .with("light", () => <Sun aria-hidden="true" {...props} />)
      .with("dark", () => <Moon aria-hidden="true" {...props} />)
      .exhaustive();

  return (
    <Button
      type="button"
      variant={variant}
      size="icon"
      className={cn(
        "size-9 shrink-0 rounded-full border border-[#D5D7DE] bg-[#FFFFFF] text-[#111827] shadow-sm transition-colors hover:bg-[#F3F4F6] dark:border-[#3E3E52] dark:bg-[#1E1E28] dark:text-[#F5F5F8] dark:hover:bg-[#2A2A38]",
        className,
      )}
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      data-testid="theme-toggle"
    >
      <ToggleIcon className="size-4" />
    </Button>
  );
}
