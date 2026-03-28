import { useCallback } from "react";
import { useIntl } from "react-intl";

export function useTranslation() {
  const { formatMessage } = useIntl();

  const t = useCallback(
    (id: string, values?: Record<string, string | number>) =>
      formatMessage({ id }, values),
    [formatMessage]
  );

  return { t };
}
