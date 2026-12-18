import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { profile, projects, experience, skillGroups, events, education } from "../lib/data";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Entry = { text: string; command?: boolean; id?: string };
type Directory = { [name: string]: string | Directory };
type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const tree: Directory = {
  about: `${profile.name} — ${profile.title}\n${profile.about}`,
  projects: Object.fromEntries(projects.map((p) => [p.id, `${p.title}\n${p.org}\n${p.summary}\n\n${p.bullets.map((b) => `• ${b}`).join("\n")}\n\nStack: ${p.stack.join(", ")}`])),
  experience: Object.fromEntries(experience.map((j) => [j.id, `${j.company} — ${j.role}\n${j.period} · ${j.place}\n${j.summary}\n\n${j.bullets.map((b) => `• ${b}`).join("\n")}\n\nStack: ${j.stack.join(", ")}`])),
  skills: Object.fromEntries(skillGroups.map((s) => [s.group.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, ""), `${s.group}\n${s.items.join(", ")}`])),
  community: Object.fromEntries(events.map((e) => [e.id, `${e.title} — ${e.when}\n${e.summary}\n${e.details.join("\n")}`])),
  education: education.map((e) => `${e.title} — ${e.place} (${e.when})\n${e.note}`).join("\n\n"),
  contact: `${profile.email}\n${profile.phone}\n${profile.location}\n${profile.socials.map((s) => `${s.label}: ${s.href}`).join("\n")}\nResume: ${profile.resume}`,
};

function resolve(path: string, cwd: string[]): string[] {
  const parts = path.startsWith("/") || path.startsWith("~") ? [] : [...cwd];
  for (const part of path.replace(/^~/, "").split("/")) {
    if (part === "..") parts.pop();
    else if (part && part !== ".") parts.push(part);
  }
  return parts;
}

function lookup(parts: string[]): string | Directory | undefined {
  let node: string | Directory | undefined = tree;
  for (const part of parts) {
    if (typeof node !== "object" || node === null) return undefined;
    node = node[part];
  }
  return node;
}

const welcome = "Welcome to Aadhityaa's portfolio terminal.\nType help to see commands, or try ls projects.";
const prompt = (cwd: string[]) => `aadhityaa@portfolio:~${cwd.length ? `/${cwd.join("/")}` : ""}$`;

