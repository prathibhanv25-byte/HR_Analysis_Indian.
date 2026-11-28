import React, { useState, useRef, useEffect } from "react";
import { 
  MessageSquareCode, 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  HelpCircle, 
  RefreshCw,
  Clock
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ChatMessage {
  role: "user" | "model";
  text: string;
  timestamp: Date;
}

export default function ChatbotModule() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "model",
      text: "Hello! I am **Workday HR AI**, your secure organizational oracle. I have complete real-time access to our employee database, department budgets, and attrition scores. How can I assist you with talent strategy today?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Quick Action Suggestions
  const suggestions = [
    "What is our current organization attrition rate?",
    "Which departments have the highest attrition risk?",
    "Recommend a retention plan for a highly capable software engineer.",
    "Draft a policy template for reducing employee overtime burnout."
  ];

  // Auto Scroll
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || sending) return;

    const userMsg: ChatMessage = {
      role: "user",
      text: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        text: m.text
      }));

      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          history,
          message: textToSend
        })
      });
      const data = await res.json();

      const botMsg: ChatMessage = {
        role: "model",
        text: data.reply || "I apologize, but I could not formulate an answer. Please retry.",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error("Chat message error:", err);
      setMessages(prev => [
        ...prev,
        {
          role: "model",
          text: "I encountered a communication timeout with our backend. Please verify your GEMINI_API_KEY inside the Secrets config.",
          timestamp: new Date()
        }
      ]);
    } finally {
      setSending(false);
    }
  };

  // Render text containing markdown-like bold/bullets cleanly
  const renderMessageText = (text: string) => {
    return text.split("\n").map((line, idx) => {
      // Handle bullets
      if (line.trim().startsWith("* ") || line.trim().startsWith("- ")) {
        const content = line.trim().slice(2);
        return (
          <li key={idx} className="ml-4 list-disc text-xs leading-relaxed my-1">
            {parseBold(content)}
          </li>
        );
      }
      return (
        <p key={idx} className="text-xs leading-relaxed my-1">
          {parseBold(line)}
        </p>
      );
    });
  };

  // Helper to parse simple bold markdown (**text**)
  const parseBold = (text: string) => {
    const parts = text.split(/\*\*([^*]+)\*\*/g);
    return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-extrabold text-slate-900">{part}</strong> : part);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-10rem)]">
      {/* Suggestions Sidebar Desktop */}
      <div className="hidden lg:block bg-white p-6 border border-slate-200 border-l-4 border-l-blue-600 rounded-none shadow-sm space-y-4">
        <div className="flex items-center gap-1.5 font-bold text-slate-800 text-xs uppercase tracking-wider border-b border-slate-100 pb-2.5">
          <HelpCircle className="w-4 h-4 text-blue-500" />
          Suggested Queries
        </div>
        <p className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">Click any prompt chip to query our database or request policy structures immediately:</p>
        <div className="space-y-2">
          {suggestions.map((s, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(s)}
              disabled={sending}
              className="w-full text-left p-3 hover:bg-slate-50 border border-slate-200 rounded-none text-slate-600 hover:text-slate-900 hover:border-slate-800 text-xs transition-all font-semibold leading-relaxed"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Main Conversational Feed */}
      <div className="lg:col-span-3 bg-white border border-slate-200 rounded-none shadow-sm flex flex-col h-full overflow-hidden">
        {/* Chat Feed Header */}
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between shrink-0 rounded-none">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-none bg-slate-800 border border-slate-700 text-blue-400 flex items-center justify-center">
              <MessageSquareCode className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-xs uppercase tracking-widest block">Organizational Intelligence Chat</span>
              <span className="text-[9px] uppercase tracking-wider text-green-400 font-bold flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-none bg-green-400 animate-pulse"></span>
                Oracle Mode Connected
              </span>
            </div>
          </div>
          <button 
            onClick={() => setMessages([messages[0]])}
            className="p-2 bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-colors rounded-none"
            title="Reset Chat History"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Chat Message Scrollport */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-slate-50/40">
          {messages.map((m, idx) => {
            const isBot = m.role === "model";
            return (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                key={idx}
                className={`flex gap-3 max-w-[85%] ${isBot ? "mr-auto" : "ml-auto flex-row-reverse"}`}
              >
                <div className={`w-8 h-8 rounded-none flex items-center justify-center shrink-0 border shadow-sm ${
                  isBot 
                    ? "bg-slate-900 border-slate-800 text-teal-400" 
                    : "bg-indigo-600 border-indigo-500 text-white"
                }`}>
                  {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                <div className={`p-4 rounded-none shadow-sm border ${
                  isBot 
                    ? "bg-white border-slate-200 text-slate-700" 
                    : "bg-slate-100 border-slate-300 text-slate-800"
                }`}>
                  <div className="space-y-1">
                    {renderMessageText(m.text)}
                  </div>
                  <div className={`text-[9px] mt-2 flex items-center gap-1 justify-end font-mono uppercase tracking-wider ${isBot ? "text-slate-400" : "text-slate-500"}`}>
                    <Clock className="w-2.5 h-2.5" />
                    {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </motion.div>
            );
          })}

          {sending && (
            <div className="flex gap-3 max-w-[80%] mr-auto">
              <div className="w-8 h-8 rounded-none bg-slate-900 text-teal-400 border border-slate-800 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 animate-bounce" />
              </div>
              <div className="p-4 bg-white border border-slate-200 rounded-none flex items-center gap-2 text-xs text-slate-400 shadow-sm">
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-none animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-none animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-none animate-bounce [animation-delay:0.4s]"></span>
                <span className="font-bold uppercase tracking-wider text-[10px] text-slate-400 ml-1">AI is thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Entry Input Bar */}
        <div className="p-4 border-t border-slate-200 shrink-0 bg-white">
          <form
            onSubmit={(e) => { e.preventDefault(); handleSendMessage(input); }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              id="chatbot-message-input"
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything (e.g. 'What is the average salary of Engineering?', 'Draft a lateral promotion feedback')"
              className="flex-1 text-xs px-4 py-3 bg-slate-50 border border-slate-200 rounded-none focus:outline-none focus:border-slate-800 text-slate-800"
            />
            <button
              type="submit"
              id="chatbot-send-button"
              disabled={!input.trim() || sending}
              className="px-5 py-3 bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 transition-colors rounded-none font-bold uppercase tracking-widest text-[10px] flex items-center gap-1.5"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5 text-blue-400" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
