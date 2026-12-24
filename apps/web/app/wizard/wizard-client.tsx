"use client";

import { useEffect, useMemo, useState, useSyncExternalStore, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { CompareCheckbox } from "@/components/compare-checkbox";
import { DistroLogo } from "@/components/distro-logo";
import { PageColumns } from "@/components/page-body";
import { Section } from "@/components/section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { FAMILY_STYLES, getDistroFamily } from "@/lib/families";
import { cn } from "@/lib/utils";
import type { DistroDetail } from "@/components/types/types";
import {
  type WizardAnswers,
  type WizardResult,
  type ExperienceLevel,
  type UseCase,
  type DesktopStyle,
  type HardwareAge,
  type UpdateFrequency,
  type TinkerLevel,
  getWizardResults,
} from "@/lib/wizard";

// ─── Step definitions ─────────────────────────────────────────────────────────

type Step<K extends keyof WizardAnswers> = {
  key: K;
  /** Short name for the list of answers. */
  topic: string;
  question: string;
  subtitle: string;
  options: {
    value: WizardAnswers[K];
    label: string;
    description: string;
  }[];
};

const STEPS = [
  {
    key: "experience" as const,
    topic: "Experience",
    question: "What's your Linux origin story?",
    subtitle: "Be honest - we won't judge",
    options: [
      {
        value: "never" as ExperienceLevel,
        label: "First time",
        description: "I've never installed Linux. Windows/macOS is all I know.",
      },
      {
        value: "tried" as ExperienceLevel,
        label: "I tried it once",
        description: "I booted a live USB, panicked, and went back to Windows.",
      },
      {
        value: "used" as ExperienceLevel,
        label: "I use it sometimes",
        description:
          "I can navigate the terminal and fix most things with a Stack Overflow tab open.",
      },
      {
        value: "daily" as ExperienceLevel,
        label: "Daily driver",
        description: "I've already submitted a kernel patch. Linux is my personality.",
      },
    ],
  },
  {
    key: "useCase" as const,
    topic: "Use",
    question: "Your computer is primarily for...",
    subtitle: "Pick the one that fits best",
    options: [
      {
        value: "gaming" as UseCase,
        label: "Gaming",
        description: "Proton, Steam, framerates. I want my games to run.",
      },
      {
        value: "coding" as UseCase,
        label: "Development",
        description: "Terminals, containers, editors. I ship software.",
      },
      {
        value: "general" as UseCase,
        label: "Everyday use",
        description: "Browsing, email, docs, video calls. Normal human stuff.",
      },
      {
        value: "server" as UseCase,
        label: "Server / Homelab",
        description: "No GUI needed. Uptime is everything.",
      },
      {
        value: "privacy" as UseCase,
        label: "Privacy & Security",
        description: "Anonymity, hardening, the whole deal.",
      },
    ],
  },
  {
    key: "desktopStyle" as const,
    topic: "Desktop",
    question: "Your dream desktop looks like...",
    subtitle: "Aesthetics matter around here",
    options: [
      {
        value: "classic" as DesktopStyle,
        label: "Classic & familiar",
        description: "Taskbar, start menu, system tray. I don't want to re-learn everything.",
      },
      {
        value: "modern" as DesktopStyle,
        label: "Sleek & modern",
        description: "Clean, minimal, smooth animations. Looks like it costs money.",
      },
      {
        value: "tiling" as DesktopStyle,
        label: "Tiling madness",
        description: "Keyboard-driven grids, no mouse needed. My wrists ache but I'm fast.",
      },
      {
        value: "anything" as DesktopStyle,
        label: "Don't care",
        description: "I just need it to work. Desktop aesthetics are irrelevant.",
      },
    ],
  },
  {
    key: "hardware" as const,
    topic: "Hardware",
    question: "What are you running this on?",
    subtitle: "Honesty saves you from a slow boot",
    options: [
      {
        value: "ancient" as HardwareAge,
        label: "Ancient relic",
        description: "Pre-2012, less than 4 GB RAM, or it came with Vista. Bless it.",
      },
      {
        value: "new-ish" as HardwareAge,
        label: "A few years old",
        description: "Works fine for most things but not a powerhouse.",
      },
      {
        value: "modern" as HardwareAge,
        label: "Modern beast",
        description: "Recent CPU, dedicated GPU, 16+ GB RAM. It can handle anything.",
      },
      {
        value: "arm" as HardwareAge,
        label: "ARM / Raspberry Pi",
        description: "A Raspberry Pi, Pinebook, or another ARM single-board computer.",
      },
    ],
  },
  {
    key: "updates" as const,
    topic: "Updates",
    question: "How do you feel about updates?",
    subtitle: "There's no wrong answer here",
    options: [
      {
        value: "stable" as UpdateFrequency,
        label: "Stable & boring",
        description:
          "Give me software that's been tested for 6 months. I value stability over novelty.",
      },
      {
        value: "balanced" as UpdateFrequency,
        label: "Something in between",
        description: "Reasonably fresh packages without the chaos of a rolling release.",
      },
      {
        value: "rolling" as UpdateFrequency,
        label: "Latest everything",
        description:
          "I want today's kernel, today. If it breaks, I'll fix it. That's half the fun.",
      },
    ],
  },
  {
    key: "tinkering" as const,
    topic: "Tinkering",
    question: "Your ideal relationship with your OS:",
    subtitle: "Be honest with yourself",
    options: [
      {
        value: "none" as TinkerLevel,
        label: "Set it and forget it",
        description: "Install once, use forever, update occasionally. I have a life outside Linux.",
      },
      {
        value: "some" as TinkerLevel,
        label: "Occasional tweaks",
        description: "I like customizing but don't want to spend weekends on config files.",
      },
      {
        value: "extreme" as TinkerLevel,
        label: "I will rice this thing",
        description:
          "Dotfiles on GitHub, custom kernel patches, 4 hours configuring colors. Worth it.",
      },
    ],
  },
] satisfies Step<keyof WizardAnswers>[];

const TOTAL_STEPS = STEPS.length;
const ANSWER_KEYS = STEPS.map((s) => s.key);
const LS_KEY = "wizard-runs";
/** The page's wrapper around this component. */
const WIZARD_ID = "wizard";
const MAX_RUNS = 10;

// ─── Saved runs ───────────────────────────────────────────────────────────────

type SavedRun = {
  id: string;
  answers: WizardAnswers;
  topMatches: string[]; // top-3 distro names, cached
  savedAt: number;
};

function readRuns(): string | null {
  try {
    return localStorage.getItem(LS_KEY);
  } catch {
    return null;
  }
}

function parseRuns(raw: string | null): SavedRun[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedRun[]) : [];
  } catch {
    return [];
  }
}