export default function Terminal() {
  const [entries, setEntries] = useState<Entry[]>([{ text: welcome }]);
  const [aiEntries, setAiEntries] = useState<Entry[]>([]);
  const [input, setInput] = useState("");
  const [cwd, setCwd] = useState<string[]>([]);
  const [aiMode, setAiMode] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const outputRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const conversationRef = useRef<ChatMessage[]>([]);
  const aiBusyRef = useRef(false);

  useEffect(() => { if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight; }, [entries, aiEntries]);

  async function run(raw: string) {
    const value = raw.trim();
    if (!value) return;
    if (aiMode) {
      if (aiBusyRef.current) return;
      aiBusyRef.current = true;

      let answerText = "";
      const answerId = crypto.randomUUID();

      setAiEntries((previous) => [
        ...previous,
        { text: `You: ${value}`, command: true },
        { id: answerId, text: "AI: " },
      ]);
      setInput("");

      function appendAnswer(text: string) {
        answerText += text;
        setAiEntries((previous) =>
          previous.map((entry) =>
            entry.id === answerId
              ? { ...entry, text: entry.text + text }
              : entry
          )
        );
      }

      try {
        const response = await fetch(import.meta.env.VITE_CHAT_URL ?? "/api/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: value,
            history: conversationRef.current,
          }),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.error || "The request failed.");
        }

        if (!response.body) {
          throw new Error("The server returned no response stream.");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        let buffer = "";
        let streamFinished = false;

        function processEvent(event: string) {
          const data = event
            .split("\n")
            .filter((line) => line.startsWith("data:"))
            .map((line) => line.slice(5).replace(/^ /, ""))
            .join("\n");

          if (!data) return;

          if (data === "[DONE]") {
            streamFinished = true;
            return;
          }

          const parsed = JSON.parse(data);

          if (parsed.error) {
            throw new Error(parsed.error.message || "The AI stream failed.");
          }

          const text = parsed.choices?.[0]?.delta?.content;

          if (typeof text === "string" && text) {
            appendAnswer(text);
          }
        }

        function processBufferedEvents() {
          buffer = buffer.replace(/\r\n/g, "\n");

          let boundary: number;

          while ((boundary = buffer.indexOf("\n\n")) !== -1) {
            const event = buffer.slice(0, boundary);
            buffer = buffer.slice(boundary + 2);
            processEvent(event);

            if (streamFinished) return;
          }
        }

        try {
          while (!streamFinished) {
            const { done, value } = await reader.read();

            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            processBufferedEvents();
          }

          buffer += decoder.decode();
          processBufferedEvents();

          if (!streamFinished) {
            throw new Error("The AI stream ended unexpectedly.");
          }
          if (answerText.trim()) {
            const updatedHistory: ChatMessage[] = [
              ...conversationRef.current,
              { role: "user", content: value },
              { role: "assistant", content: answerText },
            ];

            conversationRef.current = updatedHistory.slice(-6);
          }
        } finally {
          reader.releaseLock();
        }
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Something went wrong.";

        setAiEntries((previous) => [
          ...previous,
          { text: `Error: ${message}` },
        ]);
      } finally {
        aiBusyRef.current = false;
      }

      return;
    }
    const [cmd, ...args] = value.split(/\s+/);
    const target = args[0];
    let result = "";
    if (cmd === "clear") { setEntries([]); }
    else {
      if (cmd === "help") result = "Commands:\n  ls [path]   list items\n  cd [path]   change directory\n  pwd         show current location\n  cat <path>  read an item\n  clear       clear the terminal\n  help        show this help\n\nTry: ls projects  ·  cat projects/mcp-servers\nUse ↑ / ↓ to browse command history.";
      else if (cmd === "pwd") result = `/${cwd.join("/")}`;
      else if (cmd === "ls") {
        const node = lookup(resolve(target ?? ".", cwd));
        result = node === undefined ? `ls: ${target}: no such file or directory` : typeof node === "string" ? target : Object.keys(node).join("  ");
      } else if (cmd === "cd") {
        const next = resolve(target ?? "~", cwd);
        const node = lookup(next);
        if (node === undefined) result = `cd: ${target}: no such directory`;
        else if (typeof node === "string") result = `cd: ${target}: not a directory`;
        else setCwd(next);
      } else if (cmd === "cat") {
        const node = target ? lookup(resolve(target, cwd)) : undefined;
        result = !target ? "cat: provide a path, for example cat about" : node === undefined ? `cat: ${target}: no such file` : typeof node === "string" ? node : `cat: ${target}: is a directory`;
      } else result = `${cmd}: command not found. Type help for available commands.`;
      setEntries((old) => [...old, { text: `${prompt(cwd)} ${value}`, command: true }, ...(result ? [{ text: result }] : [])]);
    }
    setHistory((old) => [...old, value]);
    setHistoryIndex(history.length + 1);
    setInput("");
  }

  function submit(e: FormEvent) { e.preventDefault(); run(input); }
  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = Math.max(0, Math.min(history.length, historyIndex + (e.key === "ArrowUp" ? -1 : 1)));
      setHistoryIndex(next);
      setInput(history[next] ?? "");
    }
  }

  return (
    <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-stroke bg-[#070b1d]/90 shadow-2xl shadow-cyan/10 backdrop-blur">
      <div className="flex items-center gap-2 border-b border-stroke px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-pink" /><span className="h-3 w-3 rounded-full bg-amber-300" /><span className="h-3 w-3 rounded-full bg-lime" />
        <span className="ml-3 font-mono text-sm text-muted">portfolio — interactive terminal</span>
        <button
          type="button"
          role="switch"
          aria-checked={aiMode}
          onClick={() => setAiMode((previous) => !previous)}
          className="ml-auto inline-flex items-center gap-2 font-mono text-xs text-muted"
        >
          <span>AI mode</span>

          <span
            className={`relative inline-block h-6 w-11 shrink-0 rounded-full transition-colors ${
              aiMode ? "bg-cyan" : "bg-slate-600"
            }`}
          >
            <span
              className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform ${
                aiMode ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </span>

          <span>{aiMode ? "On" : "Off"}</span>
        </button>
      </div>
      <div ref={outputRef} className="h-[26rem] overflow-y-auto p-6 font-mono text-[14px] leading-relaxed md:h-[32rem] md:text-[15px]" onClick={() => inputRef.current?.focus()}>
        <div aria-live="polite" className="space-y-2">
          {aiMode && (
            <div className="whitespace-pre-wrap text-slate-300">
              Welcome to Aadhityaa's AI assistant.{"\n"}
              Ask a question about his projects, skills, or experience.
            </div>
          )}
          {(aiMode ? aiEntries : entries).map((entry, i) => (
          <div
            key={entry.id ?? i}
            className={`break-words ${
              entry.command ? "text-cyan" : "text-slate-300"
            }`}
          >
            {aiMode && entry.id ? (
              <div>
                <span className="text-lime">AI:</span>
                <div className="mt-1 overflow-x-auto [&_h3]:mt-4 [&_h3]:font-bold [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-2 [&_th]:border [&_th]:border-stroke [&_th]:p-2 [&_td]:border [&_td]:border-stroke [&_td]:p-2">
                  <Markdown remarkPlugins={[remarkGfm]}>
                    {entry.text.slice(4)}
                  </Markdown>
                </div>
              </div>
            ) : (
              <div className="whitespace-pre-wrap">{entry.text}</div>
            )}
          </div>
        ))}
        </div>
        <form onSubmit={submit} className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <label htmlFor="portfolio-terminal-input" className="break-all text-lime">{aiMode ? "Ask AI >" : prompt(cwd)}</label>
          <input ref={inputRef} id="portfolio-terminal-input" aria-label="Terminal command" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKeyDown} autoComplete="off" autoCapitalize="none" spellCheck={false} className="min-w-[6rem] flex-1 bg-transparent text-white outline-none" placeholder={aiMode ? "Ask about Aadhityaa..." : "Type a command..."} />
        </form>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-stroke px-4 py-2 font-mono text-xs text-muted">
        {["help", "ls", "cat projects/mcp-servers"].map((cmd) => <button key={cmd} type="button" onClick={() => { run(cmd); inputRef.current?.focus(); }} className="rounded border border-stroke px-2 py-1 hover:border-cyan hover:text-cyan">{cmd}</button>)}
      </div>
    </div>
  );
}
