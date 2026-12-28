"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Compass,
  Copy,
  Mail,
  Pause,
  Play,
  Rocket,
  Search,
} from "lucide-react";

import { useExperience } from "@/components/providers/experience-provider";
import { SocialIcon } from "@/components/shared/social-icon";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { navItems, type Project, siteConfig } from "@/data/portfolio";
import { copyText } from "@/lib/clipboard";
import { OPEN_COMMAND_EVENT } from "@/lib/command";
import { cn } from "@/lib/utils";

interface CommandItem {
  id: string;
  group: "Navigate" | "Missions" | "Actions";
  label: string;
  hint?: string;
  keywords: string;
  icon: ReactNode;
  perform: () => void;
}

function prefersReducedMotion() {
  return document.documentElement.classList.contains("motion-off");
}

export function CommandPalette({projects}:{projects:Project[]}) {
  const router = useRouter();
  const pathname = usePathname();
  const { motionEnabled, toggleMotion } = useExperience();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleOpenChange = useCallback((next: boolean) => {
    setOpen(next);
    if (next) {
      // Start each session with a clean query and the first result highlighted.
      setQuery("");
      setActiveIndex(0);
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        handleOpenChange(!open);
      }
    };

    const onOpenEvent = () => handleOpenChange(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_COMMAND_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_COMMAND_EVENT, onOpenEvent);
    };
  }, [handleOpenChange, open]);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  const goTo = useCallback(
    (target: string) => {
      setOpen(false);

      if (target === "/") {
        if (pathname === "/") {
          window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion() ? "auto" : "smooth",
          });
        } else {
          router.push("/");
        }
        return;
      }

      if (target.startsWith("/#")) {
        const id = target.slice(2);
        if (pathname === "/") {
          document.getElementById(id)?.scrollIntoView({
            behavior: prefersReducedMotion() ? "auto" : "smooth",
            block: "start",
          });
          window.history.replaceState(null, "", target);
        } else {
          router.push(target);
        }
        return;
      }

      router.push(target);
    },
    [pathname, router],
  );

  const handleCopyEmail = useCallback(async () => {
    const ok = await copyText(siteConfig.email);
    setCopied(ok);
  }, []);

  const items = useMemo<CommandItem[]>(() => {
    const navigation: CommandItem[] = [
      {
        id: "nav-home",
        group: "Navigate",
        label: "Home",
        hint: "Hero",
        keywords: "start top universe",
        icon: <Compass aria-hidden="true" />,
        perform: () => goTo("/"),
      },
      ...navItems.map((item) => ({
        id: `nav-${item.id}`,
        group: "Navigate" as const,
        label: item.label,
        hint: `/#${item.id}`,
        keywords: `${item.label} section jump`,
        icon: <Compass aria-hidden="true" />,
        perform: () => goTo(item.href),
      })),
    ];

    const missions: CommandItem[] = projects.map((project) => ({
      id: `project-${project.slug}`,
      group: "Missions",
      label: project.title,
      hint: `${project.category} · ${project.year}`,
      keywords: `${project.title} ${project.category} ${project.stack.join(" ")} ${project.tagline}`,
      icon: <Rocket aria-hidden="true" />,
      perform: () => goTo(`/projects/${project.slug}`),
    }));

    const actions: CommandItem[] = [
      {
        id: "action-motion",
        group: "Actions",
        label: motionEnabled
          ? "Pause ambient motion"
          : "Enable ambient motion",
        hint: "Motion",
        keywords: "animation pause reduce motion accessibility webgl",
        icon: motionEnabled ? (
          <Pause aria-hidden="true" />
        ) : (
          <Play aria-hidden="true" />
        ),
        perform: () => {
          setOpen(false);
          toggleMotion();
        },
      },
      {
        id: "action-copy-email",
        group: "Actions",
        label: copied ? "Email copied to clipboard" : "Copy email address",
        hint: siteConfig.email,
        keywords: "copy email contact clipboard",
        icon: <Copy aria-hidden="true" />,
        perform: () => {
          void handleCopyEmail();
        },
      },
      {
        id: "action-email",
        group: "Actions",
        label: `Email ${siteConfig.shortName}`,
        hint: "Opens your mail app",
        keywords: "mail contact hire message",
        icon: <Mail aria-hidden="true" />,
        perform: () => {
          setOpen(false);
          window.location.href = `mailto:${siteConfig.email}`;
        },
      },
      ...siteConfig.socials.map((social) => ({
        id: `action-social-${social.kind}`,
        group: "Actions" as const,
        label: `${social.label} profile`,
        hint: "Opens in a new tab",
        keywords: `${social.label} social profile external`,
        icon: <SocialIcon kind={social.kind} />,
        perform: () => {
          setOpen(false);
          window.open(social.href, "_blank", "noopener,noreferrer");
        },
      })),
    ];

    return [...navigation,...missions,...actions.filter(a=>siteConfig.email || a.id==="action-motion")];
  }, [projects,copied, goTo, handleCopyEmail, motionEnabled, toggleMotion]);

  const filteredItems = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return items;

    return items.filter((item) => {
      const haystack =
        `${item.label} ${item.group} ${item.hint ?? ""} ${item.keywords}`.toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
  }, [items, query]);

  const groupedItems = useMemo(() => {
    const groups = new Map<
      CommandItem["group"],
      Array<{ item: CommandItem; index: number }>
    >();

    filteredItems.forEach((item, index) => {
      const group = groups.get(item.group) ?? [];
      group.push({ item, index });
      groups.set(item.group, group);
    });

    return Array.from(groups.entries());
  }, [filteredItems]);

  const safeActiveIndex =
    filteredItems.length === 0
      ? -1
      : Math.min(activeIndex, filteredItems.length - 1);
  const activeItem =
    safeActiveIndex >= 0 ? filteredItems[safeActiveIndex] : null;

  useEffect(() => {
    if (!open || !activeItem) return;
    document
      .getElementById(`command-option-${activeItem.id}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeItem, open]);

  const runItem = (item: CommandItem) => {
    item.perform();
  };

  const handleInputKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (filteredItems.length > 0) {
        setActiveIndex((safeActiveIndex + 1) % filteredItems.length);
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (filteredItems.length > 0) {
        setActiveIndex(
          (safeActiveIndex - 1 + filteredItems.length) % filteredItems.length,
        );
      }
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (activeItem) runItem(activeItem);
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(Math.max(0, filteredItems.length - 1));
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        placement="top"
        showCloseButton={false}
        className="overflow-hidden p-0"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          inputRef.current?.focus();
        }}
      >
        <DialogTitle className="sr-only">Command deck</DialogTitle>
        <DialogDescription id="command-description" className="sr-only">
          Search portfolio sections, mission case studies and quick actions.
          Use the arrow keys to move through results and Enter to open one.
        </DialogDescription>

        <div className="flex items-center gap-3 border-b border-white/[0.08] px-5">
          <Search className="size-4 shrink-0 text-primary" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="command-list"
            aria-autocomplete="list"
            aria-activedescendant={
              activeItem ? `command-option-${activeItem.id}` : undefined
            }
            aria-label="Search commands"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search missions, sections or actions…"
            autoComplete="off"
            spellCheck={false}
            className="h-16 min-w-0 flex-1 bg-transparent text-[0.95rem] text-foreground outline-none placeholder:text-muted-foreground/55"
          />
          <kbd className="hidden shrink-0 rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-[0.6rem] tracking-[0.14em] text-muted-foreground uppercase sm:inline-flex">
            Esc
          </kbd>
        </div>

        <div
          id="command-list"
          role="listbox"
          aria-label="Commands"
          className="max-h-[min(54vh,25rem)] overflow-y-auto overscroll-contain p-2.5"
        >
          {groupedItems.length === 0 ? (
            <div className="flex flex-col items-center gap-1.5 px-4 py-12 text-center">
              <p className="font-display text-base font-semibold text-foreground">
                No signals found
              </p>
              <p className="max-w-xs text-sm text-muted-foreground">
                Nothing matches “{query.trim()}”. Try a project name, a skill or
                an action like “email”.
              </p>
            </div>
          ) : (
            groupedItems.map(([group, entries]) => (
              <div
                key={group}
                role="group"
                aria-labelledby={`command-group-${group}`}
                className="pb-1 last:pb-0"
              >
                <div
                  id={`command-group-${group}`}
                  className="px-3 pt-3 pb-1.5 font-mono text-[0.58rem] font-medium tracking-[0.22em] text-muted-foreground/65 uppercase"
                >
                  {group}
                </div>
                {entries.map(({ item, index }) => {
                  const active = index === safeActiveIndex;

                  return (
                    <div
                      key={item.id}
                      id={`command-option-${item.id}`}
                      role="option"
                      aria-selected={active}
                      onMouseMove={() => {
                        if (!active) setActiveIndex(index);
                      }}
                      onClick={() => runItem(item)}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-150",
                        active
                          ? "bg-primary/[0.09] text-foreground ring-1 ring-primary/25 ring-inset"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors [&_svg]:size-3.5",
                          active
                            ? "border-primary/30 bg-primary/[0.1] text-primary"
                            : "border-white/[0.08] bg-white/[0.03] text-muted-foreground",
                        )}
                      >
                        {item.icon}
                      </span>
                      <span className="min-w-0 flex-1 truncate font-medium">
                        {item.label}
                      </span>
                      {item.hint ? (
                        <span className="hidden max-w-[45%] shrink-0 truncate font-mono text-[0.64rem] tracking-[0.04em] text-muted-foreground/65 sm:block">
                          {item.hint}
                        </span>
                      ) : null}
                      {active ? (
                        <ArrowUpRight
                          className="size-3.5 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-white/[0.07] px-5 py-3 text-[0.68rem] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[0.6rem]">
              ↑
            </kbd>
            <kbd className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[0.6rem]">
              ↓
            </kbd>
            <span className="ml-1">navigate</span>
            <kbd className="ml-2 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[0.6rem]">
              ↵
            </kbd>
            <span className="ml-1 hidden sm:inline">select</span>
          </span>
          <span className="font-mono text-[0.58rem] tracking-[0.2em] text-primary/65 uppercase">
            NEXORA command deck
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
