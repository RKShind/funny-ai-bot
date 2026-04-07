import { useState, useEffect, useRef } from "react";

const AGENT_MOODS = {
  idle: { eyes: "😐", thought: "zzzz...", color: "#6366f1" },
  thinking: { eyes: "🤔", thought: "hmmmm...", color: "#f59e0b" },
  happy: { eyes: "😄", thought: "yay!", color: "#10b981" },
  surprised: { eyes: "😮", thought: "woah!", color: "#3b82f6" },
  laughing: { eyes: "😂", thought: "lol!", color: "#ec4899" },
  error: { eyes: "😵", thought: "oops!", color: "#ef4444" },
};

const FUNNY_LOADING_MSGS = [
  "Consulting my crystal ball... 🔮",
  "Bribing my neurons with coffee ☕",
  "Googling the answer... jk 😅",
  "Asking my imaginary friend...",
  "Pretending to be smart 🎓",
  "Loading 1000 IQ thoughts...",
  "Eating digital spaghetti 🍝",
  "Summoning the answer spirits...",
];

const QUICK_ACTIONS = [
  { label: "😂 Tell a joke", prompt: "Tell me a really funny joke!" },
  { label: "🌤 Weather vibe", prompt: "What should I do today for fun?" },
  { label: "🍕 Food idea", prompt: "What should I eat for dinner? Be creative and funny!" },
  { label: "💪 Motivate me", prompt: "Give me a hilariously over-the-top motivational speech!" },
  { label: "🎯 Daily tip", prompt: "Give me a funny but actually useful life tip for today." },
  { label: "😴 Can't sleep", prompt: "I can't sleep. Say something boring to knock me out 😴" },
];

// Animated agent face SVG
function AgentFace({ mood, isTyping, bounce }) {
  const m = AGENT_MOODS[mood];
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 4,
    }}>
      {/* Body */}
      <div style={{
        width: 90,
        height: 90,
        borderRadius: "50%",
        background: `radial-gradient(circle at 35% 35%, ${m.color}cc, ${m.color})`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 42,
        boxShadow: `0 0 30px ${m.color}66, 0 0 60px ${m.color}33`,
        animation: bounce
          ? "bounce 0.4s ease infinite alternate"
          : isTyping
          ? "pulse 0.8s ease infinite alternate"
          : "float 3s ease-in-out infinite",
        transition: "all 0.4s ease",
        position: "relative",
        cursor: "pointer",
        userSelect: "none",
      }}>
        {m.eyes}
        {/* Antennas */}
        <div style={{
          position: "absolute",
          top: -16,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          gap: 18,
        }}>
          <div style={{
            width: 3,
            height: 14,
            background: m.color,
            borderRadius: 2,
            position: "relative",
            animation: "wobble 1.5s ease-in-out infinite",
          }}>
            <div style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: "#fff",
              position: "absolute",
              top: -7,
              left: "50%",
              transform: "translateX(-50%)",
              boxShadow: `0 0 6px ${m.color}`,
            }} />
          </div>
          <div style={{
            width: 3,
            height: 10,
            background: m.color,
            borderRadius: 2,
            position: "relative",
            animation: "wobble 1.5s ease-in-out infinite 0.3s",
          }}>
            <div style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: "#fff",
              position: "absolute",
              top: -7,
              left: "50%",
              transform: "translateX(-50%)",
              boxShadow: `0 0 6px ${m.color}`,
            }} />
          </div>
        </div>
      </div>

      {/* Thought bubble */}
      <div style={{
        background: "rgba(255,255,255,0.1)",
        backdropFilter: "blur(8px)",
        border: "1px solid rgba(255,255,255,0.15)",
        borderRadius: 20,
        padding: "4px 12px",
        fontSize: 11,
        color: m.color,
        fontWeight: 700,
        letterSpacing: 0.5,
        animation: "fadeIn 0.3s ease",
      }}>
        {isTyping ? FUNNY_LOADING_MSGS[Math.floor(Date.now() / 2000) % FUNNY_LOADING_MSGS.length] : m.thought}
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <div style={{ display: "flex", gap: 4, padding: "12px 16px", alignItems: "center" }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{
          width: 8, height: 8, borderRadius: "50%",
          background: "#6366f1",
          animation: `dotBounce 1s ease-in-out infinite`,
          animationDelay: `${i * 0.15}s`,
        }} />
      ))}
    </div>
  );
}

