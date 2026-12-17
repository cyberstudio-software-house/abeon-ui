import * as React from "react";
import {
  Sparkles,
  Loader2,
  ChevronRight,
  ArrowLeft,
  ListOrdered,
  Wand2,
  X,
} from "lucide-react";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { Label } from "./label";
import { Textarea } from "./textarea";
import { Badge } from "./badge";
import { Progress } from "./progress";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";


export interface AIOutlineItem {
  id: string;
  heading: string;
  bullets: string[];
}

export interface AIGenerateInput<TTone extends string, TLength extends string> {
  prompt: string;
  tone: TTone;
  length: TLength;
  language: string;
  outline: AIOutlineItem[];
}

export interface AIGenerateResult {
  content: string;
  meta?: Record<string, unknown>;
}


export interface AIGenerateDialogLabels {
  titlePrompt?: string;
  titleOutline?: string;
  titleGenerating?: string;
  promptLabel?: string;
  promptPlaceholder?: string;
  toneLabel?: string;
  lengthLabel?: string;
  languageLabel?: string;
  cancel?: string;
  back?: string;
  proposeOutline?: string;
  proposingOutline?: string;
  generate?: (sectionCount: number) => string;
  outlineHelp?: string;
  generatingPhase1?: string;
  generatingPhase2?: string;
  generatingPhase3?: string;
  generatingPhase4?: string;
  overwriteWarning?: string;
  removeSection?: string;
  outlineError?: string;
  generateError?: string;
}

const defaultDialogLabels: Required<AIGenerateDialogLabels> = {
  titlePrompt: "Wygeneruj treść z AI",
  titleOutline: "Plan artykułu",
  titleGenerating: "Generuję artykuł…",
  promptLabel: "O czym ma być artykuł?",
  promptPlaceholder: "Np. trendy w e-commerce w 2026 roku…",
  toneLabel: "Ton",
  lengthLabel: "Długość",
  languageLabel: "Język",
  cancel: "Anuluj",
  back: "Wstecz",
  proposeOutline: "Zaproponuj plan",
  proposingOutline: "Generuję plan…",
  generate: (n) => `Wygeneruj artykuł (sekcje: ${n})`,
  outlineHelp: "Przejrzyj plan. Usuń zbędne sekcje, a potem wygeneruj cały artykuł.",
  generatingPhase1: "Analizuję plan i polecenie…",
  generatingPhase2: "Generuję treść sekcji…",
  generatingPhase3: "Ujednolicam styl…",
  generatingPhase4: "Kończę artykuł…",
  overwriteWarning: "Obecna treść zostanie zastąpiona treścią wygenerowaną przez AI.",
  removeSection: "Usuń sekcję",
  outlineError: "Nie udało się przygotować planu. Spróbuj ponownie.",
  generateError: "Nie udało się wygenerować artykułu. Spróbuj ponownie.",
};

export interface AIGenerateDialogProps<
  TTone extends string = string,
  TLength extends string = string
> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Async: ask consumer's LLM to propose an outline. */
  onProposeOutline: (input: {
    prompt: string;
    tone: TTone;
    length: TLength;
    language: string;
  }, signal?: AbortSignal) => Promise<AIOutlineItem[]>;
  /** Async: ask consumer's LLM to generate the article. Receive progress via callback. */
  onGenerate: (
    input: AIGenerateInput<TTone, TLength>,
    onProgress?: (percent: number) => void,
    signal?: AbortSignal
  ) => Promise<AIGenerateResult>;
  /** Called once generation completes successfully. Receives the generated content. */
  onComplete: (result: AIGenerateResult, input: AIGenerateInput<TTone, TLength>) => void;
  tones: Record<TTone, string>;
  lengths: Record<TLength, string>;
  languages: Record<string, string>;
  defaultTone: TTone;
  defaultLength: TLength;
  defaultLanguage: string;
  promptSuggestions?: string[];
  hasExistingContent?: boolean;
  labels?: AIGenerateDialogLabels;
}

export function AIGenerateDialog<
  TTone extends string,
  TLength extends string
