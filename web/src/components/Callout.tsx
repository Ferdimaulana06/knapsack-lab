import type { JSX, ReactNode } from "react";

export type CalloutVariant = "perhatikan" | "kesalahan" | "coba";

export interface CalloutProps {
  variant: CalloutVariant;
  title?: string;
  children: ReactNode;
}

const DEFAULT_TITLES: Record<CalloutVariant, string> = {
  perhatikan: "Perhatikan",
  kesalahan: "Kesalahan umum",
  coba: "Coba sendiri",
};

export function Callout({ variant, title, children }: CalloutProps): JSX.Element {
  return (
    <aside className={`kl-callout kl-callout-${variant}`}>
      <p className="kl-callout-title">{title ?? DEFAULT_TITLES[variant]}</p>
      <div>{children}</div>
    </aside>
  );
}
