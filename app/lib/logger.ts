type LogContext = Record<string, unknown>;

export const logger = {
  info(message: string, context?: LogContext) {
    // eslint-disable-next-line no-console
    console.info(message, context ?? {});
  },
  warn(message: string, context?: LogContext) {
    // eslint-disable-next-line no-console
    console.warn(message, context ?? {});
  },
  error(message: string, context?: LogContext) {
    console.error(message, context ?? {});
  },
};
