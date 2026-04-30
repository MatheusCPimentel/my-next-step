import "i18next";
import type en from "./locales/en";
import type { DEFAULT_NAMESPACE } from "./config";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: typeof DEFAULT_NAMESPACE;
    resources: typeof en;
    returnNull: false;
  }
}
