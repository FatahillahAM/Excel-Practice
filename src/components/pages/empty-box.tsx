import type { ComponentProps, ReactNode } from "react";

/** The dashed box of a page or filter with nothing to show: the Indonesian `message` and what to do about it. */
export function EmptyBox({ message, children, ...props }: { message: string; children: ReactNode } & Omit<ComponentProps<"div">, "children">) {
  return (
    <div {...props} className="pg-empty">
      <p lang="id">{message}</p>
      {children}
    </div>
  );
}
