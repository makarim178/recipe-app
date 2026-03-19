type CalloutVariant = "error" | "warning" | "success";

const styles: Record<CalloutVariant, string> = {
  error: "bg-red-500/15 text-red-200",
  warning: "bg-amber-500/15 text-amber-200",
  success: "text-[var(--accent)]",
};

type CalloutProps = {
  variant?: CalloutVariant;
  children: React.ReactNode;
  className?: string;
};

export function Callout({
  variant = "warning",
  children,
  className = "",
}: CalloutProps) {
  return (
    <p
      className={`rounded-lg px-4 py-3 text-sm ${styles[variant]} ${className}`}
    >
      {children}
    </p>
  );
}
