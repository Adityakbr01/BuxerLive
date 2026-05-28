import { CATEGORIES } from "@/modules/news/utils/types";

export const CATEGORY_META: Record<string, { labelHindi: string; emoji: string; colors: [string, string] }> = {
  local: { labelHindi: "स्थानीय", emoji: "📍", colors: ["#208AEF", "#1554A0"] },
  crime: { labelHindi: "अपराध", emoji: "⚖️", colors: ["#E53935", "#8E1C19"] },
  politics: { labelHindi: "राजनीति", emoji: "🗳️", colors: ["#FF9800", "#C55A11"] },
  education: { labelHindi: "शिक्षा", emoji: "📚", colors: ["#4CAF50", "#2E7D32"] },
  sports: { labelHindi: "खेल", emoji: "🏆", colors: ["#00BCD4", "#00838F"] },
  health: { labelHindi: "स्वास्थ्य", emoji: "🏥", colors: ["#EC407A", "#AD1457"] },
  employment: { labelHindi: "रोजगार", emoji: "💼", colors: ["#7E57C2", "#4527A0"] },
  weather: { labelHindi: "मौसम", emoji: "☁️", colors: ["#26C6DA", "#006064"] },
  accident: { labelHindi: "हादसा", emoji: "⚠️", colors: ["#FF5722", "#BF360C"] },
  development: { labelHindi: "विकास", emoji: "🏗️", colors: ["#8D6E63", "#4E342E"] },
  religion: { labelHindi: "धर्म", emoji: "🛕", colors: ["#FFD54F", "#F57F17"] },
  entertainment: { labelHindi: "मनोरंजन", emoji: "🎬", colors: ["#AB47BC", "#6A1B9A"] },
};

export function getCategories() {
  return CATEGORIES.map((cat) => ({
    ...cat,
    meta: CATEGORY_META[cat.key] || {
      labelHindi: cat.label,
      emoji: "📰",
      colors: ["#666", "#444"] as [string, string],
    },
  }));
}

export type EnrichedCategory = ReturnType<typeof getCategories>[number];
