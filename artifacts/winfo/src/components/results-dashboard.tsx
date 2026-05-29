import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { subMinutes, isAfter, parseISO, format } from "date-fns";
import {
  FileText,
  CheckSquare,
  Users,
  Clock,
  Filter,
  ChevronDown,
  Eye,
  MessageSquare,
  X,
  List,
  AlignLeft,
  BarChart2,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { AnalysisResult } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

interface ResultsDashboardProps {
  data: AnalysisResult;
}

type TimeFilter = "all" | "5" | "10" | "20" | "60" | "120";

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.4, ease: [0.16, 1, 0.3, 1] },
  }),
};

const AVATAR_PALETTE = [
  "bg-[#5865f2]", "bg-[#eb459e]", "bg-[#57f287] text-black",
  "bg-[#fee75c] text-black", "bg-[#ed4245]", "bg-[#00b0f4]",
  "bg-[#f47b67]", "bg-[#3ba55c]",
];

function avatarClass(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

type SummaryTab = "paragraph" | "bullet";

export function ResultsDashboard({ data }: ResultsDashboardProps) {
  const [focusMode, setFocusMode] = useState(false);
  const [personFilter, setPersonFilter] = useState("all");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all");
  const [summaryTab, setSummaryTab] = useState<SummaryTab>("paragraph");

  const isPersonFiltered = personFilter !== "all";

  const peopleOptions = ["all", ...data.people.map((p) => p.name)];

  const filteredActionPoints = useMemo(() => {
    return data.actionPoints.filter((ap) => {
      if (isPersonFiltered && ap.person?.toLowerCase() !== personFilter.toLowerCase()) return false;
      return true;
    });
  }, [data.actionPoints, personFilter, isPersonFiltered]);

  const filteredMessages = useMemo(() => {
    return data.messages.filter((msg) => {
      if (isPersonFiltered && msg.author?.toLowerCase() !== personFilter.toLowerCase()) return false;
      if (timeFilter !== "all" && msg.timestamp) {
        const refTime = parseISO(data.analyzedAt);
        const limitTime = subMinutes(refTime, parseInt(timeFilter));
        try {
          const msgTime = parseISO(msg.timestamp);
          if (!isAfter(msgTime, limitTime)) return false;
        } catch {
          // ignore unparseable timestamps
        }
      }
      return true;
    });
  }, [data.messages, personFilter, isPersonFiltered, timeFilter, data.analyzedAt]);

  const filteredPeople = useMemo(() => {
    if (!isPersonFiltered) return data.people;
    return data.people.filter((p) => p.name.toLowerCase() === personFilter.toLowerCase());
  }, [data.people, personFilter, isPersonFiltered]);

  const selectedPerson = isPersonFiltered
    ? data.people.find((p) => p.name.toLowerCase() === personFilter.toLowerCase())
    : null;

  return (
    <div className="flex flex-col gap-4">
      {/* ── Toolbar ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl border border-border bg-card shadow-sm">
        <div className="flex items-center gap-4 flex-wrap">
          {/* Focus mode */}
          <div className="flex items-center gap-2">
            <Switch
              id="focus-mode"
              checked={focusMode}
              onCheckedChange={setFocusMode}
              data-testid="switch-focus-mode"
            />
            <Label
              htmlFor="focus-mode"
              className="flex items-center gap-1.5 cursor-pointer text-sm select-none"
            >
              <Eye className="size-3.5 text-primary" />
              Focus Mode
            </Label>
          </div>

          <div className="h-4 w-px bg-border hidden sm:block" />

          {/* Filters */}
          <div className="flex items-center gap-2">
            <Filter className="size-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground font-medium">Filter:</span>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant={isPersonFiltered ? "default" : "outline"}
                  size="sm"
                  className="h-7 text-xs gap-1 border-dashed"
                  data-testid="filter-person"
                >
                  {isPersonFiltered ? personFilter : "All people"}
                  <ChevronDown className="size-3 opacity-50" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuRadioGroup value={personFilter} onValueChange={setPersonFilter}>
                  {peopleOptions.map((p) => (
                    <DropdownMenuRadioItem key={p} value={p} className="text-sm">
                      {p === "all" ? "All people" : p}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs gap-1 border-dashed"
                  data-testid="filter-time"
                >
                  {timeFilter === "all" ? "All time" : `Last ${timeFilter}m`}
                  <ChevronDown className="size-3 opacity-50" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuRadioGroup
                  value={timeFilter}
                  onValueChange={(v) => setTimeFilter(v as TimeFilter)}
                >
                  {[
                    { value: "all", label: "All time" },
                    { value: "5", label: "Last 5 min" },
                    { value: "10", label: "Last 10 min" },
                    { value: "20", label: "Last 20 min" },
                    { value: "60", label: "Last 1 hour" },
                    { value: "120", label: "Last 2 hours" },
                  ].map(({ value, label }) => (
                    <DropdownMenuRadioItem key={value} value={value} className="text-sm">
                      {label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Active filter pill */}
            {isPersonFiltered && (
              <button
                onClick={() => setPersonFilter("all")}
                className="flex items-center gap-1 h-7 px-2 rounded-md bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors"
                data-testid="clear-filter"
              >
                <X className="size-3" />
                Clear
              </button>
            )}
          </div>
        </div>

        <span className="text-xs text-muted-foreground font-mono">
          {format(parseISO(data.analyzedAt), "HH:mm:ss")}
        </span>
      </div>

      {/* ── Active filter banner ── */}
      <AnimatePresence>
        {isPersonFiltered && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg border border-primary/30 bg-primary/5 text-sm">
              <div
                className={`size-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 ${avatarClass(personFilter)}`}
              >
                {personFilter.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1">
                <span className="font-semibold text-foreground">{personFilter}</span>
                <span className="text-muted-foreground ml-1.5">
                  — {filteredMessages.length} message{filteredMessages.length !== 1 ? "s" : ""}
                  {selectedPerson && ` · ${filteredActionPoints.length} action point${filteredActionPoints.length !== 1 ? "s" : ""}`}
                </span>
              </div>
              <button
                onClick={() => setPersonFilter("all")}
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Clear filter"
              >
                <X className="size-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Cards ── */}
      <div className="flex flex-col gap-4">

        {/* 1. Summary — hidden in focus mode and when person is filtered */}
        {!focusMode && !isPersonFiltered && (
          <motion.div custom={0} variants={cardVariants} initial="hidden" animate="show">
            <Card className="border-border shadow-sm">
              <CardHeader className="pb-3 pt-5 px-5">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <div className="size-7 rounded-md bg-primary/10 flex items-center justify-center">
                      <FileText className="size-3.5 text-primary" />
                    </div>
                    Summary
                  </CardTitle>
                  {/* Tab toggle */}
                  <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-muted border border-border">
                    <button
                      onClick={() => setSummaryTab("paragraph")}
                      className={`flex items-center gap-1.5 h-7 px-3 rounded-md text-xs font-medium transition-all ${
                        summaryTab === "paragraph"
                          ? "bg-background text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <AlignLeft className="size-3" />
                      Paragraph
                    </button>
                    <button
                      onClick={() => setSummaryTab("bullet")}
                      className={`flex items-center gap-1.5 h-7 px-3 rounded-md text-xs font-medium transition-all ${
                        summaryTab === "bullet"
                          ? "bg-background text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <List className="size-3" />
                      Bullets
                    </button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <AnimatePresence mode="wait">
                  {summaryTab === "paragraph" ? (
                    <motion.p
                      key="paragraph"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="text-sm text-foreground/90 leading-relaxed"
                      data-testid="summary-text"
                    >
                      {data.summary}
                    </motion.p>
                  ) : (
                    <motion.ul
                      key="bullets"
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-2"
                      data-testid="bullet-summary"
                    >
                      {(data.bulletSummary ?? []).map((point, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-foreground/90">
                          <span className="mt-1.5 size-1.5 rounded-full bg-primary flex-shrink-0" />
                          <span className="leading-relaxed">{point}</span>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* 2. Person's Messages — shown ONLY when filtering by a specific person */}
        <AnimatePresence>
          {isPersonFiltered && (
            <motion.div
              key={`messages-${personFilter}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <Card className="border-primary/30 shadow-sm shadow-primary/5">
                <CardHeader className="pb-3 pt-5 px-5">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      <div className="size-7 rounded-md bg-primary/10 flex items-center justify-center">
                        <MessageSquare className="size-3.5 text-primary" />
                      </div>
                      {personFilter}'s Messages
                    </CardTitle>
                    <Badge variant="secondary" className="text-xs tabular-nums">
                      {filteredMessages.length}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="px-5 pb-5">
                  {filteredMessages.length === 0 ? (
                    <div className="py-8 flex flex-col items-center justify-center text-center text-muted-foreground border-2 border-dashed border-border rounded-lg">
                      <MessageSquare className="size-6 mb-2 opacity-20" />
                      <p className="text-sm">No messages found for {personFilter}.</p>
                      <p className="text-xs mt-1 opacity-60">
                        The name in the filter may not exactly match what the AI detected.
                      </p>
                    </div>
                  ) : (
                    <ol className="space-y-2" data-testid="person-messages">
                      {filteredMessages.map((msg, i) => (
                        <li
                          key={i}
                          className="flex gap-3 p-3 rounded-lg bg-muted/40 hover:bg-muted/70 transition-colors"
                          data-testid={`person-message-${i}`}
                        >
                          <span className="text-xs text-muted-foreground font-mono tabular-nums pt-0.5 select-none w-5 text-right flex-shrink-0">
                            {i + 1}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm leading-relaxed text-foreground break-words">
                              {msg.content}
                            </p>
                            {msg.timestamp && (
                              <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1 font-mono">
                                <Clock className="size-2.5" />
                                {msg.timestamp}
                              </p>
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 3. Action Points */}
        <motion.div custom={1} variants={cardVariants} initial="hidden" animate="show">
          <Card className={`border-border shadow-sm ${focusMode ? "border-primary/40 shadow-primary/10" : ""}`}>
            <CardHeader className="pb-3 pt-5 px-5">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <div className="size-7 rounded-md bg-primary/10 flex items-center justify-center">
                    <CheckSquare className="size-3.5 text-primary" />
                  </div>
                  Action Points
                  {isPersonFiltered && (
                    <span className="text-xs font-normal text-muted-foreground ml-1">
                      for {personFilter}
                    </span>
                  )}
                </CardTitle>
                <Badge variant="secondary" className="text-xs tabular-nums">
                  {filteredActionPoints.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="px-5 pb-5">
              {filteredActionPoints.length === 0 ? (
                <div className="py-8 flex flex-col items-center justify-center text-center text-muted-foreground border-2 border-dashed border-border rounded-lg">
                  <CheckSquare className="size-6 mb-2 opacity-20" />
                  <p className="text-sm">
                    {isPersonFiltered
                      ? `No action points assigned to ${personFilter}.`
                      : "No action points match your filter."}
                  </p>
                </div>
              ) : (
                <ul className="space-y-2">
                  {filteredActionPoints.map((ap, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 p-3 rounded-lg bg-muted/40 hover:bg-muted/70 transition-colors"
                      data-testid={`action-point-${i}`}
                    >
                      <span className="mt-0.5 size-5 rounded-full border-2 border-primary/50 flex-shrink-0" />
                      <div className="flex-1 space-y-1.5">
                        <p className="text-sm leading-snug">{ap.text}</p>
                        <div className="flex items-center gap-2">
                          {ap.person && (
                            <Badge variant="outline" className="text-xs h-5 px-1.5">
                              @{ap.person}
                            </Badge>
                          )}
                          {ap.timestamp && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1 font-mono">
                              <Clock className="size-3" />
                              {ap.timestamp}
                            </span>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* 4. Message Activity Chart — hidden in focus mode and when filtered */}
        {!focusMode && !isPersonFiltered && data.people.length > 1 && (
          <motion.div custom={2} variants={cardVariants} initial="hidden" animate="show">
            <Card className="border-border shadow-sm">
              <CardHeader className="pb-3 pt-5 px-5">
                <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <div className="size-7 rounded-md bg-primary/10 flex items-center justify-center">
                    <BarChart2 className="size-3.5 text-primary" />
                  </div>
                  Message Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <ResponsiveContainer width="100%" height={150}>
                  <BarChart
                    data={data.people}
                    barSize={36}
                    margin={{ top: 4, right: 4, left: -28, bottom: 0 }}
                  >
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                      axisLine={false}
                      tickLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: 8,
                        fontSize: 12,
                        color: "hsl(var(--foreground))",
                      }}
                      cursor={{ fill: "hsl(var(--muted))", opacity: 0.5 }}
                      formatter={(val: number) => [val, "messages"]}
                    />
                    <Bar dataKey="messageCount" radius={[4, 4, 0, 0]}>
                      {data.people.map((_, i) => (
                        <Cell
                          key={i}
                          fill={`hsl(var(--primary) / ${Math.min(0.4 + i * 0.18, 1).toFixed(2)})`}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* 5. People — hidden in focus mode; filtered to selected person when active */}
        {!focusMode && (
          <motion.div custom={2} variants={cardVariants} initial="hidden" animate="show">
            <Card className="border-border shadow-sm">
              <CardHeader className="pb-3 pt-5 px-5">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <div className="size-7 rounded-md bg-primary/10 flex items-center justify-center">
                      <Users className="size-3.5 text-primary" />
                    </div>
                    People
                  </CardTitle>
                  <Badge variant="secondary" className="text-xs tabular-nums">
                    {filteredPeople.length}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <div className="divide-y divide-border">
                  {filteredPeople.map((person, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                      data-testid={`person-${person.name}`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`size-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 ${avatarClass(person.name)}`}
                        >
                          {person.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium leading-none">{person.name}</p>
                            {isPersonFiltered && (
                              <Badge className="text-[10px] h-4 px-1" variant="default">
                                filtered
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            {person.messageCount} message{person.messageCount !== 1 ? "s" : ""}
                          </p>
                        </div>
                      </div>
                      {(person.firstSeen || person.lastSeen) && (
                        <div className="text-right">
                          {person.firstSeen && (
                            <p className="text-xs text-muted-foreground font-mono">
                              First: {person.firstSeen}
                            </p>
                          )}
                          {person.lastSeen && (
                            <p className="text-xs text-muted-foreground font-mono">
                              Last: {person.lastSeen}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Show all people button when filtered */}
                {isPersonFiltered && data.people.length > 1 && (
                  <button
                    onClick={() => setPersonFilter("all")}
                    className="mt-3 w-full text-xs text-muted-foreground hover:text-foreground transition-colors py-2 border border-dashed border-border rounded-lg"
                  >
                    Show all {data.people.length} people
                  </button>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
