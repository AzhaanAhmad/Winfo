import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format, subMinutes, isAfter, parseISO } from "date-fns";
import { 
  CheckCircle2, 
  Users, 
  Clock, 
  MessageSquare, 
  Search,
  Filter,
  Eye,
  ChevronDown,
  RefreshCw,
  MoreHorizontal
} from "lucide-react";
import { AnalysisResult } from "@workspace/api-client-react";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Textarea } from "@/components/ui/textarea";

interface ResultsDashboardProps {
  data: AnalysisResult;
  originalInput: string;
  onUpdateInput: (val: string) => void;
  onReanalyze: () => void;
  isAnalyzing: boolean;
}

type TimeFilter = "all" | "5" | "10" | "20" | "60" | "120";

export function ResultsDashboard({ data, originalInput, onUpdateInput, onReanalyze, isAnalyzing }: ResultsDashboardProps) {
  const [focusMode, setFocusMode] = useState(false);
  const [personFilter, setPersonFilter] = useState<string>("all");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("all");
  const [inputOpen, setInputOpen] = useState(false);

  // Filter Action Points
  const filteredActionPoints = useMemo(() => {
    return data.actionPoints.filter(ap => {
      if (personFilter !== "all" && ap.person !== personFilter) return false;
      return true;
    });
  }, [data.actionPoints, personFilter]);

  // Filter Messages
  const filteredMessages = useMemo(() => {
    return data.messages.filter(msg => {
      if (personFilter !== "all" && msg.author !== personFilter) return false;
      
      if (timeFilter !== "all" && msg.timestamp) {
        // Assuming analyzing happens "now", filter messages by last N minutes
        // Since we don't know exact 'now' relative to messages, we'll use analyzedAt as reference
        const refTime = parseISO(data.analyzedAt);
        const limitTime = subMinutes(refTime, parseInt(timeFilter));
        const msgTime = parseISO(msg.timestamp);
        if (!isAfter(msgTime, limitTime)) return false;
      }
      return true;
    });
  }, [data.messages, personFilter, timeFilter, data.analyzedAt]);

  const peopleOptions = ["all", ...data.people.map(p => p.name)];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Top Controls Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-card border border-border/50 shadow-sm">
        <div className="flex items-center gap-6">
          <div className="flex items-center space-x-2">
            <Switch 
              id="focus-mode" 
              checked={focusMode} 
              onCheckedChange={setFocusMode}
              data-testid="switch-focus-mode"
            />
            <Label htmlFor="focus-mode" className="flex items-center gap-2 cursor-pointer select-none">
              <Eye className="size-4 text-primary" />
              Focus Mode
            </Label>
          </div>
          
          <div className="h-6 w-px bg-border hidden sm:block" />
          
          <div className="flex items-center gap-2">
            <Filter className="size-4 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground mr-2">Filters:</span>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 border-dashed" data-testid="filter-person">
                  {personFilter === "all" ? "All People" : personFilter}
                  <ChevronDown className="ml-2 size-3 opacity-50" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-[200px]">
                <DropdownMenuRadioGroup value={personFilter} onValueChange={setPersonFilter}>
                  {peopleOptions.map(p => (
                    <DropdownMenuRadioItem key={p} value={p}>
                      {p === "all" ? "All People" : p}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 border-dashed" data-testid="filter-time">
                  {timeFilter === "all" ? "All Time" : `Last ${timeFilter}m`}
                  <ChevronDown className="ml-2 size-3 opacity-50" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuRadioGroup value={timeFilter} onValueChange={(v) => setTimeFilter(v as TimeFilter)}>
                  <DropdownMenuRadioItem value="all">All Time</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="5">Last 5 min</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="10">Last 10 min</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="20">Last 20 min</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="60">Last 1 hour</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="120">Last 2 hours</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        
        <div className="text-xs text-muted-foreground font-mono bg-muted/50 px-2 py-1 rounded">
          Analyzed: {format(parseISO(data.analyzedAt), "HH:mm:ss")}
        </div>
      </div>

      {/* Collapsible Input Area for Re-analyzing */}
      <Collapsible open={inputOpen} onOpenChange={setInputOpen} className="w-full">
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm" className="w-full flex justify-between text-muted-foreground hover:text-foreground">
            <span className="flex items-center gap-2">
              <MessageSquare className="size-4" />
              {inputOpen ? "Hide source text" : "View / Edit source text"}
            </span>
            <ChevronDown className={`size-4 transition-transform duration-200 ${inputOpen ? "rotate-180" : ""}`} />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-2">
          <Card className="border-primary/20 bg-primary/5">
            <div className="p-4 relative">
              <Textarea 
                value={originalInput}
                onChange={(e) => onUpdateInput(e.target.value)}
                className="min-h-[150px] bg-background font-mono text-sm resize-y"
              />
              <div className="flex justify-end mt-4">
                <Button 
                  size="sm" 
                  onClick={onReanalyze} 
                  disabled={isAnalyzing || !originalInput.trim()}
                >
                  {isAnalyzing ? <RefreshCw className="size-4 mr-2 animate-spin" /> : <RefreshCw className="size-4 mr-2" />}
                  Re-analyze
                </Button>
              </div>
            </div>
          </Card>
        </CollapsibleContent>
      </Collapsible>

      {/* Main Results Grid */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className={`grid gap-6 ${focusMode ? "grid-cols-1 max-w-4xl mx-auto" : "grid-cols-1 md:grid-cols-12"}`}
      >
        {/* Action Points - Always visible, takes priority in focus mode */}
        <motion.div variants={itemVariants} className={focusMode ? "col-span-1" : "col-span-1 md:col-span-8 lg:col-span-9"}>
          <Card className={`h-full border-border/50 shadow-sm ${focusMode ? 'shadow-xl shadow-primary/10 border-primary/30' : ''}`}>
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-primary/10 rounded-md text-primary">
                  <CheckCircle2 className="size-5" />
                </div>
                <div>
                  <CardTitle className="text-xl">Action Points</CardTitle>
                  <CardDescription>Extracted tasks and decisions</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {filteredActionPoints.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-center text-muted-foreground border-2 border-dashed border-border rounded-lg bg-muted/20">
                  <CheckCircle2 className="size-8 mb-2 opacity-20" />
                  <p>No action points found for this filter.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence>
                    {filteredActionPoints.map((ap, i) => (
                      <motion.div 
                        key={i}
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="flex items-start gap-3 p-4 rounded-lg bg-secondary/30 hover:bg-secondary/60 transition-colors group border border-transparent hover:border-border/50"
                        data-testid={`action-point-${i}`}
                      >
                        <div className="mt-0.5 size-5 rounded-full border-2 border-primary flex items-center justify-center flex-shrink-0 group-hover:bg-primary/10 transition-colors">
                          <div className="size-2 rounded-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <div className="flex-1 space-y-1">
                          <p className="text-sm font-medium leading-relaxed">{ap.text}</p>
                          <div className="flex items-center gap-2 mt-2">
                            {ap.person && (
                              <Badge variant="secondary" className="text-xs bg-background">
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
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Sidebar Cards - Hidden in focus mode */}
        {!focusMode && (
          <div className="col-span-1 md:col-span-4 lg:col-span-3 flex flex-col gap-6">
            
            {/* Summary Card */}
            <motion.div variants={itemVariants}>
              <Card className="border-border/50 shadow-sm bg-primary/5 border-primary/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Search className="size-4 text-primary" />
                    <CardTitle className="text-md">Summary</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-foreground/90 leading-relaxed" data-testid="summary-text">
                    {data.summary}
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* People Card */}
            <motion.div variants={itemVariants} className="flex-1 flex flex-col">
              <Card className="border-border/50 shadow-sm flex-1 flex flex-col">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="size-4 text-muted-foreground" />
                      <CardTitle className="text-md">People ({data.people.length})</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 p-0">
                  <ScrollArea className="h-[250px] w-full px-6 pb-6">
                    <div className="space-y-4">
                      {data.people.map((person, i) => (
                        <div key={i} className="flex items-center justify-between group" data-testid={`person-${person.name}`}>
                          <div className="flex items-center gap-3">
                            <div className="size-8 rounded-full bg-secondary flex items-center justify-center text-xs font-bold text-muted-foreground border border-border">
                              {person.name.substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <p className="text-sm font-medium leading-none">{person.name}</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {person.messageCount} msg{person.messageCount !== 1 ? 's' : ''}
                              </p>
                            </div>
                          </div>
                          {person.lastSeen && (
                            <div className="text-xs text-muted-foreground font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                              {person.lastSeen}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        )}
        
        {/* Messages Card - Hidden in focus mode */}
        {!focusMode && (
          <motion.div variants={itemVariants} className="col-span-1 md:col-span-12">
            <Card className="border-border/50 shadow-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="size-5 text-primary" />
                    <div>
                      <CardTitle className="text-xl">Message Log</CardTitle>
                      <CardDescription>Filtered timeline of messages</CardDescription>
                    </div>
                  </div>
                  <Badge variant="outline" className="font-mono">{filteredMessages.length} messages</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px] w-full pr-4">
                  {filteredMessages.length === 0 ? (
                     <div className="py-12 flex flex-col items-center justify-center text-center text-muted-foreground border-2 border-dashed border-border rounded-lg bg-muted/20">
                     <MessageSquare className="size-8 mb-2 opacity-20" />
                     <p>No messages match the current filters.</p>
                   </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredMessages.map((msg, i) => (
                        <div key={i} className="flex gap-4" data-testid={`message-${i}`}>
                          <div className="flex-shrink-0 mt-1">
                            <div className="size-8 rounded-full bg-secondary/50 flex items-center justify-center text-xs font-bold text-muted-foreground border border-border">
                              {msg.author.substring(0, 2).toUpperCase()}
                            </div>
                          </div>
                          <div className="flex-1 space-y-1 bg-muted/30 p-3 rounded-lg border border-border/30">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-semibold">{msg.author}</span>
                              {msg.timestamp && (
                                <span className="text-xs text-muted-foreground font-mono">{msg.timestamp}</span>
                              )}
                            </div>
                            <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
