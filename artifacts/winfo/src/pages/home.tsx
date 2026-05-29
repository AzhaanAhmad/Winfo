import { useState, useRef, useEffect } from "react";
import { useAnalyzeMessages } from "@workspace/api-client-react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import {
  Sparkles,
  ArrowDown,
  ChevronRight,
  RotateCcw,
  MessageSquare,
  Hash,
  FileText,
  CheckSquare,
  Users,
  Bot,
  Check,
  Zap,
  ArrowRight,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ResultsDashboard } from "@/components/results-dashboard";
import { DiscordWindow } from "@/components/discord-window";
import { useToast } from "@/hooks/use-toast";

const PLACEHOLDER = `[14:32] Sarah: Hey team, we need to finalize the Q3 roadmap by Friday.
[14:35] John: I can take care of the marketing section. Should have a draft by Thursday.
[14:38] Mike: Can someone review my PR first? It's blocking the release.
[14:40] Sarah: Sure Mike, I'll take a look this afternoon.
[14:42] John: Also, we need to schedule the all-hands for next week. Who's coordinating?
[14:45] Mike: I can set that up. Should I invite the design team too?
[14:47] Sarah: Yes, definitely include design. Let's aim for Tuesday at 2pm.`;

const MOCK_ACTION_POINTS = [
  { person: "alex", text: "Finish auth module by Wednesday" },
  { person: "jess", text: "Deliver UI mocks before Thursday ship" },
  { person: "maya", text: "Send investor follow-up by EOD" },
];

const MOCK_PEOPLE = ["maya", "alex", "jess"];

const AVATAR_COLORS: Record<string, string> = {
  maya: "#eb459e",
  alex: "#5865f2",
  jess: "#57f287",
};

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: MessageSquare,
    title: "Paste your messages",
    description:
      "Copy any chat log — Discord, Slack, Teams, or plain text. No special formatting required.",
  },
  {
    step: "02",
    icon: Sparkles,
    title: "AI analyzes in seconds",
    description:
      "Winfo reads the conversation and extracts structure: topics, owners, timelines, and key decisions.",
  },
  {
    step: "03",
    icon: CheckSquare,
    title: "Act on what matters",
    description:
      "Get a clean summary, action points with owners, and a full people breakdown — ready to share.",
  },
];

const STATS = [
  { target: 12400, suffix: "+", label: "Messages analyzed" },
  { target: 3100, suffix: "+", label: "Action points extracted" },
  { target: 98, suffix: "%", label: "Accuracy rate" },
  { target: 4, suffix: "s", label: "Avg. analysis time" },
];

const PLANS = [
  {
    name: "Free",
    price: "£0",
    period: "forever",
    description: "Perfect for trying Winfo out",
    features: [
      "50 analyses / month",
      "Plain text & Discord mode",
      "Paragraph summary",
      "Action points & people",
    ],
    cta: "Get started",
    highlight: false,
  },
  {
    name: "Pro",
    price: "£9",
    period: "/ month",
    description: "For power users and small teams",
    features: [
      "Unlimited analyses",
      "Discord Bot access",
      "Bullet & paragraph summaries",
      "Export to Markdown",
      "Priority processing",
    ],
    cta: "Start free trial",
    highlight: true,
  },
  {
    name: "Team",
    price: "£29",
    period: "/ month",
    description: "For entire teams and servers",
    features: [
      "Everything in Pro",
      "Up to 20 team members",
      "Shared workspace",
      "Slack & Teams integration",
      "API access",
      "Priority support",
    ],
    cta: "Contact sales",
    highlight: false,
  },
];

type InputMode = "plain" | "discord";

