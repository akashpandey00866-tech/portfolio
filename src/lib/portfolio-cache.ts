import "server-only";
import { revalidatePath, updateTag } from "next/cache";
export const portfolioTag = "public-portfolio";
export function invalidatePortfolio() {
  updateTag(portfolioTag);
  revalidatePath("/", "layout");
}
