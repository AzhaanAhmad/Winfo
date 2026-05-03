import { useState, useRef, useEffect, useCallback } from "react";
import { Hash, Volume2, ChevronDown, Inbox, Bell, Pin, Users, Search, HelpCircle, Smile, PlusCircle, Gift, Zap } from "lucide-react";

// ── Types ──────────────────────────────────────────────────────────────────

interface ParsedMessage {
  id: string;
  author: string;
  content: string;
  timestamp: string | null;
  avatarColor: string;
}

interface MessageGroup {
  author: string;
  avatarColor: string;
  timestamp: string | null;
  messages: { id: string; content: string }[];
}

interface DiscordWindowProps {
  onTextChange: (raw: string) => void;
}

// ── Helpers ────────────────────────────────────────────────────────────────

const AVATAR_COLORS = [
  "#5865f2", "#57f287", "#fee75c", "#eb459e",
  "#ed4245", "#00b0f4", "#f47b67", "#3ba55c",
  "#9b59b6", "#e67e22",
];

function avatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

// Supports formats:
//   [14:32] Username: message
//   [2:32 PM] Username: message
//   Username [14:32]: message
//   Username: message  (no timestamp)
//   Username — Today at 2:32 PM\n  message  (Discord export)
function parseMessages(raw: string): ParsedMessage[] {
  const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
  const results: ParsedMessage[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // [HH:MM] Author: content
    const m1 = line.match(/^\[(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[AP]M)?)\]\s+(.+?):\s+(.+)$/i);
    if (m1) {
      results.push({
        id: `${i}`,
        author: m1[2].trim(),
        content: m1[3].trim(),
        timestamp: m1[1],
        avatarColor: avatarColor(m1[2].trim()),
      });
      i++;
      continue;
    }

    // Author [HH:MM]: content
    const m2 = line.match(/^(.+?)\s+\[(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[AP]M)?)\]:\s+(.+)$/i);
    if (m2) {
      results.push({
        id: `${i}`,
        author: m2[1].trim(),
        content: m2[3].trim(),
        timestamp: m2[2],
        avatarColor: avatarColor(m2[1].trim()),
      });
      i++;
      continue;
    }

    // Discord export: "Author — Today at HH:MM AM"
    const m3 = line.match(/^(.+?)\s+[—–-]+\s+(?:Today|Yesterday|\d{2}\/\d{2}\/\d{4})\s+at\s+([\d:]+\s?[AP]M)/i);
    if (m3 && i + 1 < lines.length) {
      const content = lines[i + 1];
      if (content && !content.match(/^(.+?)\s+[—–-]+/)) {
        results.push({
          id: `${i}`,
          author: m3[1].trim(),
          content,
          timestamp: m3[2],
          avatarColor: avatarColor(m3[1].trim()),
        });
        i += 2;
        continue;
      }
    }

    // Author: content  (plain)
    const m4 = line.match(/^(.+?):\s+(.+)$/);
    if (m4 && m4[1].length < 40 && !m4[1].includes("[")) {
      results.push({
        id: `${i}`,
        author: m4[1].trim(),
        content: m4[2].trim(),
        timestamp: null,
        avatarColor: avatarColor(m4[1].trim()),
      });
      i++;
      continue;
    }

    // Fallback: attribute to previous author or "Unknown"
    const prev = results[results.length - 1];
    if (prev && line.length > 0) {
      results.push({
        id: `${i}`,
        author: prev.author,
        content: line,
        timestamp: null,
        avatarColor: prev.avatarColor,
      });
    }
    i++;
  }

  return results;
}

function groupMessages(messages: ParsedMessage[]): MessageGroup[] {
  const groups: MessageGroup[] = [];
  for (const msg of messages) {
    const last = groups[groups.length - 1];
    if (last && last.author === msg.author) {
      last.messages.push({ id: msg.id, content: msg.content });
    } else {
      groups.push({
        author: msg.author,
        avatarColor: msg.avatarColor,
        timestamp: msg.timestamp,
        messages: [{ id: msg.id, content: msg.content }],
      });
    }
  }
  return groups;
}

function messagesToRaw(messages: ParsedMessage[]): string {
  return messages
    .map((m) => (m.timestamp ? `[${m.timestamp}] ${m.author}: ${m.content}` : `${m.author}: ${m.content}`))
    .join("\n");
}

