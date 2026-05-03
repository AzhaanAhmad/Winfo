import { useState } from "react";
import { useAnalyzeMessages } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Command, ArrowRight, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { ResultsDashboard } from "@/components/results-dashboard";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [input, setInput] = useState("");
  const { toast } = useToast();
  
  const analyzeMutation = useAnalyzeMessages();
  
  const handleAnalyze = () => {
    if (!input.trim()) {
      toast({
        title: "No input provided",
        description: "Please paste some chat messages to analyze.",
        variant: "destructive",
      });
      return;
    }
    
    analyzeMutation.mutate({ data: { messages: input } }, {
      onError: (err) => {
        toast({
          title: "Analysis failed",
          description: err.error || "An unknown error occurred during analysis.",
          variant: "destructive",
        });
      }
    });
  };

  const handleReset = () => {
    analyzeMutation.reset();
  };

  const hasResults = !!analyzeMutation.data;

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col font-sans selection:bg-primary/30">
      <header className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
              <Command className="size-5" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-none tracking-tight">Winfo</h1>
              <p className="text-xs text-muted-foreground font-medium">Signal from noise</p>
            </div>
          </div>
          
          {hasResults && (
            <Button variant="ghost" size="sm" onClick={handleReset} data-testid="button-new-analysis">
              <RefreshCw className="size-4 mr-2" />
              New Analysis
            </Button>
          )}
        </div>
      </header>

      <main className="flex-1 container max-w-6xl mx-auto px-4 py-8 flex flex-col gap-8">
        <AnimatePresence mode="wait">
          {!hasResults ? (
            <motion.div 
              key="input-state"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, filter: "blur(4px)" }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 flex flex-col max-w-3xl mx-auto w-full mt-12 gap-8"
            >
              <div className="space-y-4 text-center">
                <h2 className="text-4xl font-bold tracking-tight text-foreground">
                  Paste the chaos. <span className="text-primary">Get the clarity.</span>
                </h2>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  Instantly extract action items, summarize discussions, and see who said what from raw chat logs or Discord threads.
                </p>
              </div>

              <Card className="p-1 border-border/50 shadow-2xl shadow-primary/5 bg-card/50 backdrop-blur-sm overflow-hidden group">
                <div className="relative">
                  <Textarea 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="[14:32] Sarah: Hey team, we need to finalize the Q3 roadmap by Friday.&#10;[14:35] John: I can take care of the marketing section.&#10;[14:38] Mike: Can someone review my PR first?..."
                    className="min-h-[300px] text-base resize-none border-0 focus-visible:ring-0 bg-transparent p-6 placeholder:text-muted-foreground/50 font-mono"
                    data-testid="input-messages"
                  />
                  <div className="absolute bottom-4 right-4 flex items-center gap-4">
                    <span className="text-xs text-muted-foreground font-medium bg-background/80 px-2 py-1 rounded backdrop-blur">
                      {input.length} chars
                    </span>
                    <Button 
                      size="lg" 
                      className="rounded-full shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95"
                      onClick={handleAnalyze}
                      disabled={analyzeMutation.isPending || !input.trim()}
                      data-testid="button-summarize"
                    >
                      {analyzeMutation.isPending ? (
                        <>
                          <Loader2 className="size-4 mr-2 animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <Brain className="size-4 mr-2" />
                          Summarize
                          <ArrowRight className="size-4 ml-2 opacity-50" />
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </Card>
              
              <div className="grid grid-cols-3 gap-6 text-center text-sm text-muted-foreground max-w-2xl mx-auto mt-8">
                <div className="space-y-2">
                  <div className="mx-auto size-10 rounded-full bg-secondary flex items-center justify-center text-primary">
                    <Brain className="size-5" />
                  </div>
                  <p className="font-medium text-foreground">AI Summaries</p>
                  <p className="text-xs">Grasp the core topic instantly</p>
                </div>
                <div className="space-y-2">
                  <div className="mx-auto size-10 rounded-full bg-secondary flex items-center justify-center text-primary">
                    <Command className="size-5" />
                  </div>
                  <p className="font-medium text-foreground">Action Points</p>
                  <p className="text-xs">Never miss a task or deadline</p>
                </div>
                <div className="space-y-2">
                  <div className="mx-auto size-10 rounded-full bg-secondary flex items-center justify-center text-primary">
                    <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <p className="font-medium text-foreground">People Insights</p>
                  <p className="text-xs">See who drove the conversation</p>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="results-state"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 w-full"
            >
              <ResultsDashboard 
                data={analyzeMutation.data} 
                originalInput={input}
                onUpdateInput={setInput}
                onReanalyze={handleAnalyze}
                isAnalyzing={analyzeMutation.isPending}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
