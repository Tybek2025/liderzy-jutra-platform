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
        "size-9 shrink-0 rounded-full border border-mds-border bg-mds-bg-surface/80 text-mds-text transition-colors hover:border-mds-border-strong hover:bg-mds-bg-subtle",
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