function SkeletonPulse({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-muted/70 ${className}`} />;
}

function ResultsSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      {[
        { lines: [["w-full"], ["w-5/6"], ["w-4/6"]], label: "w-20" },
      ].map((_, cardIdx) => (
        <div
          key={cardIdx}
          className="rounded-xl border border-border bg-card p-5 space-y-3"
        >
          <div className="flex items-center gap-2">
            <SkeletonPulse className="size-7 rounded-md flex-shrink-0" />
            <SkeletonPulse className="h-4 w-20" />
          </div>
          <div className="space-y-2 pl-9">
            <SkeletonPulse className="h-3 w-full" />
            <SkeletonPulse className="h-3 w-5/6" />
            <SkeletonPulse className="h-3 w-3/4" />
          </div>
        </div>
      ))}
      <div className="rounded-xl border border-border bg-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <SkeletonPulse className="size-7 rounded-md flex-shrink-0" />
          <SkeletonPulse className="h-4 w-28" />
          <SkeletonPulse className="h-5 w-6 rounded-full ml-auto" />
        </div>
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex gap-3 p-3 rounded-lg bg-muted/40">
            <SkeletonPulse className="size-5 rounded-full flex-shrink-0 mt-0.5" />
            <div className="flex-1 space-y-1.5">
              <SkeletonPulse className="h-3 w-3/4" />
              <SkeletonPulse className="h-3 w-1/4" />
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-border bg-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <SkeletonPulse className="size-7 rounded-md flex-shrink-0" />
          <SkeletonPulse className="h-4 w-16" />
        </div>
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center justify-between py-2.5 border-b border-border/50 last:border-0">
            <div className="flex items-center gap-3">
              <SkeletonPulse className="size-8 rounded-full flex-shrink-0" />
              <div className="space-y-1.5">
                <SkeletonPulse className="h-3 w-20" />
                <SkeletonPulse className="h-2.5 w-14" />
              </div>
            </div>
            <SkeletonPulse className="h-3 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}

function StatCounter({
  target,
  suffix,
  label,
  start,
  delay = 0,
}: {
  target: number;
  suffix?: string;
  label: string;
  start: boolean;
  delay?: number;
}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start) return;
    const timer = setTimeout(() => {
      let startTime: number | null = null;
      const duration = 2000;
      const step = (timestamp: number) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setCount(Math.floor(eased * target));
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, delay);
    return () => clearTimeout(timer);
  }, [target, start, delay]);

  return (
    <div className="text-center space-y-1">
      <div className="text-4xl font-bold text-foreground tabular-nums tracking-tight">
        {count.toLocaleString()}
        {suffix}
      </div>
      <div className="text-sm text-muted-foreground">{label}</div>
    </div>
  );
}

export default function Home() {
  const [input, setInput] = useState("");
  const [inputMode, setInputMode] = useState<InputMode>("plain");
  const { toast } = useToast();
  const toolRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const statsInView = useInView(statsRef, { once: true, margin: "-80px" });
  const analyzeMutation = useAnalyzeMessages();

  const scrollToTool = () => {
    toolRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleAnalyze = () => {
    if (!input.trim()) {
      toast({
        title: "No messages to analyze",
        description:
          inputMode === "discord"
            ? "Paste chat messages into the Discord window first."
            : "Paste some chat messages in the box above.",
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

  const handleReset = () => {
    analyzeMutation.reset();
    setInput("");
  };

  return (
    <div className="min-h-[100dvh] bg-background text-foreground">

      {/* ── Sticky nav ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/winfo-logo.png"
              alt="Winfo logo"
              className="size-11 object-contain flex-shrink-0 rounded-lg ring-2 ring-white/80 bg-white"
            />
            <span className="font-bold text-sm tracking-tight">Winfo</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground hidden sm:block">
              Discord · Slack · Teams
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={scrollToTool}
              className="gap-1.5 text-xs"
            >
              Try Now
              <ChevronRight className="size-3" />
            </Button>
          </div>
        </div>
      </nav>

      {/* ── Hero section ── */}
      <section className="min-h-[100dvh] flex flex-col justify-center relative pt-14">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-primary/6 blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full bg-primary/4 blur-[100px]" />
        </div>

        <div className="max-w-7xl mx-auto w-full px-6 md:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center py-20 relative">

          {/* Left: Copy */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary text-xs font-semibold w-fit">
              <Sparkles className="size-3" />
              AI-powered chat intelligence
            </div>

            <div className="space-y-3">
              <h1 className="text-5xl sm:text-6xl xl:text-7xl font-bold tracking-tight leading-[1.05]">
                Winfo
                <br />
                <span className="text-primary">What's the Info</span>
              </h1>
              <p className="text-lg sm:text-xl text-muted-foreground font-medium leading-snug max-w-lg">
                Turn unread messages into structured decisions — designed for Discord and chat platforms
              </p>
            </div>

            <p className="text-sm text-muted-foreground/70 leading-relaxed max-w-md">
              Paste raw chat logs from any platform. Winfo instantly surfaces your
              summary, action points, and the key people driving the conversation.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                size="lg"
                onClick={scrollToTool}
                className="gap-2 rounded-full px-8 shadow-lg shadow-primary/20"
                data-testid="button-try-now"
              >
                Try It Free
                <ChevronRight className="size-4" />
              </Button>
              <span className="text-xs text-muted-foreground">No account needed</span>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {["Discord", "Slack", "Teams", "Telegram", "Any chat"].map((p) => (
                <span
                  key={p}
                  className="text-[11px] px-2.5 py-1 rounded-full border border-border bg-muted/50 text-muted-foreground font-medium"
                >
                  {p}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Right: product preview card */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            <div className="absolute inset-0 bg-primary/8 blur-3xl rounded-3xl scale-90" />
            <div className="relative rounded-2xl border border-border bg-card shadow-2xl shadow-black/20 overflow-hidden">
              <div className="flex items-center gap-2 px-5 py-3.5 border-b border-border bg-muted/30">
                <div className="flex gap-1.5">
                  <div className="size-2.5 rounded-full bg-muted-foreground/20" />
                  <div className="size-2.5 rounded-full bg-muted-foreground/20" />
                  <div className="size-2.5 rounded-full bg-muted-foreground/20" />
                </div>
                <div className="flex-1 flex items-center justify-center gap-2">
                  <div className="size-1.5 rounded-full bg-primary animate-pulse" />
                  <span className="text-[11px] text-muted-foreground font-medium">Analysis complete</span>
                </div>
                <span className="text-[10px] text-muted-foreground font-mono">09:23</span>
              </div>

              <div className="p-5 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="size-6 rounded-md bg-primary/10 flex items-center justify-center">
                      <FileText className="size-3 text-primary" />
                    </div>
                    <span className="text-xs font-semibold text-foreground">Summary</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed pl-8">
                    Team agreed to ship Winfo by Thursday. Investor call went well — dan is excited about the pivot. Name and core scope finalized in this session.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="size-6 rounded-md bg-primary/10 flex items-center justify-center">
                      <CheckSquare className="size-3 text-primary" />
                    </div>
                    <span className="text-xs font-semibold text-foreground">Action Points</span>
                    <Badge variant="secondary" className="text-[10px] h-4 px-1.5 ml-auto">
                      {MOCK_ACTION_POINTS.length}
                    </Badge>
                  </div>
                  <div className="space-y-1.5 pl-8">
                    {MOCK_ACTION_POINTS.map((ap, i) => (
                      <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg bg-muted/50 border border-border/40">
                        <span className="mt-0.5 size-4 rounded-full border-2 border-primary/50 flex-shrink-0" />
                        <div>
                          <p className="text-[11px] text-foreground leading-snug">{ap.text}</p>
                          <span className="text-[10px] text-primary/70 font-medium">@{ap.person}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="size-6 rounded-md bg-primary/10 flex items-center justify-center">
                      <Users className="size-3 text-primary" />
                    </div>
                    <span className="text-xs font-semibold text-foreground">People</span>
                  </div>
                  <div className="flex items-center gap-3 pl-8">
                    {MOCK_PEOPLE.map((name) => (
                      <div key={name} className="flex items-center gap-1.5">
                        <div
                          className="size-6 rounded-full flex items-center justify-center text-[9px] font-bold text-white"
                          style={{ background: AVATAR_COLORS[name] ?? "#5865f2" }}
                        >
                          {name[0].toUpperCase()}
                        </div>
                        <span className="text-[11px] text-muted-foreground">{name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
            </div>
          </motion.div>
        </div>

        <motion.button
          onClick={scrollToTool}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground/50 hover:text-muted-foreground transition-colors cursor-pointer"
          aria-label="Scroll to tool"
        >
          <span className="text-xs font-medium tracking-widest uppercase">Try it</span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          >
            <ArrowDown className="size-4" />
          </motion.div>
        </motion.button>
      </section>

      {/* ── Animated Stats ── */}
      <section
        ref={statsRef}
        className="py-16 px-6 border-t border-border bg-muted/20"
      >
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={statsInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <StatCounter
                target={stat.target}
                suffix={stat.suffix}
                label={stat.label}
                start={statsInView}
                delay={i * 100}
              />
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="py-24 px-6 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="text-center space-y-3 mb-16"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary text-xs font-semibold">
              <Zap className="size-3" />
              Simple by design
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">How Winfo works</h2>
            <p className="text-muted-foreground max-w-md mx-auto text-sm leading-relaxed">
              Three steps from raw chat to structured insights.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-10 left-1/4 right-1/4 h-px bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20" />

            {HOW_IT_WORKS.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, y: 32 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.6, delay: i * 0.15 }}
                  className="relative flex flex-col items-center text-center gap-5 p-8 rounded-2xl border border-border bg-card hover:border-primary/30 hover:bg-primary/[0.02] transition-colors group"
                >
                  <div className="relative">
                    <div className="size-16 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/15 transition-colors">
                      <Icon className="size-7 text-primary" />
                    </div>
                    <div className="absolute -top-2 -right-2 size-6 rounded-full bg-card border-2 border-primary/30 flex items-center justify-center">
                      <span className="text-[9px] font-bold text-primary">{step.step}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-base font-semibold text-foreground">{step.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
                  </div>
                  {i < HOW_IT_WORKS.length - 1 && (
                    <div className="md:hidden absolute -bottom-5 left-1/2 -translate-x-1/2 text-primary/40">
                      <ArrowDown className="size-4" />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Discord Bot section ── */}
      <section className="py-24 px-6 border-t border-border bg-muted/10">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="relative rounded-3xl overflow-hidden border border-[#5865f2]/30 bg-[#5865f2]/5 p-10 md:p-14"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-[#5865f2]/10 via-transparent to-transparent pointer-events-none" />
            <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#5865f2]/8 blur-3xl pointer-events-none" />

            <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* Left: copy */}
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#5865f2]/40 bg-[#5865f2]/10 text-[#7289da] text-xs font-semibold w-fit">
                  <Bot className="size-3" />
                  Discord Bot — Coming Soon
                </div>
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
                  Use Winfo directly
                  <br />
                  <span style={{ color: "#7289da" }}>inside Discord</span>
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  Type <code className="px-1.5 py-0.5 rounded bg-[#2b2d31] text-[#dbdee1] text-xs font-mono">/winfo 50</code> in
                  any channel and instantly get an AI summary of the last 50 messages — without leaving Discord.
                </p>
                <div className="flex flex-col gap-2.5">
                  {[
                    "Works in any channel or server",
                    "Summarize the last N messages",
                    "Action points posted directly in chat",
                    "Built on the same AI as this site",
                  ].map((f) => (
                    <div key={f} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                      <Check className="size-4 text-[#57f287] flex-shrink-0" />
                      {f}
                    </div>
                  ))}
                </div>
                <Button
                  variant="outline"
                  className="gap-2 border-[#5865f2]/40 text-[#7289da] hover:bg-[#5865f2]/10 w-fit"
                >
                  <Bot className="size-4" />
                  Join the waitlist
                  <ArrowRight className="size-3" />
                </Button>
              </div>

              {/* Right: mock Discord UI */}
              <div className="rounded-xl overflow-hidden border border-[#1e1f22] shadow-2xl shadow-black/40">
                <div className="flex items-center gap-2 px-4 py-3 bg-[#1e1f22]">
                  <div className="size-2.5 rounded-full bg-[#ed4245]/70" />
                  <div className="size-2.5 rounded-full bg-[#fee75c]/70" />
                  <div className="size-2.5 rounded-full bg-[#57f287]/70" />
                  <span className="text-[11px] text-[#949ba4] mx-auto"># general</span>
                </div>
                <div className="bg-[#313338] p-4 space-y-4">
                  {/* User command */}
                  <div className="flex items-start gap-3">
                    <div className="size-9 rounded-full bg-[#5865f2] flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-xs font-bold">AZ</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#dbdee1] text-sm font-medium">Azhaan</span>
                        <span className="text-[#949ba4] text-xs">Today at 14:32</span>
                      </div>
                      <p className="text-[#dbdee1] text-sm mt-0.5 font-mono">/winfo 50</p>
                    </div>
                  </div>

                  {/* Bot response */}
                  <div className="flex items-start gap-3">
                    <div className="size-9 rounded-full flex-shrink-0 overflow-hidden border-2 border-primary/30">
                      <img src="/winfo-logo.png" alt="Winfo bot" className="size-full object-cover bg-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <span className="text-[#dbdee1] text-sm font-medium">Winfo</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#5865f2] text-white font-semibold leading-none">BOT</span>
                        <span className="text-[#949ba4] text-xs">Today at 14:32</span>
                      </div>
                      <div className="rounded-lg border-l-4 border-primary bg-[#2b2d31] p-3.5 space-y-2.5">
                        <p className="text-[#dbdee1] text-xs font-semibold">📋 Summary — last 50 messages</p>
                        <p className="text-[#949ba4] text-xs leading-relaxed">
                          Team aligned on Thursday ship date. Alex owns auth module, Jess delivering UI mocks, Maya following up with investors after positive call.
                        </p>
                        <div className="flex flex-wrap gap-2 pt-0.5">
                          <span className="text-[10px] px-2 py-1 rounded-full bg-[#5865f2]/20 text-[#7289da] font-medium">3 action points</span>
                          <span className="text-[10px] px-2 py-1 rounded-full bg-primary/15 text-primary font-medium">4 people</span>
                          <span className="text-[10px] px-2 py-1 rounded-full bg-[#57f287]/10 text-[#57f287] font-medium">Thursday deadline</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section className="py-24 px-6 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="text-center space-y-3 mb-14"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary text-xs font-semibold">
              <Star className="size-3" />
              Pricing
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Simple, honest pricing</h2>
            <p className="text-muted-foreground text-sm max-w-sm mx-auto">
              Start free. Upgrade when you need more.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {PLANS.map((plan, i) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.12 }}
                className={`relative flex flex-col rounded-2xl border p-8 ${
                  plan.highlight
                    ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
                    : "border-border bg-card"
                }`}
              >
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-semibold shadow-sm">
                      <Star className="size-2.5" />
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="space-y-1 mb-6">
                  <h3 className="text-base font-semibold">{plan.name}</h3>
                  <p className="text-xs text-muted-foreground">{plan.description}</p>
                </div>

                <div className="mb-6">
                  <span className="text-4xl font-bold tracking-tight">{plan.price}</span>
                  <span className="text-sm text-muted-foreground ml-1.5">{plan.period}</span>
                </div>

                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm">
                      <Check className={`size-4 flex-shrink-0 mt-0.5 ${plan.highlight ? "text-primary" : "text-muted-foreground"}`} />
                      <span className="text-muted-foreground">{f}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  variant={plan.highlight ? "default" : "outline"}
                  className="w-full"
                  onClick={scrollToTool}
                >
                  {plan.cta}
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Tool section ── */}
      <section
        ref={toolRef}
        className="min-h-[100dvh] bg-muted/30 border-t border-border py-20 px-6"
      >
        <div className="max-w-5xl mx-auto flex flex-col gap-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center space-y-2"
          >
            <h2 className="text-3xl font-bold tracking-tight">Analyze your messages</h2>
            <p className="text-muted-foreground text-sm">
              Paste any chat log and click Summarize — results appear instantly.
            </p>
          </motion.div>

          {/* Mode toggle */}
          <div className="flex items-center justify-center gap-1 p-1 rounded-xl bg-muted border border-border self-center">
            <button
              onClick={() => setInputMode("plain")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                inputMode === "plain"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid="mode-plain"
            >
              <MessageSquare className="size-3.5" />
              Plain Text
            </button>
            <button
              onClick={() => setInputMode("discord")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                inputMode === "discord"
                  ? "bg-[#5865f2] text-white shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid="mode-discord"
            >
              <Hash className="size-3.5" />
              Discord Mode
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/20 font-semibold leading-none">
                SIM
              </span>
            </button>
          </div>

          {/* Input area */}
          <AnimatePresence mode="wait">
            {inputMode === "plain" ? (
              <motion.div
                key="plain"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden"
              >
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={PLACEHOLDER}
                  className="min-h-[300px] resize-none border-0 rounded-none focus-visible:ring-0 bg-transparent p-5 font-mono text-sm placeholder:text-muted-foreground/40 leading-relaxed"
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
                        onClick={handleReset}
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
                          <Sparkles className="size-3.5 animate-pulse" />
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
              </motion.div>
            ) : (
              <motion.div
                key="discord"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-3"
              >
                <DiscordWindow onTextChange={setInput} />
                <div className="flex items-center justify-between px-4 py-3 rounded-xl border border-border bg-card">
                  <span className="text-xs text-muted-foreground">
                    {input.trim()
                      ? `${input.split("\n").filter(Boolean).length} message${input.split("\n").filter(Boolean).length !== 1 ? "s" : ""} ready to analyze`
                      : "Paste messages into the Discord window above"}
                  </span>
                  <div className="flex items-center gap-2">
                    {(analyzeMutation.data || analyzeMutation.isPending) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs gap-1.5"
                        onClick={handleReset}
                        data-testid="button-reset-discord"
                      >
                        <RotateCcw className="size-3" />
                        Reset
                      </Button>
                    )}
                    <Button
                      onClick={handleAnalyze}
                      disabled={analyzeMutation.isPending || !input.trim()}
                      size="sm"
                      className="gap-2 bg-[#5865f2] hover:bg-[#4752c4] text-white"
                      data-testid="button-summarize-discord"
                    >
                      {analyzeMutation.isPending ? (
                        <>
                          <Sparkles className="size-3.5 animate-pulse" />
                          Analyzing…
                        </>
                      ) : (
                        <>
                          <Sparkles className="size-3.5" />
                          Analyze with Winfo
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Results */}
          <AnimatePresence mode="wait">
            {analyzeMutation.isPending && (
              <motion.div
                key="loading"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-4 flex items-center gap-3 px-4 py-3 rounded-xl border border-primary/20 bg-primary/5">
                  <Sparkles className="size-4 text-primary animate-pulse flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Analyzing your messages…</p>
                    <p className="text-xs text-muted-foreground">This usually takes a few seconds</p>
                  </div>
                </div>
                <ResultsSkeleton />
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
      <footer className="border-t border-border py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img src="/winfo-logo.png" alt="Winfo" className="size-7 rounded-md bg-white object-contain" />
            <span className="text-sm font-semibold">Winfo</span>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            Turn unread messages into structured decisions. Built with React, Express &amp; OpenAI.
          </p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <button onClick={scrollToTool} className="hover:text-foreground transition-colors">Try it free</button>
            <span>·</span>
            <span>Discord Bot coming soon</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
