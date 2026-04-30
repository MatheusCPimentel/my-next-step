import { useTranslation } from "react-i18next";
import type { NAMESPACES } from "./config";

type Namespace = (typeof NAMESPACES)[number];

export function useT(ns?: Namespace | Namespace[]) {
  return useTranslation(ns);
}
