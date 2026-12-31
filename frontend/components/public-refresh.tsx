"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
export function PublicRefresh() {
  const router = useRouter();
  useEffect(() => {
    if (!("BroadcastChannel" in window)) return;
    const channel = new BroadcastChannel("portfolio-content");
    channel.onmessage = () => router.refresh();
    return () => channel.close();
  }, [router]);
  return null;
}