// ── Demo conversation ───────────────────────────────────────────────────────

const DEMO_RAW = `[09:03] maya: ok so i just woke up and apparently i missed like 200 messages last night lol
[09:04] maya: can someone pls tell me what happened
[09:05] alex: lmao ok so basically
[09:05] alex: we had the investor call, dan loved the pivot idea, jess had a meltdown about the UI timeline, and then we all agreed to ship something by thursday
[09:06] maya: wait thursday?? that's in 3 days
[09:06] jess: yep 😬
[09:07] maya: ok cool cool cool. no panic. totally fine
[09:07] alex: lol ur fine
[09:08] jess: honestly though this is what i was saying last month — we need a better way to catch up on these convos
[09:08] jess: i missed half the context yesterday bc i joined the call late
[09:09] alex: same tbh. i had to scroll back through like 300 msgs to figure out what got decided
[09:10] maya: wait what if we just... built that
[09:10] maya: like paste the messages, get a summary + what needs to happen
[09:11] alex: bro we're already building too much
[09:11] jess: no wait i kinda like this
[09:12] jess: think about it — you join late, you missed stuff, you just dump the chat log in and boom you know what's going on
[09:12] alex: i mean yeah that would've saved me like 20 min this morning
[09:13] maya: and the ai just pulls out the action items too
[09:13] maya: like "alex needs to finish auth by wed, jess needs to deliver mocks"
[09:14] alex: ok that's actually useful
[09:14] alex: idk why i pushed back lol
[09:15] jess: what do we even call it
[09:15] maya: something like... catch-up? recap?
[09:16] alex: those are boring
[09:16] jess: "what's the info" lol
[09:17] maya: wait
[09:17] maya: winfo
[09:17] alex: ...that's kinda sick actually
[09:18] jess: lmaooo it works
[09:18] maya: ok we're calling it winfo. done. next
[09:19] alex: should we scope it down tho? like just summaries first, no action items
[09:20] jess: no i think action items are the whole point
[09:20] jess: the summary is whatever. the "here's what YOU need to do" is the value
[09:21] maya: agree with jess
[09:21] alex: ok ok fair
[09:22] alex: thursday is going to be rough
[09:23] jess: we got this. probably
[09:23] maya: love the confidence`;

// ── Simulated channel list ──────────────────────────────────────────────────

const CHANNELS = [
  { name: "general", active: true },
  { name: "team-updates", active: false },
  { name: "action-items", active: false },
  { name: "random", active: false },
];

// ── Component ──────────────────────────────────────────────────────────────

