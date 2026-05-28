import { useMemo } from "react";
import { getCategories } from "../api/categories.api";

export function useCategories() {
  return useMemo(() => getCategories(), []);
}