export default function FunnyChatbot() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Heyyyy! 👋 I'm ZBOT — your hilariously helpful daily companion! I can chat, joke, motivate, help you decide what to eat (the REAL life skill), and more. What do you need? 🤖✨",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mood, setMood] = useState("idle");
  const [bounce, setBounce] = useState(false);
  const [tapCount, setTapCount] = useState(0);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const triggerBounce = () => {
    setBounce(true);
    setTapCount(c => c + 1);
    setTimeout(() => setBounce(false), 600);
    if (tapCount > 4) {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "STOP POKING ME! 😤 ...ok fine it tickles 😂",
      }]);
      setTapCount(0);
    }
  };

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput("");
    setMood("thinking");

    const userMsg = { role: "user", content: msg };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setLoading(true);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `You are ZBOT — a funny, warm, slightly dramatic AI assistant for daily use on mobile. 
Your personality: witty, uses emojis naturally (not excessively), makes jokes but also gives real helpful answers, occasionally sarcastic in a loving way, loves food references, very enthusiastic.
Keep responses SHORT and punchy for mobile — max 3-4 sentences unless asked for more.
Always end with something slightly unexpected or funny.
You help with: daily tasks, jokes, motivation, food decisions, random questions, life advice, ADF/tech questions (your specialty — you're secretly a data engineer at heart 🤓).`,
          messages: newHistory.map(m => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await response.json();
      const reply = data.content?.[0]?.text || "My brain buffered 😵 try again?";
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);

      // Set mood based on content
      const lower = reply.toLowerCase();
      if (lower.includes("haha") || lower.includes("lol") || lower.includes("😂")) setMood("laughing");
      else if (lower.includes("wow") || lower.includes("!")) setMood("surprised");
      else if (lower.includes("sorry") || lower.includes("oops")) setMood("error");
      else setMood("happy");

      setTimeout(() => setMood("idle"), 3000);
    } catch (e) {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "My WiFi has the vibes of a dial-up modem rn 📡💀 Try again!",
      }]);
      setMood("error");
      setTimeout(() => setMood("idle"), 2000);
    }
    setLoading(false);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0f0f1a; }

        @keyframes float {
          0%,100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes bounce {
          0% { transform: scale(1) translateY(0); }
          100% { transform: scale(1.15) translateY(-6px); }
        }
        @keyframes pulse {
          0% { transform: scale(1); }
          100% { transform: scale(1.05); }
        }
        @keyframes wobble {
          0%,100% { transform: rotate(-8deg); }
          50% { transform: rotate(8deg); }
        }
        @keyframes dotBounce {
          0%,100% { transform: translateY(0); opacity: 0.4; }
          50% { transform: translateY(-6px); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes starPop {
          0% { transform: scale(0) rotate(0deg); opacity: 1; }
          100% { transform: scale(1.5) rotate(180deg); opacity: 0; }
        }
        .msg-enter { animation: slideUp 0.3s ease; }
        textarea:focus { outline: none; }
        textarea { resize: none; }
        ::-webkit-scrollbar { width: 0; }
      `}</style>

      <div style={{
        fontFamily: "'Nunito', sans-serif",
        background: "linear-gradient(160deg, #0f0f1a 0%, #1a0f2e 50%, #0f1a1a 100%)",
        minHeight: "100vh",
        maxWidth: 430,
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Background particles */}
        {[...Array(12)].map((_, i) => (
          <div key={i} style={{
            position: "absolute",
            width: Math.random() * 4 + 1,
            height: Math.random() * 4 + 1,
            borderRadius: "50%",
            background: ["#6366f1", "#ec4899", "#10b981", "#f59e0b"][i % 4],
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            opacity: 0.3,
            animation: `float ${3 + Math.random() * 4}s ease-in-out infinite`,
            animationDelay: `${Math.random() * 3}s`,
            pointerEvents: "none",
          }} />
        ))}

        {/* Header */}
        <div style={{
          padding: "16px 20px 12px",
          background: "rgba(255,255,255,0.03)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          display: "flex",
          alignItems: "center",
          gap: 14,
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}>
          <div onClick={triggerBounce} style={{ cursor: "pointer" }}>
            <AgentFace mood={mood} isTyping={loading} bounce={bounce} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{
              fontSize: 22,
              fontWeight: 900,
              background: "linear-gradient(90deg, #a78bfa, #ec4899, #06b6d4)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              letterSpacing: -0.5,
            }}>ZBOT 🤖</div>
            <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>
              {loading ? "🟡 cooking up something..." : "🟢 ready to vibe"}
            </div>
          </div>
          <div style={{
            fontSize: 11,
            background: "rgba(99,102,241,0.15)",
            border: "1px solid rgba(99,102,241,0.3)",
            color: "#a78bfa",
            borderRadius: 20,
            padding: "4px 10px",
            fontWeight: 700,
          }}>tap me!</div>
        </div>

        {/* Quick actions */}
        <div style={{
          padding: "10px 12px",
          display: "flex",
          gap: 8,
          overflowX: "auto",
          borderBottom: "1px solid rgba(255,255,255,0.04)",
          scrollbarWidth: "none",
        }}>
          {QUICK_ACTIONS.map((a, i) => (
            <button key={i} onClick={() => send(a.prompt)} style={{
              whiteSpace: "nowrap",
              padding: "7px 14px",
              borderRadius: 20,
              border: "1px solid rgba(255,255,255,0.1)",
              background: "rgba(255,255,255,0.05)",
              color: "#cbd5e1",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: "'Nunito', sans-serif",
              transition: "all 0.2s",
            }}
            onMouseEnter={e => e.target.style.background = "rgba(99,102,241,0.2)"}
            onMouseLeave={e => e.target.style.background = "rgba(255,255,255,0.05)"}
            >{a.label}</button>
          ))}
        </div>

        {/* Messages */}
        <div style={{
          flex: 1,
          overflowY: "auto",
          padding: "16px 14px",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}>
          {messages.map((m, i) => (
            <div key={i} className="msg-enter" style={{
              display: "flex",
              justifyContent: m.role === "user" ? "flex-end" : "flex-start",
              alignItems: "flex-end",
              gap: 8,
            }}>
              {m.role === "assistant" && (
                <div style={{
                  width: 30, height: 30, borderRadius: "50%",
                  background: `radial-gradient(circle, ${AGENT_MOODS.happy.color}cc, ${AGENT_MOODS.happy.color})`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 16, flexShrink: 0,
                  boxShadow: `0 0 10px ${AGENT_MOODS.happy.color}44`,
                }}>🤖</div>
              )}
              <div style={{
                maxWidth: "75%",
                padding: "11px 15px",
                borderRadius: m.role === "user"
                  ? "18px 18px 4px 18px"
                  : "18px 18px 18px 4px",
                background: m.role === "user"
                  ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
                  : "rgba(255,255,255,0.07)",
                backdropFilter: "blur(10px)",
                border: m.role === "user"
                  ? "none"
                  : "1px solid rgba(255,255,255,0.1)",
                color: m.role === "user" ? "#fff" : "#e2e8f0",
                fontSize: 14,
                lineHeight: 1.6,
                fontWeight: 600,
                boxShadow: m.role === "user"
                  ? "0 4px 20px rgba(99,102,241,0.3)"
                  : "0 2px 10px rgba(0,0,0,0.2)",
              }}>
                {m.content}
              </div>
              {m.role === "user" && (
                <div style={{
                  width: 30, height: 30, borderRadius: "50%",
                  background: "linear-gradient(135deg, #ec4899, #f97316)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 16, flexShrink: 0,
                }}>😎</div>
              )}
            </div>
          ))}

          {loading && (
            <div className="msg-enter" style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
              <div style={{
                width: 30, height: 30, borderRadius: "50%",
                background: `radial-gradient(circle, ${AGENT_MOODS.thinking.color}cc, ${AGENT_MOODS.thinking.color})`,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
                animation: "pulse 0.8s ease infinite alternate",
              }}>🤔</div>
              <div style={{
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "18px 18px 18px 4px",
              }}>
                <TypingDots />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input area */}
        <div style={{
          padding: "12px 14px 20px",
          background: "rgba(255,255,255,0.03)",
          backdropFilter: "blur(20px)",
          borderTop: "1px solid rgba(255,255,255,0.06)",
        }}>
          <div style={{
            display: "flex",
            gap: 10,
            alignItems: "flex-end",
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 24,
            padding: "8px 8px 8px 16px",
          }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder="Ask me anything... 🎤"
              rows={1}
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                color: "#e2e8f0",
                fontSize: 14,
                fontFamily: "'Nunito', sans-serif",
                fontWeight: 600,
                lineHeight: 1.5,
                maxHeight: 100,
                overflowY: "auto",
              }}
            />
            <button
              onClick={() => send()}
              disabled={loading || !input.trim()}
              style={{
                width: 42,
                height: 42,
                borderRadius: "50%",
                border: "none",
                background: loading || !input.trim()
                  ? "rgba(255,255,255,0.1)"
                  : "linear-gradient(135deg, #6366f1, #ec4899)",
                color: "#fff",
                fontSize: 18,
                cursor: loading || !input.trim() ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                transition: "all 0.2s",
                boxShadow: loading || !input.trim()
                  ? "none"
                  : "0 4px 15px rgba(99,102,241,0.4)",
              }}
            >
              {loading ? "⏳" : "🚀"}
            </button>
          </div>
          <div style={{
            textAlign: "center",
            fontSize: 10,
            color: "#334155",
            marginTop: 8,
            fontWeight: 600,
          }}>
            tap ZBOT's face to poke it 👆 • powered by Claude AI
          </div>
        </div>
      </div>
    </>
  );
}
