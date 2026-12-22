export const COMMON_COOKIES = {
  PASSWORD_RECOVERY: "password_recovery",
  IS_PASSWORD_RECOVERY_PENDING: "is_password_recovery_pending",
} as const;

export const AUTH_COOKIE_TIMEOUTS = {
  PASSWORD_RECOVERY_MS: 15 * 60 * 1000, // 15 minutes
} as const;