>({
  open,
  onOpenChange,
  onProposeOutline,
  onGenerate,
  onComplete,
  tones,
  lengths,
  languages,
  defaultTone,
  defaultLength,
  defaultLanguage,
  promptSuggestions,
  hasExistingContent = false,
  labels,
}: AIGenerateDialogProps<TTone, TLength>) {
  const t = { ...defaultDialogLabels, ...labels };

  const [step, setStep] = React.useState<"prompt" | "outline" | "generating">(
    "prompt"
  );
  const [prompt, setPrompt] = React.useState("");
  const [tone, setTone] = React.useState<TTone>(defaultTone);
  const [length, setLength] = React.useState<TLength>(defaultLength);
  const [language, setLanguage] = React.useState(defaultLanguage);
  const [outline, setOutline] = React.useState<AIOutlineItem[]>([]);
  const [progress, setProgress] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const runRef = React.useRef<AbortController | null>(null);
  const idPrefix = React.useId();
  const ids = {
    prompt: `${idPrefix}-prompt`,
    tone: `${idPrefix}-tone`,
    length: `${idPrefix}-length`,
    language: `${idPrefix}-language`,
  };

  const startRun = () => {
    runRef.current?.abort();
    const controller = new AbortController();
    runRef.current = controller;
    return controller;
  };

  React.useEffect(() => () => runRef.current?.abort(), []);

  React.useEffect(() => {
    if (open) return;
    runRef.current?.abort();
    runRef.current = null;
  }, [open]);

  const resetState = React.useCallback(() => {
    setStep("prompt");
    setPrompt("");
    setOutline([]);
    setProgress(0);
    setIsLoading(false);
    setError(null);
    setTone(defaultTone);
    setLength(defaultLength);
    setLanguage(defaultLanguage);
  }, [defaultTone, defaultLength, defaultLanguage]);

  const handleClose = (val: boolean) => {
    if (!val) {
      runRef.current?.abort();
      runRef.current = null;
      resetState();
    }
    onOpenChange(val);
  };

  const handleProposeOutline = async () => {
    if (!prompt.trim()) return;
    const run = startRun();
    setIsLoading(true);
    setError(null);
    try {
      const items = await onProposeOutline({ prompt, tone, length, language }, run.signal);
      if (run.signal.aborted) return;
      setOutline(items);
      setStep("outline");
    } catch {
      if (run.signal.aborted) return;
      setError(t.outlineError);
    } finally {
      if (!run.signal.aborted) setIsLoading(false);
    }
  };

  const handleRemoveOutlineItem = (id: string) => {
    setOutline((prev) => prev.filter((item) => item.id !== id));
  };

  const handleGenerateContent = async () => {
    const run = startRun();
    setStep("generating");
    setProgress(0);
    setError(null);
    const input: AIGenerateInput<TTone, TLength> = {
      prompt,
      tone,
      length,
      language,
      outline,
    };
    const onProgress = (percent: number) => {
      if (!run.signal.aborted) setProgress(percent);
    };
    try {
      const result = await onGenerate(input, onProgress, run.signal);
      if (run.signal.aborted) return;
      setProgress(100);
      onComplete(result, input);
      resetState();
      onOpenChange(false);
    } catch {
      if (run.signal.aborted) return;
      setStep("outline");
      setProgress(0);
      setError(t.generateError);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" aria-hidden />
            {step === "prompt" && t.titlePrompt}
            {step === "outline" && t.titleOutline}
            {step === "generating" && t.titleGenerating}
          </DialogTitle>
        </DialogHeader>

        {error && (
          <p role="alert" className="rounded-lg border border-danger/30 bg-danger-muted p-3 text-body text-danger-muted-foreground">
            {error}
          </p>
        )}

        {step === "prompt" && (
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor={ids.prompt}>{t.promptLabel}</Label>
              <Textarea
                id={ids.prompt}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={t.promptPlaceholder}
                rows={3}
                className="resize-none"
              />
            </div>

            {promptSuggestions && promptSuggestions.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {promptSuggestions.map((s) => (
                  <Badge key={s} variant="outline" className="p-0 text-caption">
                    <button
                      type="button"
                      className="rounded-md px-2.5 py-0.5 transition-colors hover:bg-muted-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      onClick={() =>
                        setPrompt((prev) => (prev ? `${prev}. ${s}` : s))
                      }
                    >
                      {s}
                    </button>
                  </Badge>
                ))}
              </div>
            )}

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor={ids.tone} className="text-caption text-muted-foreground">{t.toneLabel}</Label>
                <Select
                  value={tone}
                  onValueChange={(v) => setTone(v as TTone)}
                >
                  <SelectTrigger id={ids.tone} className="h-8 text-caption">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(tones).map(([k, v]) => (
                      <SelectItem key={k} value={k}>
                        {v as string}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={ids.length} className="text-caption text-muted-foreground">{t.lengthLabel}</Label>
                <Select
                  value={length}
                  onValueChange={(v) => setLength(v as TLength)}
                >
                  <SelectTrigger id={ids.length} className="h-8 text-caption">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(lengths).map(([k, v]) => (
                      <SelectItem key={k} value={k}>
                        {v as string}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor={ids.language} className="text-caption text-muted-foreground">{t.languageLabel}</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger id={ids.language} className="h-8 text-caption">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(languages).map(([k, v]) => (
                      <SelectItem key={k} value={k}>
                        {v}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {hasExistingContent && (
              <div className="rounded-lg border border-warning/30 bg-warning/10 p-3">
                <p className="text-caption text-warning-muted-foreground">{t.overwriteWarning}</p>
              </div>
            )}
          </div>
        )}

        {step === "outline" && (
          <div className="space-y-4 py-2">
            <p className="text-body text-muted-foreground">{t.outlineHelp}</p>
            <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
              {outline.map((item, i) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-border p-3 group relative"
                >
                  <div className="flex items-start gap-2">
                    <span className="text-caption font-mono text-muted-foreground mt-0.5 w-5 shrink-0">
                      {i + 1}.
                    </span>
                    <div className="flex-1">
                      <p className="font-medium text-body">{item.heading}</p>
                      <ul className="mt-1 space-y-0.5">
                        {item.bullets.map((b, bi) => (
                          <li
                            key={bi}
                            className="text-caption text-muted-foreground flex items-center gap-1.5"
                          >
                            <span className="h-1 w-1 rounded-full bg-muted-foreground/40 shrink-0" />
                            {b}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveOutlineItem(item.id)}
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-muted-foreground hover:text-danger transition-opacity [@media(hover:hover)]:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label={`${t.removeSection}: ${item.heading}`}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === "generating" && (
          <div className="py-8 space-y-4">
            <div className="flex items-center justify-center mb-2">
              <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center animate-pulse motion-reduce:animate-none">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div className="space-y-2">
              <Progress value={Math.min(progress, 100)} className="h-2" />
              <p aria-live="polite" className="text-caption text-center text-muted-foreground">
                {progress < 30 && t.generatingPhase1}
                {progress >= 30 && progress < 60 && t.generatingPhase2}
                {progress >= 60 && progress < 90 && t.generatingPhase3}
                {progress >= 90 && t.generatingPhase4}
              </p>
            </div>
          </div>
        )}

        <DialogFooter>
          {step === "prompt" && (
            <>
              <Button variant="outline" onClick={() => handleClose(false)}>
                {t.cancel}
              </Button>
              <Button
                onClick={handleProposeOutline}
                disabled={isLoading || !prompt.trim()}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                    {t.proposingOutline}
                  </>
                ) : (
                  <>
                    <ListOrdered className="h-4 w-4 mr-1.5" />
                    {t.proposeOutline}
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </>
                )}
              </Button>
            </>
          )}
          {step === "outline" && (
            <>
              <Button variant="outline" onClick={() => setStep("prompt")}>
                <ArrowLeft className="h-4 w-4 mr-1" />
                {t.back}
              </Button>
              <Button
                onClick={handleGenerateContent}
                disabled={outline.length === 0}
              >
                <Wand2 className="h-4 w-4 mr-1.5" />
                {t.generate(outline.length)}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


export interface AITextAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  /** When provided, clicking the action opens a submenu of choices. */
  submenu?: { id: string; label: string }[];
}

export interface AITextToolbarLabels {
  processing?: string;
  back?: string;
  toolbar?: string;
}

const defaultToolbarLabels: Required<AITextToolbarLabels> = {
  processing: "AI przetwarza…",
  back: "Wstecz",
  toolbar: "Narzędzia AI",
};

export interface AITextToolbarProps {
  visible: boolean;
  position: { top: number; left: number };
  actions: AITextAction[];
  onAction: (actionId: string, submenuId?: string) => void;
  isProcessing?: boolean;
  className?: string;
  labels?: AITextToolbarLabels;
}

export function AITextToolbar({
  visible,
  position,
  actions,
  onAction,
  isProcessing = false,
  className,
  labels,
}: AITextToolbarProps) {
  const t = { ...defaultToolbarLabels, ...labels };
  const [openSubmenu, setOpenSubmenu] = React.useState<string | null>(null);

  if (!visible) return null;

  const submenuAction = openSubmenu
    ? actions.find((a) => a.id === openSubmenu)
    : null;

  return (
    <div
      className={cn(
        "fixed z-50 bg-popover border border-border shadow-lg rounded-xl p-1 flex items-center gap-0.5 animate-in fade-in duration-100",
        className
      )}
      style={{ top: position.top, left: position.left }}
      role="toolbar"
      aria-label={t.toolbar}
    >
      {isProcessing ? (
        <div role="status" className="flex items-center gap-2 px-3 py-1.5 text-body text-muted-foreground">
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
          {t.processing}
        </div>
      ) : submenuAction ? (
        <>
          <button
            type="button"
            onClick={() => setOpenSubmenu(null)}
            className="p-1.5 rounded-lg hover:bg-muted-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring text-caption"
            aria-label={t.back}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          </button>
          {submenuAction.submenu?.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                onAction(submenuAction.id, s.id);
                setOpenSubmenu(null);
              }}
              className="px-2.5 py-1.5 rounded-lg hover:bg-muted-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring text-caption whitespace-nowrap"
            >
              {s.label}
            </button>
          ))}
        </>
      ) : (
        <>
          <div aria-hidden className="flex items-center px-1">
            <Sparkles className="h-3.5 w-3.5 text-primary mr-1" />
          </div>
          {actions.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() =>
                a.submenu ? setOpenSubmenu(a.id) : onAction(a.id)
              }
              className="px-2.5 py-1.5 rounded-lg hover:bg-muted-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring text-caption whitespace-nowrap flex items-center gap-1"
            >
              {a.icon}
              {a.label}
            </button>
          ))}
        </>
      )}
    </div>
  );
}
