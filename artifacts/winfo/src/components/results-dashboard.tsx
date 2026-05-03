import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { subMinutes, isAfter, parseISO, format } from "date-fns";
import {
  FileText,
  CheckSquare,
  Users,
  Clock,
  Filter,
  ChevronDown,
  Eye,
} from "lucide-react";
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

export function ResultsDashboard({ data }: ResultsDashboardProps) {
  const [focusMode, setFocusMode] = useState(false);
  const [personFilter, setPersonFilter] = useState("all");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all");

  const peopleOptions = ["all", ...data.people.map((p) => p.name)];

  const filteredActionPoints = useMemo(() => {
    return data.actionPoints.filter((ap) => {
      if (personFilter !== "all" && ap.person !== personFilter) return false;
      return true;
    });
  }, [data.actionPoints, personFilter]);

  const filteredMessages = useMemo(() => {
    return data.messages.filter((msg) => {
      if (personFilter !== "all" && msg.author !== personFilter) return false;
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
  }, [data.messages, personFilter, timeFilter, data.analyzedAt]);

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
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs gap-1 border-dashed"
                  data-testid="filter-person"
                >
                  {personFilter === "all" ? "All people" : personFilter}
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
          </div>
        </div>

        <span className="text-xs text-muted-foreground font-mono">
          {format(parseISO(data.analyzedAt), "HH:mm:ss")}
        </span>
      </div>

      {/* ── Cards ── */}
      <div className="flex flex-col gap-4">

        {/* 1. Summary — hidden in focus mode */}
        {!focusMode && (
          <motion.div custom={0} variants={cardVariants} initial="hidden" animate="show">
            <Card className="border-border shadow-sm">
              <CardHeader className="pb-3 pt-5 px-5">
                <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <div className="size-7 rounded-md bg-primary/10 flex items-center justify-center">
                    <FileText className="size-3.5 text-primary" />
                  </div>
                  Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <p
                  className="text-sm text-foreground/90 leading-relaxed"
                  data-testid="summary-text"
                >
                  {data.summary}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* 2. Action Points */}
        <motion.div custom={1} variants={cardVariants} initial="hidden" animate="show">
          <Card className={`border-border shadow-sm ${focusMode ? "border-primary/40 shadow-primary/10" : ""}`}>
            <CardHeader className="pb-3 pt-5 px-5">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <div className="size-7 rounded-md bg-primary/10 flex items-center justify-center">
                    <CheckSquare className="size-3.5 text-primary" />
                  </div>
                  Action Points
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
                  <p className="text-sm">No action points match your filter.</p>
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

        {/* 3. People — hidden in focus mode */}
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
                    {data.people.length}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                <div className="divide-y divide-border">
                  {data.people.map((person, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                      data-testid={`person-${person.name}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="size-8 rounded-full bg-secondary flex items-center justify-center text-xs font-bold text-foreground border border-border flex-shrink-0">
                          {person.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium leading-none">{person.name}</p>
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
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Message log count indicator */}
        {!focusMode && filteredMessages.length > 0 && (
          <motion.p
            custom={3}
            variants={cardVariants}
            initial="hidden"
            animate="show"
            className="text-xs text-muted-foreground text-center pb-2"
          >
            {filteredMessages.length} message{filteredMessages.length !== 1 ? "s" : ""} in filtered view
          </motion.p>
        )}
      </div>
    </div>
  );
}