function subscribeToRuns(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

/** Empty on the server and while hydrating, so that both render the same screen. */
function useSavedRuns(): SavedRun[] {
  const raw = useSyncExternalStore(subscribeToRuns, readRuns, () => null);
  return useMemo(() => parseRuns(raw), [raw]);
}

function saveRun(answers: WizardAnswers, results: WizardResult[]): void {
  try {
    const runs = parseRuns(readRuns());
    const run: SavedRun = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      answers,
      topMatches: results.slice(0, 3).map((r) => r.distro.name),
      savedAt: Date.now(),
    };
    const updated = [run, ...runs].slice(0, MAX_RUNS);
    localStorage.setItem(LS_KEY, JSON.stringify(updated));
  } catch {
    // quota or private browsing - silently skip
  }
}

function formatRunDate(ts: number): string {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(ts));
}

// ─── History screen ────────────────────────────────────────────────────────────

function HistoryScreen({
  runs,
  onSelect,
  onNewQuiz,
}: {
  runs: SavedRun[];
  onSelect: (run: SavedRun) => void;
  onNewQuiz: () => void;
}) {
  return (
    <PageColumns
      aside={
        <Section id="new-quiz" title="Something changed?">
          <p className="text-foreground/80 text-xs leading-relaxed">
            Answer the questions again. The last {MAX_RUNS} results are kept in this browser.
          </p>
          <Button size="lg" onClick={onNewQuiz} className="mt-4 px-4">
            Start a new quiz
          </Button>
        </Section>
      }
    >
      <Section id="history" title="Previous results">
        <ul className="-mt-4">
          {runs.map((run) => (
            <li key={run.id} className="border-border border-b">
              <button
                type="button"
                onClick={() => onSelect(run)}
                className="group hover:bg-muted/50 focus-visible:ring-ring/50 flex w-full cursor-pointer items-center justify-between gap-4 py-3 text-left transition-colors outline-none focus-visible:ring-1"
              >
                <span className="min-w-0">
                  <span className="group-hover:text-primary block truncate text-sm font-medium transition-colors">
                    {run.topMatches[0] ?? "No strong matches"}
                  </span>
                  <span className="text-muted-foreground block truncate text-xs">
                    {[formatRunDate(run.savedAt), ...run.topMatches.slice(1)].join(" · ")}
                  </span>
                </span>
                <HugeiconsIcon icon={ArrowRight01Icon} size="0.875rem" className="shrink-0" />
              </button>
            </li>
          ))}
        </ul>
      </Section>
    </PageColumns>
  );
}

