import { useState } from "react";
import { useAnalyzeMessages } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2,
  Sparkles,
  MessageSquareDashed,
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
  const analyzeMutation = useAnalyzeMessages();

  const handleAnalyze = () => {
    if (!input.trim()) {
      toast({
        title: "No messages to analyze",
        description: "Paste some chat messages into the input panel.",
        variant: "destructive",
      });
      return;
    }
    analyzeMutation.mutate({ data: { messages: input } }, {
      onError: (err) => {
        toast({
          title: "Analysis failed",
          description: err.error ?? "An error occurred. Please try again.",
          variant: "destructive",
        });
      },
    });
  };

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      {/* ── Header ── */}
      <header className="border-b border-border bg-card/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-8 rounded-lg bg-primary flex items-center justify-center">
              <Sparkles className="size-4 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-bold text-base leading-none tracking-tight text-foreground">
                Winfo{" "}
                <span className="font-normal text-muted-foreground text-sm">
                  (What's the Info)
                </span>
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                Turn unread messages into structured decisions
              </p>
            </div>
          </div>
          {analyzeMutation.data && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => analyzeMutation.reset()}
              data-testid="button-clear-results"
            >
              Clear results
            </Button>
          )}
        </div>
      </header>

      {/* ── Main two-panel layout ── */}
      <main className="flex-1 max-w-[1400px] mx-auto w-full px-6 py-6 grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-6 items-start">

        {/* ── Left Panel: Input ── */}
        <div className="flex flex-col gap-4 lg:sticky lg:top-24">
          <div>
            <h2 className="text-sm font-semibold text-foreground mb-0.5">Paste messages</h2>
            <p className="text-xs text-muted-foreground">
              Paste raw chat logs from Discord, Slack, or any platform.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={PLACEHOLDER}
              className="min-h-[420px] resize-none border-0 rounded-none focus-visible:ring-0 bg-transparent p-4 font-mono text-sm placeholder:text-muted-foreground/40 leading-relaxed"
              data-testid="input-messages"
            />
            <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-muted/30">
              <span className="text-xs text-muted-foreground tabular-nums">
                {input.length} characters
              </span>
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

          <p className="text-xs text-muted-foreground text-center">
            AI will extract a summary, action points, and key people.
          </p>
        </div>

        {/* ── Right Panel: Results ── */}
        <div className="min-h-[200px]">
          <AnimatePresence mode="wait">
            {analyzeMutation.isPending ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center gap-4 py-32 text-muted-foreground"
              >
                <Loader2 className="size-8 animate-spin text-primary" />
                <p className="text-sm font-medium">Analyzing your messages…</p>
                <p className="text-xs text-muted-foreground/60">This usually takes a few seconds</p>
              </motion.div>
            ) : analyzeMutation.data ? (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <ResultsDashboard data={analyzeMutation.data} />
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center gap-4 py-32 text-center"
              >
                <div className="size-14 rounded-2xl bg-muted flex items-center justify-center">
                  <MessageSquareDashed className="size-7 text-muted-foreground/50" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">No analysis yet</p>
                  <p className="text-xs text-muted-foreground max-w-xs">
                    Paste your chat messages on the left and click Summarize to see your dashboard.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
