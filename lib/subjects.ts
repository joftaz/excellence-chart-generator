import type { Subject } from "@/lib/data/metrics";

// Shared by the chart, the girls section and the CSV export.
export const SUBJECTS: { id: Subject; label: string; color: string }[] = [
  { id: "math", label: "מתמטיקה", color: "#c9a257" },
  { id: "tech", label: "הייטק", color: "#21c1bc" },
  { id: "physics", label: "פיזיקה", color: "#86b14a" },
  { id: "cs", label: "מדעי המחשב", color: "#d38b9c" },
];
