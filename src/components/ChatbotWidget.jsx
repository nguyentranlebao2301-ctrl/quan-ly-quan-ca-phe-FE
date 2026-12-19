import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';
import { apiRequest } from '../services/api';

const QUICK_PROMPTS = [
  'Gợi ý món cà phê ngon',
  'Quán có trà trái cây gì?',
  'Có mã giảm giá nào không?',
  'Giá menu khoảng bao nhiêu?',
];

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: 'Chào bạn! Mình là trợ lý ảo Aura Cafe 🍓 Hôm nay bạn muốn thử smoothie trái cây, trà thanh mát hay cà phê đậm đà?',
    },
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const sendMessage = async (textToSend) => {
    const msg = (textToSend ?? input).trim();
    if (!msg || loading) return;

    setInput('');
    setMessages((prev) => [...prev, { role: 'user', text: msg }]);
    setLoading(true);

    try {
      const data = await apiRequest('/chatbot', {
        method: 'POST',
        body: { message: msg },
      });
      setMessages((prev) => [...prev, { role: 'bot', text: data.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'bot', text: 'Aura AI đang bận pha chế một chút, bạn thử lại sau nhé!' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-3 w-[340px] sm:w-[370px] rounded-3xl bg-white shadow-[0_20px_50px_rgba(35,27,46,0.22)] border border-[#ECE4F6] overflow-hidden flex flex-col max-h-[520px]">
          <div className="bg-gradient-to-r from-[#C2B0DC] to-[#F2AFC0] text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-white/25 backdrop-blur-sm flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="font-display font-extrabold text-base leading-tight blendy-ui-text">
                  Aura AI Barista
                </div>
                <div className="text-[11px] text-white/90 font-medium">
                  Tư vấn hương vị &amp; ưu đãi 24/7
                </div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-white/90 hover:text-white"
              aria-label="Đóng chat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#FAF8FC] min-h-[260px]">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-line leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#231B2E] text-white rounded-br-sm'
                      : 'bg-white border border-[#ECE4F6] text-[#231B2E] rounded-bl-sm shadow-sm'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="text-xs text-[#7D6B94] italic px-2">Aura AI đang trả lời...</div>
            )}
            <div ref={endRef} />
          </div>

          <div className="px-3 py-2 bg-white border-t border-[#F1EAF8] flex gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="shrink-0 text-[11px] px-3 py-1 rounded-full bg-[#F5F0FA] border border-[#E4D8F2] text-[#231B2E] hover:bg-[#C2B0DC]/40 transition font-medium"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-2.5 bg-white border-t border-[#ECE4F6] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi về thực đơn, giá, mã giảm giá..."
              className="flex-1 rounded-full border border-[#E4D8F2] px-3.5 py-2 text-sm focus:outline-none focus:border-[#9B7AC4]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="w-9 h-9 rounded-full bg-[#231B2E] text-white flex items-center justify-center hover:bg-[#8E6BBF] disabled:opacity-50 transition"
              aria-label="Gửi tin nhắn"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        className="w-14 h-14 rounded-full bg-[#231B2E] text-white border-2 border-white/80 shadow-[0_10px_30px_rgba(35,27,46,0.3)] flex items-center justify-center hover:scale-105 hover:bg-[#8E6BBF] transition"
        title="Trợ lý AI Aura Cafe"
      >
        {open ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </button>
    </div>
  );
}
