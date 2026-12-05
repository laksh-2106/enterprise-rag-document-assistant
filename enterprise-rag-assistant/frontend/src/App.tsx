
import { useState } from "react";
import { askQuestion, type ChatResponse } from "./services/api";
import UploadPanel from "./components/UploadPanel";

import {
  LayoutDashboard,
  MessageSquare,
  Files,
  Settings,
  Search,
  Bell,
  Plus,
  FileText,
  File,
  FileType,
  ArrowUpRight,
  Sparkles,
  Menu,
  X,
  Send,
  Bot,
  Clock3,
  CheckCircle2,
  Database,
  Loader2,
  AlertCircle,
} from "lucide-react";

type Tab = "Dashboard" | "AI Assistant" | "Documents" | "Settings";

const documents = [
  {
    name: "Employee HR Policy.pdf",
    type: "PDF",
    size: "2.4 MB",
    date: "Today",
    status: "Processed",
  },
  {
    name: "Technical Documentation.docx",
    type: "DOCX",
    size: "1.8 MB",
    date: "Yesterday",
    status: "Processed",
  },
  {
    name: "Company Guidelines.txt",
    type: "TXT",
    size: "450 KB",
    date: "2 days ago",
    status: "Processed",
  },
];

function App() {
  const [activeTab, setActiveTab] = useState<Tab>("Dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [question, setQuestion] = useState("");

  // AI Chat states
  const [chatResponse, setChatResponse] =
    useState<ChatResponse | null>(null);

  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  const navigation = [
    { name: "Dashboard" as Tab, icon: LayoutDashboard },
    { name: "AI Assistant" as Tab, icon: MessageSquare },
    { name: "Documents" as Tab, icon: Files },
    { name: "Settings" as Tab, icon: Settings },
  ];

  // Connect AI Chat with FastAPI backend
  const handleAsk = async () => {
    if (!question.trim() || chatLoading) return;

    setActiveTab("AI Assistant");
    setChatLoading(true);
    setChatError("");
    setChatResponse(null);

    try {
      const result = await askQuestion(question.trim(), 5);
      setChatResponse(result);
    } catch (error) {
      console.error("Chat API Error:", error);

      setChatError(
        error instanceof Error
          ? error.message
          : "Unable to get an answer. Please try again."
      );
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090d18] text-slate-200">
      <div className="flex min-h-screen">

        {/* Mobile overlay */}
        {mobileMenu && (
          <div
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
            onClick={() => setMobileMenu(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 bg-[#0d1322] transition-transform lg:static lg:translate-x-0 ${
            mobileMenu ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600">
                <Sparkles size={22} className="text-white" />
              </div>

              <div>
                <h1 className="font-bold tracking-wide text-white">
                  Nexus AI
                </h1>
                <p className="text-xs text-slate-500">
                  Enterprise Knowledge
                </p>
              </div>
            </div>

            <button
              className="lg:hidden"
              onClick={() => setMobileMenu(false)}
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
          </div>

          <div className="px-4 pt-8">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
              Workspace
            </p>

            <nav className="space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.name;

                return (
                  <button
                    key={item.name}
                    onClick={() => {
                      setActiveTab(item.name);
                      setMobileMenu(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                      active
                        ? "bg-indigo-600/15 font-semibold text-indigo-400"
                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <Icon size={19} />
                    {item.name}

                    {active && (
                      <span className="ml-auto h-2 w-2 rounded-full bg-indigo-400" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-auto p-4">
            <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/10 p-4">
              <div className="mb-3 flex items-center gap-2 text-indigo-300">
                <Database size={18} />
                <span className="text-sm font-semibold">
                  Knowledge Base
                </span>
              </div>

              <p className="text-2xl font-bold text-white">Active</p>

              <p className="mt-1 text-xs text-slate-400">
                Your AI workspace is ready
              </p>

              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-700">
                <div className="h-full w-3/4 rounded-full bg-indigo-500" />
              </div>
            </div>

            <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-700 font-bold text-white">
                LA
              </div>

              <div>
                <p className="text-sm font-semibold text-white">
                  Workspace User
                </p>
                <p className="text-xs text-slate-500">Administrator</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1">

          {/* Header */}
          <header className="flex h-20 items-center justify-between border-b border-white/10 px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                className="text-slate-400 lg:hidden"
                onClick={() => setMobileMenu(true)}
                aria-label="Open menu"
              >
                <Menu size={23} />
              </button>

              <div>
                <p className="text-sm text-slate-500">
                  Workspace / Overview
                </p>
                <h2 className="font-semibold text-white">
                  {activeTab}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                className="rounded-xl border border-white/10 p-2.5 text-slate-400 hover:bg-white/5"
                aria-label="Search"
              >
                <Search size={18} />
              </button>

              <button
                className="relative rounded-xl border border-white/10 p-2.5 text-slate-400 hover:bg-white/5"
                aria-label="Notifications"
              >
                <Bell size={18} />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-indigo-400" />
              </button>

              <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white sm:flex">
                LA
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-8 p-5 sm:p-8">

            {/* Welcome */}
            <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div>
                <p className="mb-2 text-sm text-indigo-400">
                  <Sparkles size={15} className="mr-2 inline" />
                  AI-powered knowledge workspace
                </p>

                <h1 className="text-3xl font-bold tracking-tight text-white">
                  Welcome back!
                </h1>

                <p className="mt-2 text-sm text-slate-400">
                  Manage your documents and get intelligent answers.
                </p>
              </div>

              <button
                onClick={() => setActiveTab("Documents")}
                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-500"
              >
                <Plus size={18} />
                Add Documents
              </button>
            </section>

            {/* Statistics */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  title: "Total Documents",
                  value: "03",
                  change: "Uploaded files",
                  icon: Files,
                },
                {
                  title: "Processed Chunks",
                  value: "128",
                  change: "Indexed knowledge",
                  icon: Database,
                },
                {
                  title: "AI Queries",
                  value: "24",
                  change: "Questions asked",
                  icon: MessageSquare,
                },
                {
                  title: "System Status",
                  value: "Online",
                  change: "Workspace available",
                  icon: CheckCircle2,
                },
              ].map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className="rounded-2xl border border-white/10 bg-[#111827] p-5 transition hover:border-indigo-500/30"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-slate-400">
                        {stat.title}
                      </p>

                      <div className="rounded-xl bg-indigo-500/10 p-2.5 text-indigo-400">
                        <Icon size={20} />
                      </div>
                    </div>

                    <h3 className="mt-5 text-3xl font-bold text-white">
                      {stat.value}
                    </h3>

                    <p className="mt-2 text-xs text-slate-500">
                      {stat.change}
                    </p>
                  </div>
                );
              })}
            </section>

            {/* AI Assistant and Upload */}
            <section className="grid gap-6 xl:grid-cols-3">

              {/* AI Assistant */}
              <div className="rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-600/15 to-[#111827] p-6 xl:col-span-2">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-indigo-600 p-3">
                    <Bot size={24} className="text-white" />
                  </div>

                  <div>
                    <h3 className="font-semibold text-white">
                      Ask your AI Assistant
                    </h3>
                    <p className="text-xs text-slate-400">
                      Get answers from your uploaded documents
                    </p>
                  </div>

                  <span className="ml-auto rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
                    Ready
                  </span>
                </div>

                {/* Question input */}
                <div className="mt-8 rounded-xl border border-white/10 bg-[#0b1120]/80 p-4">
                  <label
                    htmlFor="question"
                    className="mb-3 block text-sm text-slate-400"
                  >
                    What would you like to know?
                  </label>

                  <textarea
                    id="question"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void handleAsk();
                      }
                    }}
                    placeholder="Example: How many annual leaves do employees get?"
                    rows={3}
                    className="w-full resize-none bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
                  />

                  <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
                    <span className="text-xs text-slate-500">
                      Answers based on your knowledge base
                    </span>

                    <button
                      onClick={() => void handleAsk()}
                      disabled={chatLoading || !question.trim()}
                      className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {chatLoading ? "Thinking..." : "Ask AI"}
                      {chatLoading ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Send size={15} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Suggested questions */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {[
                    "Summarize my documents",
                    "Explain company policies",
                    "Find important information",
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setQuestion(suggestion)}
                      className="rounded-full border border-white/10 px-3 py-2 text-xs text-slate-400 transition hover:border-indigo-500/50 hover:text-indigo-300"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>

                {/* Loading state */}
                {chatLoading && (
                  <div className="mt-5 rounded-xl border border-indigo-500/20 bg-[#0b1120] p-5">
                    <div className="flex items-center gap-3 text-indigo-400">
                      <Sparkles size={20} className="animate-pulse" />
                      <p className="text-sm">
                        AI is searching your knowledge base...
                      </p>
                    </div>
                    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div className="h-full w-1/2 animate-pulse rounded-full bg-indigo-500" />
                    </div>
                  </div>
                )}

                {/* Error state */}
                {chatError && (
                  <div className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4">
                    <div className="flex items-center gap-2 text-red-400">
                      <AlertCircle size={18} />
                      <p className="text-sm font-semibold">
                        Unable to get answer
                      </p>
                    </div>

                    <p className="mt-2 text-sm text-red-300">
                      {chatError}
                    </p>
                  </div>
                )}

                {/* AI response */}
                {chatResponse && (
                  <div className="mt-5 rounded-xl border border-indigo-500/20 bg-[#0b1120] p-5">
                    <div className="mb-4 flex items-center gap-2">
                      <Bot size={20} className="text-indigo-400" />
                      <h4 className="font-semibold text-white">
                        AI Answer
                      </h4>
                    </div>

                    <p className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
                      {chatResponse.answer}
                    </p>

                    <div className="mt-5 border-t border-white/10 pt-4">
                      <p className="text-xs font-semibold text-indigo-300">
                        Retrieved Chunks: {chatResponse.retrieved_chunks}
                      </p>

                      {chatResponse.sources.length > 0 && (
                        <div className="mt-3 space-y-2">
                          <p className="text-xs font-semibold text-slate-400">
                            Sources
                          </p>

                          {chatResponse.sources.map((source, index) => (
                            <div
                              key={`${source.filename}-${source.page}-${index}`}
                              className="rounded-lg border border-white/10 bg-white/[0.02] p-3"
                            >
                              <p className="text-sm text-slate-200">
                                {source.filename}
                              </p>

                              <p className="mt-1 text-xs text-slate-500">
                                Page: {source.page ?? "Not available"} ·
                                Distance: {source.distance.toFixed(4)}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Real Upload Component */}
              <UploadPanel />

            </section>

            {/* Recent documents - demo data for now */}
            <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111827]">
              <div className="flex items-center justify-between border-b border-white/10 p-5">
                <div>
                  <h3 className="font-semibold text-white">
                    Recent Documents
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Your recently added knowledge sources
                  </p>
                </div>

                <button
                  onClick={() => setActiveTab("Documents")}
                  className="flex items-center gap-1 text-sm text-indigo-400 hover:text-indigo-300"
                >
                  View all <ArrowUpRight size={16} />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead className="bg-white/[0.02] text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-4 font-medium">Document</th>
                      <th className="px-5 py-4 font-medium">Size</th>
                      <th className="px-5 py-4 font-medium">Added</th>
                      <th className="px-5 py-4 font-medium">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {documents.map((doc) => (
                      <tr
                        key={doc.name}
                        className="border-t border-white/5 hover:bg-white/[0.02]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-400">
                              {doc.type === "PDF" ? (
                                <FileText size={19} />
                              ) : doc.type === "DOCX" ? (
                                <FileType size={19} />
                              ) : (
                                <File size={19} />
                              )}
                            </div>

                            <div>
                              <p className="font-medium text-slate-200">
                                {doc.name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {doc.type}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-slate-400">
                          {doc.size}
                        </td>

                        <td className="px-5 py-4 text-slate-400">
                          <span className="flex items-center gap-2">
                            <Clock3 size={14} />
                            {doc.date}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
                            {doc.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Footer */}
            <footer className="flex flex-col justify-between gap-2 border-t border-white/10 pt-5 text-xs text-slate-600 sm:flex-row">
              <p>© 2026 Nexus AI – Enterprise RAG Assistant</p>
              <p>Powered by FastAPI · Gemini · ChromaDB</p>
            </footer>

          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
