"use client";

import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Send,
  Bot,
  User,
  Plus,
  MessageSquare,
  Trash2,
  Sparkles,
  Menu,
  X,
  LoaderCircle,
} from "lucide-react";

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function sendMessage(text) {
    const userText = text.trim();

    if (!userText || loading) return;

    const updatedMessages = [
      ...messages,
      { role: "user", content: userText },
    ];

    setMessages(updatedMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setMessages([
        ...updatedMessages,
        { role: "assistant", content: data.reply },
      ]);

    } catch (err) {
      setError(err.message || "Unable to connect to AI.");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function newChat() {
    setMessages([]);
    setInput("");
    setError("");
    setSidebarOpen(false);
  }

  const suggestions = [
    "Explain artificial intelligence",
    "Write a Python program",
    "What is machine learning?",
    "Help me with mathematics",
  ];

  return (
    <main className="flex h-screen bg-[#f8fafc] text-slate-800">

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-72
        bg-[#111827] p-5 text-white transition-transform
        md:static md:translate-x-0
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="text-violet-400" size={25} />
            <h1 className="text-xl font-bold">AI Assistant</h1>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden"
            aria-label="Close menu"
          >
            <X />
          </button>
        </div>

        <button
          onClick={newChat}
          className="flex w-full items-center justify-center
          gap-2 rounded-xl bg-violet-600 p-3
          font-medium hover:bg-violet-700"
        >
          <Plus size={19} />
          New Chat
        </button>

        <div className="mt-8">
          <p className="mb-4 text-xs font-semibold uppercase
          tracking-widest text-slate-400">
            Current Conversation
          </p>

          {messages.length > 0 ? (
            <div className="flex items-center gap-2 rounded-lg
            bg-slate-800 p-3 text-sm">
              <MessageSquare size={17} />
              Chat session
            </div>
          ) : (
            <p className="text-sm text-slate-400">
              No conversations yet.
            </p>
          )}
        </div>

        <div className="absolute bottom-5 left-5 right-5
        rounded-xl bg-slate-800 p-3">
          <p className="text-sm font-semibold">Powered by Groq</p>
          <p className="mt-1 text-xs text-slate-400">
            AI-powered conversations
          </p>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main area */}
      <section className="flex min-w-0 flex-1 flex-col">

        {/* Header */}
        <header className="flex h-16 items-center justify-between
        border-b border-slate-200 bg-white px-4 md:px-8">

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden"
              aria-label="Open menu"
            >
              <Menu />
            </button>

            <div>
              <h2 className="font-bold">AI Chatbot</h2>
              <p className="text-xs text-slate-500">
                Your general-purpose AI assistant
              </p>
            </div>
          </div>

          <button
            onClick={newChat}
            className="flex items-center gap-2 rounded-lg
            border border-slate-200 px-3 py-2 text-sm
            hover:bg-slate-100"
          >
            <Trash2 size={15} />
            <span className="hidden sm:inline">Clear Chat</span>
          </button>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6 md:px-10">

          <div className="mx-auto max-w-3xl">

            {messages.length === 0 ? (
              <div className="flex min-h-[65vh] flex-col
              items-center justify-center text-center">

                <div className="mb-5 rounded-2xl
                bg-violet-100 p-5">
                  <Bot size={42} className="text-violet-600" />
                </div>

                <h1 className="text-3xl font-bold
                tracking-tight md:text-4xl">
                  How can I help you today?
                </h1>

                <p className="mt-3 max-w-md text-sm
                leading-6 text-slate-500">
                  Ask me anything. I can help with programming,
                  education, science, technology and much more.
                </p>

                <div className="mt-8 grid w-full grid-cols-1
                gap-3 sm:grid-cols-2">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => sendMessage(suggestion)}
                      className="rounded-xl border border-slate-200
                      bg-white p-4 text-left text-sm
                      transition hover:border-violet-400
                      hover:bg-violet-50"
                    >
                      <Sparkles size={17}
                      className="mb-2 text-violet-500" />
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex gap-3 ${
                      message.role === "user"
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    {message.role === "assistant" && (
                      <div className="h-9 w-9 shrink-0
                      rounded-xl bg-violet-100 p-2">
                        <Bot size={20}
                        className="text-violet-600" />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] rounded-2xl p-4
                      text-sm leading-7 ${
                        message.role === "user"
                          ? "bg-violet-600 text-white"
                          : "border border-slate-200 bg-white"
                      }`}
                    >
                      {message.role === "assistant" ? (
                        <div className="prose prose-sm max-w-none
                        break-words prose-headings:text-slate-800
                        prose-p:text-slate-700 prose-a:text-violet-600
                        prose-pre:overflow-x-auto prose-pre:rounded-lg
                        prose-pre:bg-slate-900 prose-pre:text-white
                        prose-code:break-words prose-table:block
                        prose-table:overflow-x-auto">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {message.content}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap">
                          {message.content}
                        </p>
                      )}
                    </div>

                    {message.role === "user" && (
                      <div className="h-9 w-9 shrink-0
                      rounded-xl bg-slate-200 p-2">
                        <User size={20} />
                      </div>
                    )}
                  </div>
                ))}

                {loading && (
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-violet-100 p-2">
                      <Bot size={20} className="text-violet-600" />
                    </div>
                    <div className="flex items-center gap-2
                    rounded-xl border bg-white px-4 py-3 text-sm
                    text-slate-500">
                      <LoaderCircle size={17}
                      className="animate-spin" />
                      AI is thinking...
                    </div>
                  </div>
                )}

                <div ref={bottomRef} />
              </div>
            )}

            {error && (
              <div className="mt-5 rounded-lg border
              border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Input area */}
        <div className="border-t border-slate-200
        bg-white px-4 py-4 md:px-8">

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="mx-auto flex max-w-3xl items-end
            gap-3 rounded-2xl border border-slate-300
            bg-white p-2 shadow-sm focus-within:border-violet-400"
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(input);
                }
              }}
              placeholder="Ask anything..."
              rows={1}
              disabled={loading}
              className="max-h-32 min-h-11 flex-1 resize-y
              bg-transparent px-3 py-3 text-sm outline-none
              disabled:opacity-50"
            />

            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="mb-1 rounded-xl bg-violet-600 p-3
              text-white transition hover:bg-violet-700
              disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={19} />
            </button>
          </form>

          <p className="mt-3 text-center text-xs text-slate-400">
            AI can make mistakes. Verify important information.
          </p>
        </div>
      </section>
    </main>
  );
}
