"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Check,
  ChevronDown,
  Copy,
  Mail,
  Send,
  TriangleAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { budgetRanges, projectTypes, siteConfig } from "@/data/portfolio";
import { copyText } from "@/lib/clipboard";
import { cn } from "@/lib/utils";

interface FormValues {
  name: string;
  email: string;
  projectType: string;
  budget: string;
  message: string;
}

type FieldName = "name" | "email" | "message";
type FormErrors = Partial<Record<FieldName, string>>;

const INITIAL_VALUES: FormValues = {
  name: "",
  email: "",
  projectType: "",
  budget: "",
  message: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = "Please tell me your name (at least 2 characters).";
  }

  if (!values.email.trim()) {
    errors.email = "An email address is needed so I can reply.";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "That email address doesn't look quite right.";
  }

  const messageLength = values.message.trim().length;
  if (messageLength < 20) {
    errors.message = "A little more detail helps — at least 20 characters.";
  } else if (messageLength > 2000) {
    errors.message = "Please keep the message under 2,000 characters.";
  }

  return errors;
}

function buildBrief(values: FormValues) {
  return [
    `Hi ${siteConfig.shortName},`,
    "",
    values.message.trim(),
    "",
    "—",
    `Name: ${values.name.trim()}`,
    `Email: ${values.email.trim()}`,
    `Project type: ${values.projectType || "Not specified yet"}`,
    `Budget: ${values.budget || "Not specified yet"}`,
  ].join("\n");
}

const labelClass =
  "mb-2 block font-mono text-[0.6rem] font-medium tracking-[0.16em] text-muted-foreground/80 uppercase";
const selectClass =
  "h-12 w-full appearance-none rounded-xl border border-white/10 bg-white/[0.035] px-4 pr-10 text-sm text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] transition-[border-color,box-shadow,background-color] outline-none hover:border-white/16 focus-visible:border-primary/55 focus-visible:bg-white/[0.05] focus-visible:ring-2 focus-visible:ring-primary/20 aria-invalid:border-destructive/70";

