import type { JSX, ReactNode } from "react";

export interface ParamPanelProps {
  title?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

export function ParamPanel({
  title = "Parameter",
  defaultOpen = false,
  children,
}: ParamPanelProps): JSX.Element {
  return (
    <details className="kl-param-panel" open={defaultOpen}>
      <summary className="kl-param-summary">{title}</summary>
      <div>{children}</div>
    </details>
  );
}
