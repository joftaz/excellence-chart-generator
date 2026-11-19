import type { Subject } from "@/lib/data/metrics";

// Shared by the chart, the girls section and the CSV export.
export const SUBJECTS: { id: Subject; label: string; color: string; /** Stronger tone used by the pies and percentages */ strong: string }[] = [
  { id: "math", label: "מתמטיקה", color: "#c9a257", strong: "#c6943c" },
  { id: "tech", label: "הייטק", color: "#21c1bc", strong: "#00b5b1" },
  { id: "physics", label: "פיזיקה", color: "#86b14a", strong: "#7fa443" },
  { id: "cs", label: "מדעי המחשב", color: "#d38b9c", strong: "#bd7986" },
];