export function DiscordWindow({ onTextChange }: DiscordWindowProps) {
  const [messages, setMessages] = useState<ParsedMessage[]>([]);
  const [draftInput, setDraftInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadDemo = useCallback(() => {
    const parsed = parseMessages(DEMO_RAW);
    setMessages(parsed);
    onTextChange(messagesToRaw(parsed));
    setDraftInput("");
  }, [onTextChange]);

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
      e.preventDefault();
      const pasted = e.clipboardData.getData("text");
      const parsed = parseMessages(pasted);
      if (parsed.length > 0) {
        setMessages(parsed);
        onTextChange(messagesToRaw(parsed));
        setDraftInput("");
      } else {
        // treat as single message from "You"
        setDraftInput(pasted);
      }
    },
    [onTextChange]
  );

  const handleSend = useCallback(() => {
    if (!draftInput.trim()) return;
    const newMsg: ParsedMessage = {
      id: `draft-${Date.now()}`,
      author: "You",
      content: draftInput.trim(),
      timestamp: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      avatarColor: "#5865f2",
    };
    const updated = [...messages, newMsg];
    setMessages(updated);
    onTextChange(messagesToRaw(updated));
    setDraftInput("");
  }, [draftInput, messages, onTextChange]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const groups = groupMessages(messages);
  const isEmpty = messages.length === 0;

  return (
    <div
      className="rounded-xl overflow-hidden border border-[#1e1f22] shadow-2xl"
      style={{ background: "#313338", color: "#dbdee1", fontFamily: "'gg sans', 'Noto Sans', sans-serif" }}
      data-testid="discord-window"
    >
      {/* ── Title bar ── */}
      <div
        style={{ background: "#1e1f22", height: 28 }}
        className="flex items-center px-4 gap-2"
      >
        <div className="flex gap-1.5">
          <div className="size-3 rounded-full bg-[#ed4245] opacity-80" />
          <div className="size-3 rounded-full bg-[#fee75c] opacity-80" />
          <div className="size-3 rounded-full bg-[#57f287] opacity-80" />
        </div>
        <span className="text-[10px] text-[#949ba4] mx-auto">Winfo Server — Discord</span>
      </div>

      <div className="flex h-[480px]">

        {/* ── Sidebar ── */}
        <div style={{ background: "#2b2d31", width: 220, flexShrink: 0 }} className="flex flex-col">
          {/* Server header */}
          <div
            style={{ borderBottom: "1px solid #1e1f22" }}
            className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-[#35373c] transition-colors"
          >
            <span className="font-bold text-sm text-white truncate">Winfo Server</span>
            <ChevronDown className="size-4 text-[#dbdee1] opacity-60 flex-shrink-0" />
          </div>

          {/* Channel list */}
          <div className="flex-1 overflow-y-auto px-2 pt-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#949ba4] px-2 mb-1">
              Text Channels
            </p>
            {CHANNELS.map((ch) => (
              <div
                key={ch.name}
                style={{
                  background: ch.active ? "#3f4147" : "transparent",
                  color: ch.active ? "#fff" : "#949ba4",
                  borderRadius: 4,
                }}
                className="flex items-center gap-1.5 px-2 py-1.5 cursor-pointer hover:bg-[#35373c] hover:text-[#dbdee1] transition-colors mb-0.5"
              >
                <Hash className="size-4 flex-shrink-0 opacity-70" />
                <span className="text-sm font-medium truncate">{ch.name}</span>
              </div>
            ))}

            <p className="text-[10px] font-bold uppercase tracking-wider text-[#949ba4] px-2 mb-1 mt-4">
              Voice Channels
            </p>
            <div className="flex items-center gap-1.5 px-2 py-1.5 text-[#949ba4] cursor-pointer hover:text-[#dbdee1] transition-colors">
              <Volume2 className="size-4 flex-shrink-0 opacity-70" />
              <span className="text-sm">General Voice</span>
            </div>
          </div>

          {/* User panel */}
          <div style={{ background: "#232428", borderTop: "1px solid #1e1f22" }} className="p-3 flex items-center gap-2">
            <div
              className="size-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
              style={{ background: "#5865f2" }}
            >
              YO
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate leading-none">You</p>
              <p className="text-[10px] text-[#949ba4] mt-0.5">Online</p>
            </div>
          </div>
        </div>

        {/* ── Main chat area ── */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Channel header */}
          <div
            style={{ borderBottom: "1px solid #1e1f22", background: "#313338" }}
            className="flex items-center justify-between px-4 h-12 flex-shrink-0"
          >
            <div className="flex items-center gap-2">
              <Hash className="size-5 text-[#949ba4]" />
              <span className="font-bold text-sm text-white">general</span>
              <div className="h-4 w-px bg-[#3f4147] mx-1" />
              <span className="text-xs text-[#949ba4]">Simulated channel</span>
            </div>
            <div className="flex items-center gap-2 text-[#949ba4]">
              <button
                onClick={loadDemo}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-semibold transition-all hover:opacity-90 active:scale-95"
                style={{ background: "#5865f2", color: "#fff" }}
                data-testid="load-demo"
                title="Load a realistic startup demo conversation"
              >
                <Zap className="size-3" />
                Load Demo Chat
              </button>
              <div className="w-px h-4 bg-[#3f4147]" />
              <Bell className="size-4 cursor-pointer hover:text-white transition-colors" />
              <Pin className="size-4 cursor-pointer hover:text-white transition-colors" />
              <Users className="size-4 cursor-pointer hover:text-white transition-colors" />
              <Search className="size-4 cursor-pointer hover:text-white transition-colors" />
              <Inbox className="size-4 cursor-pointer hover:text-white transition-colors" />
              <HelpCircle className="size-4 cursor-pointer hover:text-white transition-colors" />
            </div>
          </div>

          {/* Messages */}
          <div
            className="flex-1 overflow-y-auto py-4 space-y-0.5"
            style={{ background: "#313338" }}
          >
            {isEmpty ? (
              <div className="flex flex-col items-center justify-center h-full gap-5 text-center px-8">
                <div
                  className="size-14 rounded-full flex items-center justify-center"
                  style={{ background: "#5865f2" }}
                >
                  <Hash className="size-7 text-white" />
                </div>
                <div className="space-y-1.5">
                  <p className="font-bold text-xl text-white">Welcome to #general!</p>
                  <p className="text-[#949ba4] text-sm leading-relaxed max-w-xs">
                    Paste your chat log in the input below, or try a built-in startup demo to see how it works.
                  </p>
                </div>
                <button
                  onClick={loadDemo}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all hover:opacity-90 active:scale-95 shadow-lg"
                  style={{ background: "#5865f2", color: "#fff" }}
                  data-testid="load-demo-empty"
                >
                  <Zap className="size-4" />
                  Load Startup Demo Chat
                </button>
                <p className="text-[10px] text-[#949ba4]">
                  or paste any log in{" "}
                  <code className="text-[#dbdee1] bg-[#2b2d31] px-1 rounded">[HH:MM] Name: message</code>{" "}
                  format below
                </p>
              </div>
            ) : (
              <>
                {groups.map((group, gi) => (
                  <div key={gi} className="flex items-start gap-4 px-4 py-1 hover:bg-[#2e3035] transition-colors group">
                    {/* Avatar */}
                    <div
                      className="size-10 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 mt-0.5"
                      style={{ background: group.avatarColor }}
                    >
                      {initials(group.author)}
                    </div>
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2 mb-1">
                        <span
                          className="text-sm font-semibold leading-none hover:underline cursor-pointer"
                          style={{ color: group.avatarColor }}
                        >
                          {group.author}
                        </span>
                        {group.timestamp && (
                          <span className="text-[10px] text-[#949ba4]">
                            Today at {group.timestamp}
                          </span>
                        )}
                      </div>
                      {group.messages.map((m) => (
                        <p
                          key={m.id}
                          className="text-sm leading-relaxed text-[#dbdee1]"
                          style={{ wordBreak: "break-word" }}
                        >
                          {m.content}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </>
            )}
          </div>

          {/* Message input */}
          <div className="px-4 pb-4 pt-2 flex-shrink-0" style={{ background: "#313338" }}>
            <div
              className="flex items-end gap-3 rounded-lg px-3 py-2.5"
              style={{ background: "#383a40" }}
            >
              <button className="text-[#949ba4] hover:text-white transition-colors flex-shrink-0 pb-0.5">
                <PlusCircle className="size-5" />
              </button>
              <textarea
                ref={inputRef}
                value={draftInput}
                onChange={(e) => setDraftInput(e.target.value)}
                onPaste={handlePaste}
                onKeyDown={handleKeyDown}
                placeholder="Message #general — or paste chat logs here…"
                rows={1}
                className="flex-1 bg-transparent text-sm text-[#dbdee1] placeholder-[#949ba4] resize-none outline-none leading-relaxed min-h-[24px] max-h-[120px]"
                style={{ fontFamily: "inherit", scrollbarWidth: "thin" }}
                data-testid="discord-input"
              />
              <div className="flex items-center gap-2 flex-shrink-0 pb-0.5">
                <button className="text-[#949ba4] hover:text-white transition-colors">
                  <Gift className="size-5" />
                </button>
                <button className="text-[#949ba4] hover:text-white transition-colors">
                  <Smile className="size-5" />
                </button>
              </div>
            </div>
            <p className="text-[10px] text-[#949ba4] mt-1.5 text-center">
              Paste a chat log to parse it as messages · Press Enter to add individual messages
            </p>
          </div>
        </div>
      </div>

      {/* ── Simulated badge ── */}
      <div
        style={{ background: "#1e1f22", borderTop: "1px solid #111214" }}
        className="px-4 py-2 flex items-center justify-between"
      >
        <div className="flex items-center gap-2">
          <div className="size-2 rounded-full bg-[#57f287]" />
          <span className="text-[10px] text-[#949ba4]">
            Discord Mode — Simulated · No real Discord connection
          </span>
        </div>
        <span className="text-[10px] text-[#949ba4]">
          {messages.length} message{messages.length !== 1 ? "s" : ""} loaded
        </span>
      </div>
    </div>
  );
}
