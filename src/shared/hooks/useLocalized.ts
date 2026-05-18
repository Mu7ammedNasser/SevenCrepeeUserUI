import { useTranslation } from "react-i18next";

export function useLocalized() {
  const { i18n, t } = useTranslation();
  const isAr = i18n.language?.startsWith("ar");
  const pick = <T extends Record<string, any>>(obj: T | undefined, key: string): string => {
    if (!obj) return "";
    const ar = obj[`${key}Ar`];
    const en = obj[`${key}En`];
    return (isAr ? ar : en) || en || ar || "";
  };
  return { t, isAr, pick, lang: i18n.language };
}