function parseAnswersFromParams(params: URLSearchParams): PartialAnswers {
  const result: Record<string, string> = {};
  for (const step of STEPS) {
    const val = params.get(step.key);
    if (val !== null && step.options.some((o) => String(o.value) === val)) {
      result[step.key] = val;
    }
  }
  return result as PartialAnswers;
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function ProgressBar({ current, total }: { current: number; total: number }) {
  return (
    <div aria-hidden className="flex h-2 gap-1">
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={cn("flex-1 transition-colors", index < current ? "bg-primary" : "bg-muted")}
        />
      ))}
    </div>
  );
}

function Option({
  name,
  label,
  description,
  checked,
  onSelect,
}: {
  name: string;
  label: string;
  description: string;
  checked: boolean;
  onSelect: () => void;
}) {
  return (
    <label className="border-border hover:bg-muted/50 has-checked:bg-primary/10 has-focus-visible:ring-ring/50 flex cursor-pointer gap-3 border-b px-3 py-3.5 transition-colors has-focus-visible:ring-1">
      <span className="relative mt-[0.1875rem] flex size-3.5 shrink-0 items-center justify-center">
        <input
          type="radio"
          name={name}
          checked={checked}
          onChange={onSelect}
          className="peer border-muted-foreground/60 checked:border-primary checked:bg-primary size-full cursor-[inherit] appearance-none border outline-none"
        />
        <HugeiconsIcon
          icon={Tick02Icon}
          size="0.75rem"
          strokeWidth={3}
          className="text-primary-foreground pointer-events-none absolute opacity-0 peer-checked:opacity-100"
        />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium">{label}</span>
        <span className="text-muted-foreground mt-0.5 block text-xs leading-relaxed">
          {description}
        </span>
      </span>
    </label>
  );
}

