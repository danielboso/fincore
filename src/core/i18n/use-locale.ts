import { useTranslation } from "react-i18next"

export type AppLocale = "pt-BR" | "en-US"

export function useLocale(): AppLocale {
  const { i18n } = useTranslation()
  return (i18n.language || "pt").startsWith("pt") ? "pt-BR" : "en-US"
}
