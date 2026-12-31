import "server-only";

export const serverConfig = {
  serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  trustedIpHeader: process.env.TRUSTED_IP_HEADER,
  trustedCountryHeader: process.env.TRUSTED_COUNTRY_HEADER,
  loopback: process.env.NEXORA_LOOPBACK === "1",
  production: process.env.NODE_ENV === "production",
} as const;
