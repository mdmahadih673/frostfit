import { toast } from "@/components/ui/toast";

type ToastKind = "success" | "error" | "info" | "warning";

const titles: Record<ToastKind, string> = {
  success: "Done",
  error: "Something went wrong",
  info: "Notice",
  warning: "Check this",
};

export function showToast(message: string, kind: ToastKind = "info") {
  const description = message.trim();
  if (!description) return;
  toast.add({
    title: titles[kind],
    description,
    type: kind,
    priority: kind === "error" ? "high" : "low",
    timeout: kind === "error" ? 6500 : 4000,
  });
}