/** The answers so far. Each one leads back to its question. */
function AnswersSection({
  answers,
  current,
  onEdit,
}: {
  answers: PartialAnswers;
  /** Index of the open question, if any. */
  current?: number;
  onEdit: (index: number) => void;
}) {
  return (
    <Section id="answers" title="Your answers">
      <dl className="flex flex-col gap-2.5 text-xs leading-5">
        {STEPS.map((step, index) => {
          const label = step.options.find((option) => option.value === answers[step.key])?.label;
          return (
            <div key={step.key} className="flex gap-4">
              <dt className={cn("w-20 shrink-0", index === current && "text-primary")}>
                {step.topic}
              </dt>
              <dd className="min-w-0 flex-1">
                {label ? (
                  <button
                    type="button"
                    onClick={() => onEdit(index)}
                    title="Change this answer"
                    className="hover:text-primary focus-visible:ring-ring/50 cursor-pointer text-left underline underline-offset-4 transition-colors outline-none focus-visible:ring-1"
                  >
                    {label}
                  </button>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </Section>
  );
}

function ResultRow({ result, rank }: { result: WizardResult; rank: number }) {
  const { distro, score, reasons } = result;
  const family = getDistroFamily(distro);

  return (
    <li className="border-border hover:bg-muted/50 has-checked:bg-primary/10 flex gap-3 border-b py-4 transition-colors">
      <DistroLogo name={distro.name} img={distro.img} fit={distro.imgFit} family={family} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="min-w-0 text-sm font-medium">
            <Link
              href={`/distros/${distro.slug}`}
              className="hover:text-primary focus-visible:ring-ring/50 transition-colors outline-none focus-visible:ring-1"
            >
              {distro.name}
            </Link>
            {rank === 0 && <span className="text-primary ml-3 text-xs">Best match</span>}
          </h3>
          <span className="shrink-0 text-sm tabular-nums">
            {score}%<span className="sr-only"> match</span>
          </span>
        </div>
        <div aria-hidden className="bg-muted mt-1.5 h-2">
          <div
            className={cn("h-full", FAMILY_STYLES[family].marker)}
            style={{ width: `${score}%` }}
          />
        </div>
        <p className="text-foreground/80 mt-2.5 line-clamp-2 text-xs leading-relaxed">
          {distro.description}
        </p>
        {reasons.length > 0 && (
          <ul aria-label="Why it matches" className="mt-2.5 flex flex-wrap gap-1.5">
            {reasons.map((reason) => (
              <li key={reason} className="flex min-w-0">
                <Badge
                  variant="secondary"
                  className="h-auto min-h-5 shrink text-left whitespace-normal"
                >
                  {reason}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </div>
      <CompareCheckbox slug={distro.slug} name={distro.name} img={distro.img} />
    </li>
  );
}

// ─── Main Wizard ───────────────────────────────────────────────────────────────

type PartialAnswers = Partial<WizardAnswers>;

/** "start" is the history if there is any, otherwise the quiz. */
type Screen = "start" | "quiz" | "results";

export function WizardClient({ distros }: { distros: DistroDetail[] }) {
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const savedRuns = useSavedRuns();
  const [chosenScreen, setScreen] = useState<Screen>(() => {
    const parsed = parseAnswersFromParams(searchParams);
    return ANSWER_KEYS.every((k) => parsed[k] !== undefined) ? "results" : "start";
  });
  const startScreen = savedRuns.length > 0 ? "history" : "quiz";
  const screen = chosenScreen === "start" ? startScreen : chosenScreen;
  const [answers, setAnswers] = useState<PartialAnswers>(() =>
    parseAnswersFromParams(searchParams)
  );
  const [results, setResults] = useState<WizardResult[] | null>(() => {
    const parsed = parseAnswersFromParams(searchParams);
    if (ANSWER_KEYS.every((k) => parsed[k] !== undefined)) {
      return getWizardResults(parsed as WizardAnswers, distros, 5);
    }
    return null;
  });
  const [stepIndex, setStepIndex] = useState(() => {
    const parsed = parseAnswersFromParams(searchParams);
    const first = STEPS.findIndex((s) => parsed[s.key] === undefined);
    return first === -1 ? TOTAL_STEPS - 1 : first;
  });

  useEffect(() => {
    const params = new URLSearchParams();
    for (const key of ANSWER_KEYS) {
      const val = answers[key];
      if (val !== undefined) params.set(key, String(val));
    }
    const search = params.toString();
    window.history.replaceState(
      null,
      "",
      search ? `${window.location.pathname}?${search}` : window.location.pathname
    );
  }, [answers]);

  // On phones the buttons are below the fold, so bring the next screen into view.
  useEffect(() => {
    const top = document.getElementById(WIZARD_ID);
    if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView();
  }, [screen, stepIndex]);

  const currentStep = STEPS[stepIndex];
  const currentAnswer = currentStep ? answers[currentStep.key] : undefined;
  const isAnswered = currentAnswer !== undefined;
  const isComplete = ANSWER_KEYS.every((key) => answers[key] !== undefined);

  function handleSelect(value: WizardAnswers[keyof WizardAnswers]) {
    const key = STEPS[stepIndex].key;
    setAnswers((prev) => ({ ...prev, [key]: value }));
    // A run saved in another tab must not replace a quiz in progress with the history.
    setScreen("quiz");
  }

  function handleNext() {
    if (!isAnswered) return;
    if (!isComplete) {
      setStepIndex(STEPS.findIndex((step) => answers[step.key] === undefined));
    } else {
      startTransition(() => {
        const finalAnswers = answers as WizardAnswers;
        const res = getWizardResults(finalAnswers, distros, 5);
        saveRun(finalAnswers, res);
        setResults(res);
        setScreen("results");
      });
    }
  }

  function handleEdit(index: number) {
    setStepIndex(index);
    setScreen("quiz");
  }

  function handleBack() {
    if (stepIndex > 0) setStepIndex((i) => i - 1);
  }

  function handleRestart() {
    setAnswers({});
    setStepIndex(0);
    setResults(null);
    window.history.replaceState(null, "", window.location.pathname);
    setScreen("start");
  }

  function handleSelectRun(run: SavedRun) {
    const res = getWizardResults(run.answers, distros, 5);
    setAnswers(run.answers);
    setResults(res);
    setScreen("results");
    const params = new URLSearchParams();
    for (const key of ANSWER_KEYS) {
      params.set(key, String(run.answers[key]));
    }
    window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
  }

  function handleNewQuiz() {
    setAnswers({});
    setStepIndex(0);
    setResults(null);
    window.history.replaceState(null, "", window.location.pathname);
    setScreen("quiz");
  }

  // ── History screen ─────────────────────────────────────────────────────────
  if (screen === "history") {
    return <HistoryScreen runs={savedRuns} onSelect={handleSelectRun} onNewQuiz={handleNewQuiz} />;
  }

  // ── Results screen ─────────────────────────────────────────────────────────
  if (screen === "results" && results !== null) {
    return (
      <PageColumns aside={<AnswersSection answers={answers} onEdit={handleEdit} />}>
        <Section id="results" title="Your distro matches">
          {results.length === 0 ? (
            <p className="border-border text-muted-foreground border px-4 py-12 text-center text-sm">
              No strong matches found - try different answers.
            </p>
          ) : (
            <ol className="-mt-4">
              {results.map((result, index) => (
                <ResultRow key={result.distro.id} result={result} rank={index} />
              ))}
            </ol>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/" className={cn(buttonVariants({ size: "lg" }), "px-4")}>
              Browse all distros
            </Link>
            <Button variant="outline" size="lg" onClick={handleRestart} className="px-4">
              Start over
            </Button>
          </div>
        </Section>
      </PageColumns>
    );
  }

  // ── Question screen ────────────────────────────────────────────────────────
  const step = STEPS[stepIndex];

  return (
    <PageColumns
      aside={<AnswersSection answers={answers} current={stepIndex} onEdit={handleEdit} />}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          handleNext();
        }}
      >
        <ProgressBar current={stepIndex + 1} total={TOTAL_STEPS} />

        <fieldset className="mt-6" aria-describedby="step-hint">
          <legend className="text-xl font-bold tracking-tight text-balance md:text-2xl">
            {step.question}
          </legend>
          <p id="step-hint" className="text-muted-foreground mt-1 text-sm">
            Question {stepIndex + 1} of {TOTAL_STEPS}. {step.subtitle}.
          </p>

          <div className="border-border mt-5 border-t">
            {step.options.map((option) => (
              <Option
                key={`${step.key}-${option.value}`}
                name={step.key}
                label={option.label}
                description={option.description}
                checked={currentAnswer === option.value}
                onSelect={() => handleSelect(option.value)}
              />
            ))}
          </div>
        </fieldset>

        <div className="mt-6 flex gap-2">
          <Button type="submit" size="lg" disabled={!isAnswered} className="px-4">
            {isComplete ? "Show my distros" : "Next"}
          </Button>
          {stepIndex > 0 && (
            <Button type="button" variant="outline" size="lg" onClick={handleBack} className="px-4">
              Back
            </Button>
          )}
        </div>
      </form>
    </PageColumns>
  );
}
