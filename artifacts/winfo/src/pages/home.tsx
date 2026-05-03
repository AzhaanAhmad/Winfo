import { useState, useRef } from "react";
import { useAnalyzeMessages } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2,
  Sparkles,
  ArrowDown,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ResultsDashboard } from "@/components/results-dashboard";
import { useToast } from "@/hooks/use-toast";

const PLACEHOLDER = `[14:32] Sarah: Hey team, we need to finalize the Q3 roadmap by Friday.
[14:35] John: I can take care of the marketing section. Should have a draft by Thursday.
[14:38] Mike: Can someone review my PR first? It's blocking the release.
[14:40] Sarah: Sure Mike, I'll take a look this afternoon.
[14:42] John: Also, we need to schedule the all-hands for next week. Who's coordinating?
[14:45] Mike: I can set that up. Should I invite the design team too?
[14:47] Sarah: Yes, definitely include design. Let's aim for Tuesday at 2pm.`;

export default function Home() {
  const [input, setInput] = useState("");
  const { toast } = useToast();
  const toolRef = useRef<HTMLDivElement>(null);
  const analyzeMutation = useAnalyzeMessages();

  const scrollToTool = () => {
    toolRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleAnalyze = () => {
    if (!input.trim()) {
      toast({
        title: "No messages to analyze",
        description: "Paste some chat messages in the box above.",
        variant: "destructive",
      });
      return;
    }
    analyzeMutation.mutate(
      { data: { messages: input } },
      {
        onError: (err) => {
          toast({
            title: "Analysis failed",
            description: err.error ?? "An error occurred. Please try again.",
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <div className="min-h-[100dvh] bg-background text-foreground">

      {/* ── Sticky nav ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="size-7 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
              <Sparkles className="size-3.5 text-primary-foreground" />
            </div>
            <span className="font-bold text-sm tracking-tight">Winfo</span>
          </div>
          <Button size="sm" variant="outline" onClick={scrollToTool} className="gap-1.5 text-xs">
            Try Now
            <ChevronRight className="size-3" />
          </Button>
        </div>
      </nav>

      {/* ── Hero section — full viewport height ── */}
      <section className="min-h-[100dvh] flex flex-col items-center justify-center text-center px-6 relative">
        {/* Background glow */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-3xl" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative max-w-3xl mx-auto space-y-6"
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/5 text-primary text-xs font-medium">
            <Sparkles className="size-3" />
            AI-powered chat intelligence
          </div>

          {/* Title */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.05]">
            Winfo
            <br />
            <span className="text-primary">What's the Info</span>
          </h1>

          {/* Subtitle */}
          <p className="text-xl sm:text-2xl text-muted-foreground font-medium max-w-xl mx-auto leading-snug">
            Turn unread messages into structured decisions.
          </p>

          {/* Description */}
          <p className="text-base text-muted-foreground/70 max-w-lg mx-auto leading-relaxed">
            Paste raw chat logs from Discord, Slack, or any platform. Winfo
            instantly surfaces your summary, action points, and the key people
            driving the conversation.
          </p>

          {/* CTA */}
          <div className="flex items-center justify-center gap-3 pt-2">
            <Button
              size="lg"
              onClick={scrollToTool}
              className="gap-2 rounded-full px-8 shadow-lg shadow-primary/20"
              data-testid="button-try-now"
            >
              Try Now
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </motion.div>

        {/* Scroll hint */}
        <motion.button
          onClick={scrollToTool}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground/50 hover:text-muted-foreground transition-colors cursor-pointer"
          aria-label="Scroll to tool"
        >
          <span className="text-xs font-medium tracking-widest uppercase">Scroll</span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          >
            <ArrowDown className="size-4" />
          </motion.div>
        </motion.button>
      </section>

      {/* ── Tool section ── */}
      <section
        ref={toolRef}
        className="min-h-[100dvh] bg-muted/30 border-t border-border py-20 px-6"
      >
        <div className="max-w-3xl mx-auto flex flex-col gap-10">

          {/* Section header */}
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Analyze your messages</h2>
            <p className="text-muted-foreground text-sm">
              Paste any chat log below and click Summarize — results appear instantly.
            </p>
          </div>

          {/* Input box */}
          <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={PLACEHOLDER}
              className="min-h-[280px] resize-none border-0 rounded-none focus-visible:ring-0 bg-transparent p-5 font-mono text-sm placeholder:text-muted-foreground/40 leading-relaxed"
              data-testid="input-messages"
            />
            <div className="flex items-center justify-between px-5 py-3.5 border-t border-border bg-muted/40">
              <span className="text-xs text-muted-foreground tabular-nums">
                {input.length} characters
              </span>
              <div className="flex items-center gap-2">
                {(analyzeMutation.data || analyzeMutation.isPending) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs gap-1.5"
                    onClick={() => { analyzeMutation.reset(); setInput(""); }}
                    data-testid="button-reset"
                  >
                    <RotateCcw className="size-3" />
                    Reset
                  </Button>
                )}
                <Button
                  onClick={handleAnalyze}
                  disabled={analyzeMutation.isPending || !input.trim()}
                  size="sm"
                  className="gap-2"
                  data-testid="button-summarize"
                >
                  {analyzeMutation.isPending ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      Analyzing…
                    </>
                  ) : (
                    <>
                      <Sparkles className="size-3.5" />
                      Summarize
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Results */}
          <AnimatePresence mode="wait">
            {analyzeMutation.isPending && (
              <motion.div
                key="loading"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground"
              >
                <Loader2 className="size-8 animate-spin text-primary" />
                <p className="text-sm font-medium">Analyzing your messages…</p>
                <p className="text-xs opacity-60">This usually takes a few seconds</p>
              </motion.div>
            )}

            {analyzeMutation.data && !analyzeMutation.isPending && (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <ResultsDashboard data={analyzeMutation.data} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-border py-8 text-center">
        <p className="text-xs text-muted-foreground">
          Winfo &mdash; Turn unread messages into structured decisions.
        </p>
      </footer>
    </div>
  );
}