export function ContactForm() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<"idle" | "opened">("idle");
  const [mailtoLink, setMailtoLink] = useState("");
  const [copiedBrief, setCopiedBrief] = useState<"idle" | "copied" | "error">(
    "idle",
  );
  const briefRef = useRef("");
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (copiedBrief === "idle") return;
    const timeout = window.setTimeout(() => setCopiedBrief("idle"), 2400);
    return () => window.clearTimeout(timeout);
  }, [copiedBrief]);

  const clearFieldError = (field: keyof FormValues) => {
    if (field !== "name" && field !== "email" && field !== "message") return;

    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const updateField = <K extends keyof FormValues>(
    field: K,
    value: FormValues[K],
  ) => {
    setValues((current) => ({ ...current, [field]: value }));
    clearFieldError(field);
    if (status === "opened") {
      setStatus("idle");
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validate(values);
    setErrors(nextErrors);

    const firstInvalid = (["name", "email", "message"] as const).find(
      (field) => nextErrors[field],
    );

    if (firstInvalid) {
      setStatus("idle");
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    const subject = `${values.projectType || "Project enquiry"} — ${values.name.trim()}`;
    const brief = buildBrief(values);
    const link = `mailto:${siteConfig.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(brief)}`;

    briefRef.current = brief;
    setMailtoLink(link);
    setStatus("opened");

    window.requestAnimationFrame(() => {
      statusRef.current?.focus();
    });

    window.location.href = link;
  };

  const handleCopyBrief = async () => {
    const copied = await copyText(
      `${briefRef.current}\n\nSend to: ${siteConfig.email}`,
    );
    setCopiedBrief(copied ? "copied" : "error");
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={labelClass}>
            Name <span className="text-primary/70">*</span>
          </label>
          <Input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Ada Lovelace"
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            aria-required="true"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
          />
          {errors.name ? (
            <p
              id="name-error"
              className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-destructive"
            >
              <TriangleAlert
                className="mt-0.5 size-3.5 shrink-0"
                aria-hidden="true"
              />
              {errors.name}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            Email <span className="text-primary/70">*</span>
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="ada@company.com"
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
            aria-required="true"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
          {errors.email ? (
            <p
              id="email-error"
              className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-destructive"
            >
              <TriangleAlert
                className="mt-0.5 size-3.5 shrink-0"
                aria-hidden="true"
              />
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="projectType" className={labelClass}>
            What are you building?
          </label>
          <div className="relative">
            <select
              id="projectType"
              name="projectType"
              value={values.projectType}
              onChange={(event) =>
                updateField("projectType", event.target.value)
              }
              className={cn(selectClass, !values.projectType && "text-muted-foreground/55")}
            >
              <option value="">Select a project type</option>
              {projectTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted-foreground/60"
              aria-hidden="true"
            />
          </div>
        </div>

        <div>
          <label htmlFor="budget" className={labelClass}>
            Budget range{" "}
            <span className="text-muted-foreground/45">(optional)</span>
          </label>
          <div className="relative">
            <select
              id="budget"
              name="budget"
              value={values.budget}
              onChange={(event) => updateField("budget", event.target.value)}
              className={cn(selectClass, !values.budget && "text-muted-foreground/55")}
            >
              <option value="">Select a range</option>
              {budgetRanges.map((range) => (
                <option key={range} value={range}>
                  {range}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted-foreground/60"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-4">
          <label htmlFor="message" className={labelClass}>
            Mission brief <span className="text-primary/70">*</span>
          </label>
          <span
            className={cn(
              "font-mono text-[0.58rem] tracking-[0.1em]",
              values.message.length > 2000
                ? "text-destructive"
                : "text-muted-foreground/50",
            )}
          >
            {values.message.length} / 2000
          </span>
        </div>
        <Textarea
          id="message"
          name="message"
          rows={6}
          placeholder="What are you building, who is it for, where is it stuck — and what would a great outcome look like?"
          value={values.message}
          onChange={(event) => updateField("message", event.target.value)}
          aria-required="true"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={
            errors.message ? "message-error message-help" : "message-help"
          }
        />
        {errors.message ? (
          <p
            id="message-error"
            className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-destructive"
          >
            <TriangleAlert
              className="mt-0.5 size-3.5 shrink-0"
              aria-hidden="true"
            />
            {errors.message}
          </p>
        ) : null}
        <p
          id="message-help"
          className="mt-2 text-xs leading-relaxed text-muted-foreground/65"
        >
          Rough is fine. Three honest sentences beat a polished brief that
          never gets sent.
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Button type="submit" size="lg" className="group w-full sm:w-auto">
          <Send
            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
          Prepare email
        </Button>
        <p className="max-w-xs text-xs leading-relaxed text-muted-foreground/65">
          Opens your email app with everything pre-filled. Nothing is stored or
          sent through a third party.
        </p>
      </div>

      <div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        aria-live="polite"
        className="outline-none"
      >
        {status === "opened" ? (
          <div className="rounded-2xl border border-emerald-300/20 bg-emerald-300/[0.05] p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <span
                className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border border-emerald-300/25 bg-emerald-300/10 text-emerald-200"
                aria-hidden="true"
              >
                <Check className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-[0.95rem] font-semibold text-foreground">
                  Brief is ready — your email app should be opening now.
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  If nothing happened (some browsers block mail links), open
                  the draft manually or copy the brief and send it to{" "}
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {siteConfig.email}
                  </a>
                  .
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Button asChild size="sm" variant="secondary">
                    <a href={mailtoLink}>
                      <Mail aria-hidden="true" />
                      Open email draft
                    </a>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={handleCopyBrief}
                  >
                    {copiedBrief === "copied" ? (
                      <Check className="text-emerald-300" aria-hidden="true" />
                    ) : copiedBrief === "error" ? (
                      <TriangleAlert
                        className="text-destructive"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy aria-hidden="true" />
                    )}
                    {copiedBrief === "copied"
                      ? "Brief copied"
                      : copiedBrief === "error"
                        ? "Copy failed"
                        : "Copy brief"}
                  </Button>
                  <span className="sr-only" role="status" aria-live="polite">
                    {copiedBrief === "copied"
                      ? "Brief copied to the clipboard."
                      : copiedBrief === "error"
                        ? "Could not copy automatically. Use the Open email draft button instead."
                        : ""}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </form>
  );
}
