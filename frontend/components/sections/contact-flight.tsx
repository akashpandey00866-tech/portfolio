"use client";

import Link from "next/link";
import { useEffect, useTransition, useState } from "react";
import { sectionTitles,sectionPath } from "@/lib/public-sections";
import { useRouter } from "next/navigation";
import { useExperience } from "../providers/experience-provider";
import styles from "./contact-flight.module.css";

export function ContactShip() {
  return (
    <Link className={styles.launch} href="/contact">
      <span className={styles.ship} data-ship="" aria-hidden="true" />
      Contact me
    </Link>
  );
}

export function jumpWithShip(href: string) {
  const event = new CustomEvent("nx:jump", { detail: href, cancelable: true });
  return !window.dispatchEvent(event);
}

function point(el: Element) {
  const rect = (el.querySelector("[data-ship]") ?? el).getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

export function PublicFlights() {
  const { motionEnabled } = useExperience();
  const router = useRouter();
  const [traveling, startTravel] = useTransition();
  const [destination, setDestination] = useState("");

  useEffect(() => {
    let cancel: (() => void) | undefined;
    if(location.pathname==="/" && location.hash){
 const legacy=sectionPath(location.hash.slice(1));
 if(Object.hasOwn(sectionTitles,legacy.slice(1))) router.replace(legacy);
 }
    let pending: MutationObserver | undefined;
    let timeout = 0;
    function clearArrival() {
      pending?.disconnect();
      clearTimeout(timeout);
    }
    function stop() {
      cancel?.();
      clearArrival();
    }
    // The public layout survives a page change. Wait for the new form to mount.
    function focusOnArrival() {
      pending = new MutationObserver(() => {
        const input = document.querySelector<HTMLInputElement>(
          '#contact input[name="name"]',
        );
        if (!input) return;
        clearArrival();
        requestAnimationFrame(() => {
          if (input.isConnected && location.pathname === "/contact") {
            input.focus({ preventScroll: true });
            if (
              input.getBoundingClientRect().bottom > innerHeight ||
              input.getBoundingClientRect().top < 80
            )
              input.scrollIntoView({ block: "center", behavior: "instant" });
          }
        });
      });
      pending.observe(document.body, { subtree: true, childList: true });
      timeout = window.setTimeout(clearArrival, 10000);
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Tab") stop();
    };
    function launch(source: Element, url?: URL) {
      stop();
      const animate =
        motionEnabled &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const section =
        url &&
        url.pathname === location.pathname &&
        url.search === location.search
          ? document.getElementById(url.hash.slice(1) || (url.pathname==="/contact"?"contact":"home"))
          : null;
      const contact =
        section?.id === "contact"
          ? section.querySelector<HTMLInputElement>('input[name="name"]')
          : null;
      const landing =
        contact ?? section?.querySelector<HTMLElement>("h1,h2") ?? section;
      const startY = window.scrollY;
      const top = () =>
        section && section.id !== "home"
          ? Math.max(
              0,
              Math.min(
                document.documentElement.scrollHeight - innerHeight,
                window.scrollY + section.getBoundingClientRect().top - 96,
              ),
            )
          : 0;

      function arrive() {
        if (!section || !url || !landing) return;
        if (url.href !== location.href) history.pushState(null, "", url.href);
        window.scrollTo({ top: top(), behavior: "instant" });
        if (!landing.hasAttribute("tabindex") && !contact) {
          landing.tabIndex = -1;
          landing.addEventListener(
            "blur",
            () => landing.removeAttribute("tabindex"),
            { once: true },
          );
        }
        landing.focus({ preventScroll: true });
        if (contact && contact.getBoundingClientRect().bottom > innerHeight)
          contact.scrollIntoView({ block: "center", behavior: "instant" });
        if (animate)
          landing.animate?.(
            contact
              ? [
                  { boxShadow: "0 0 28px #30f8c29e" },
                  { boxShadow: "0 0 0 transparent" },
                ]
              : [{ textShadow: "0 0 18px #30f8c2" }, { textShadow: "none" }],
            { duration: 550 },
          );
      }

      const origin = point(source);
      const navigation = !!url;
      if (!section && url?.pathname === "/contact")
        focusOnArrival();
      if (url && !section) {
        const segment = url.pathname.split("/").filter(Boolean).pop() || "Home";
        setDestination(sectionTitles[segment] ?? segment.replaceAll("-", " "));
        startTravel(()=>router.push(url.pathname + url.search + url.hash));
        return;
      }
      if (!animate) {
        arrive();
        return;
      }

      const ship = document.createElement("div");
      ship.dataset.flight = navigation ? "navigation" : "action";
      ship.setAttribute("aria-hidden", "true");
      ship.className = styles.flight;
      const dialog = !navigation && source.closest("dialog[open]");
      (dialog || document.body).append(ship);
      source.setAttribute("data-launched", "");
      let frame = 0;
      cancel = () => {
        cancelAnimationFrame(frame);
        source.removeAttribute("data-launched");
        ship.remove();
        cancel = undefined;
      };

      const start = performance.now();
      const duration = section
        ? Math.min(1050, 650 + Math.abs(top() - startY) * 0.12)
        : navigation
          ? 680
          : 370;
      const left = origin.x > innerWidth * 0.65;
      const endX = navigation ? innerWidth * 0.5 : origin.x + (left ? -95 : 95);
      const endY = navigation
        ? innerHeight * 0.24
        : origin.y + (origin.y < 100 ? 62 : -62);
      function fly(now: number) {
        const t = Math.min(1, Math.max(0, (now - start) / duration));
        const u = t * t * (3 - 2 * t);
        let x1 = endX,
          y1 = endY;
        if (section && landing) {
          const dest = top();
          const rect = landing.getBoundingClientRect();
          x1 = contact
            ? rect.right - 36
            : rect.left + Math.min(rect.width * 0.5, 115);
          y1 = rect.top + rect.height / 2 + window.scrollY - dest;
          window.scrollTo({
            top: startY + (dest - startY) * u,
            behavior: "instant",
          });
        }
        const dx = x1 - origin.x,
          dy = y1 - origin.y;
        const bend = navigation ? (left ? -0.19 : 0.19) * innerWidth : 0;
        const lift =
          origin.y < 125
            ? -(navigation ? 105 : 16)
            : Math.min(origin.y * 0.44, navigation ? 155 : 24);
        const x = origin.x + dx * u + 4 * u * (1 - u) * bend;
        const y = origin.y + dy * u - 4 * u * (1 - u) * lift;
        const angle = Math.atan2(
          dy - 4 * (1 - 2 * u) * lift,
          dx + 4 * (1 - 2 * u) * bend,
        );
        const scale =
          (navigation ? 0.72 : 0.28) +
          Math.sin(t * Math.PI) * (navigation ? 0.6 : 0.14) -
          0.18 * u;
        ship.style.transform =
          "translate(" +
          x +
          "px," +
          y +
          "px) translate(-50%,-50%) rotate(" +
          angle +
          "rad) scale(" +
          scale +
          ")";
        ship.style.opacity = String(Math.min(1, (1 - t) * 6));
        if (t < 1) frame = requestAnimationFrame(fly);
        else {
          cancel?.();
          arrive();
        }
      }
      fly(start);
    }

    function click(e: MouseEvent) {
      if (
        e.defaultPrevented ||
        e.button ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.shiftKey ||
        !(e.target instanceof Element)
      )
        return;
      const source = e.target.closest(
        "a[href],button,[role=button],[role=tab],summary",
      );
      if (!source || source.matches(":disabled,[aria-disabled=true]")) return;
      if (source instanceof HTMLAnchorElement) {
        const url = new URL(source.href);
        if (url.hash === "#main-content") return;
        const internal =
          url.origin === location.origin &&
          !source.hasAttribute("download") &&
          (!source.target || source.target === "_self") &&
          (url.pathname === "/" ||
            url.pathname === "/admin/login" || url.pathname === "/privacy" || Object.hasOwn(sectionTitles,url.pathname.slice(1)) || url.pathname.startsWith("/skills/") ||
            url.pathname.startsWith("/projects/"));
        if (
          internal &&
          (url.pathname !== location.pathname ||
            !url.hash ||
            document.getElementById(url.hash.slice(1)))
        ) {
          e.preventDefault();
          launch(source, url);
          return;
        }
      }
      launch(source);
    }
    function jump(e: Event) {
      const url = new URL((e as CustomEvent<string>).detail, location.href);
      if (
        url.origin !== location.origin ||
        !["http:", "https:"].includes(url.protocol)
      )
        return;
      e.preventDefault();
      launch(document.activeElement ?? document.body, url);
    }
    document.addEventListener("click", click, true);
    window.addEventListener("nx:jump", jump);
    window.addEventListener("keydown", escape);
    window.addEventListener("popstate", stop);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    return () => {
      stop();
      document.removeEventListener("click", click, true);
      window.removeEventListener("nx:jump", jump);
      window.removeEventListener("keydown", escape);
      window.removeEventListener("popstate", stop);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
    };
  }, [motionEnabled, router]);
  return traveling ? (
    <div className={styles.travel} role="status" data-travel="">
      {motionEnabled && <div className={styles.aircraft} data-flight="navigation" aria-hidden="true">
        <svg viewBox="0 0 64 64" fill="currentColor"><path d="M59 29Q65 32 59 35L40 37 21 60 15 60 24 37 10 36 4 44 1 44 4 32 1 20 4 20 10 28 24 27 15 4 21 4 40 27Z"/></svg>
      </div>}
      <span>Opening {destination}...</span>
    </div>
  ) : null;
}
