import { z } from "zod";
export const inquiry = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().max(254),
  message: z.string().trim().min(10).max(2000),
  website: z.literal(""),
});
export const link = z
  .url({ protocol: /^https$/ })
  .refine((v) => URL.canParse(v) && !new URL(v).username && !new URL(v).password);
export function csvCell(value: string) {
  return (
    '"' +
    (/^[\s=+@\-＝＋－＠]/.test(value) ? "'" : "") +
    value.replaceAll('"', '""') +
    '"'
  );
}
