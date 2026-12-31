// Both processes are loopback-only. Never accept these origins from requests.
export const localApi = {
  host: "127.0.0.1",
  port: 3311,
  maxBodyBytes: 6 * 1024 * 1024,
  timeoutMs: 15000,
} as const;
export const apiAddress = localApi.host + ":" + localApi.port;
export const frontendAddress = "127.0.0.1:3310";
