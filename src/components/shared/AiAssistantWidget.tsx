import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Bot, Eye, Send, ShoppingCart, Sparkles, Store, Trash2, X } from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import { gbEase } from '@/constants/motion';
import { api, getApiErrorMessage } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { notify } from '@/utils/toast';

interface AiRecommendedProduct {
  _id: string;
  name: string;
  category: string;
  unit: string;
  price: number;
  discountPrice?: number | null;
  storeName: string;
  stock: number;
  isAvailable: boolean;
  image: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
  products?: AiRecommendedProduct[];
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: "Hi! I'm GreenBasket AI. Ask me for meal ideas, weekly budget shopping lists, alternatives for out-of-stock items, or help choosing product units — and I'll recommend real items from our stores.",
};

const QUICK_PROMPTS = [
  'Suggest a weekly budget grocery list',
  'What do I need for a healthy breakfast?',
  'Explain fresh produce units & weights',
  'Show me discounted essentials',
];

export function AiAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const endRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading, open]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages.slice(-6), userMsg]
      .filter((m) => m.id !== 'welcome' && !m.isError)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await api.post<{
        success: boolean;
        reply: string;
        recommendedProducts?: AiRecommendedProduct[];
      }>('/ai/chat', {
        message: trimmed,
        history: nextHistory,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          products: data.recommendedProducts || [],
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: getApiErrorMessage(error),
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleAddRecommended = (p: AiRecommendedProduct) => {
    if (!p.isAvailable || p.stock <= 0) return;
    if (!user) {
      notify.info('Sign in required', 'Please sign in to add items to your cart.');
      setOpen(false);
      navigate('/login', { state: { from: `${location.pathname}${location.search}` } });
      return;
    }
    const effectivePrice = p.discountPrice && p.discountPrice < p.price ? p.discountPrice : p.price;
    addItem({
      productId: p._id,
      name: p.name,
      storeName: p.storeName,
      unit: p.unit,
      price: effectivePrice,
      image: p.image,
      stock: p.stock,
    });
    notify.success('Added to basket', `${p.name} added to your cart.`);
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close GreenBasket AI Assistant' : 'Open GreenBasket AI Assistant'}
        className="gb-pulse-glow fixed bottom-4 right-4 z-40 flex h-12 w-12 items-center justify-center gap-2 rounded-full bg-gradient-to-br from-deep-green to-forest text-sm font-bold text-fresh-lime shadow-[0_14px_34px_-8px_rgba(10,53,36,0.55)] ring-2 ring-white/85 transition-transform duration-200 hover:scale-105 active:scale-95 sm:bottom-5 sm:right-5 sm:h-13 sm:w-auto sm:px-5 cursor-pointer"
      >
        {open ? <X className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
        <span className="hidden sm:inline">{open ? 'Close AI' : 'Ask AI'}</span>
      </button>

      {/* Expandable Chat Window */}
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.22, ease: gbEase }}
            aria-label="GreenBasket AI Grocery Assistant"
            className="fixed bottom-20 right-3 z-40 flex h-[min(560px,74vh)] w-[calc(100vw-1.5rem)] max-w-[400px] flex-col overflow-hidden rounded-[var(--radius-xl)] border border-border-subtle bg-white shadow-[var(--shadow-overlay)] sm:bottom-22 sm:right-5 sm:w-[calc(100vw-2.5rem)]"
          >
            {/* Header */}
            <header className="flex items-center justify-between bg-deep-green px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-fresh-lime text-deep-green">
                  <Bot className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-[var(--font-display)] text-sm font-bold leading-tight">
                    GreenBasket AI
                  </p>
                  <p className="text-[11px] text-white/70">Smart Grocery Assistant</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMessages([WELCOME_MESSAGE])}
                  title="Clear conversation"
                  aria-label="Clear conversation"
                  className="rounded-lg p-1.5 text-white/75 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close assistant"
                  className="rounded-lg p-1.5 text-white/75 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>

            {/* Messages */}
            <div className="flex-1 space-y-4 overflow-y-auto bg-warm-cream/60 p-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'rounded-br-sm bg-forest text-white'
                        : msg.isError
                          ? 'rounded-bl-sm border border-danger/25 bg-danger-soft text-danger'
                          : 'rounded-bl-sm border border-border-subtle bg-white text-ink shadow-xs'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Verified Catalogue Recommendation Cards */}
                  {msg.products && msg.products.length > 0 && (
                    <div className="mt-2.5 w-full space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-forest">
                        Verified Store Products
                      </p>
                      {msg.products.map((p) => {
                        const effectivePrice =
                          p.discountPrice && p.discountPrice < p.price ? p.discountPrice : p.price;
                        return (
                          <div
                            key={p._id}
                            className="flex gap-3 rounded-[var(--radius-md)] border border-border-subtle bg-white p-2.5 shadow-xs"
                          >
                            <img
                              src={p.image}
                              alt={p.name}
                              className="h-16 w-16 shrink-0 rounded-lg bg-cream-dark object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-[var(--font-display)] text-xs font-bold text-ink">
                                {p.name}
                              </p>
                              <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-muted-ink">
                                <Store className="h-3 w-3 shrink-0" />
                                {p.storeName} · {p.unit}
                              </p>
                              <div className="mt-1.5 flex items-center justify-between gap-2">
                                <span className="font-[var(--font-display)] text-xs font-extrabold text-deep-green">
                                  ${effectivePrice.toFixed(2)}
                                </span>
                                <Badge
                                  variant={p.isAvailable ? 'success' : 'danger'}
                                  className="px-1.5 py-0 text-[10px]"
                                >
                                  {p.isAvailable ? 'In Stock' : 'Out'}
                                </Badge>
                              </div>
                              <div className="mt-2 flex gap-1.5">
                                <Link
                                  to={`/products/${p._id}`}
                                  onClick={() => setOpen(false)}
                                  className="inline-flex items-center gap-1 rounded-md border border-border-strong px-2 py-1 text-[10px] font-semibold text-ink hover:border-forest hover:text-forest"
                                >
                                  <Eye className="h-3 w-3" />
                                  Details
                                </Link>
                                <button
                                  type="button"
                                  disabled={!p.isAvailable}
                                  onClick={() => handleAddRecommended(p)}
                                  className="inline-flex items-center gap-1 rounded-md bg-forest px-2 py-1 text-[10px] font-semibold text-white hover:bg-deep-green disabled:opacity-45 cursor-pointer"
                                >
                                  <ShoppingCart className="h-3 w-3" />
                                  Add
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}

              {/* Typing Indicator */}
              {loading && (
                <div className="flex items-start">
                  <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-border-subtle bg-white px-4 py-3 shadow-xs">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-forest [animation-delay:0ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-forest [animation-delay:150ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-forest [animation-delay:300ms]" />
                  </div>
                </div>
              )}

              {/* Quick Prompts on Fresh Chat */}
              {messages.length === 1 && !loading && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="rounded-full border border-forest-100 bg-white px-3 py-1.5 text-left text-[11px] font-medium text-deep-green transition-colors hover:bg-forest-50 cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-border-subtle bg-white p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about groceries, meals, budgets..."
                disabled={loading}
                aria-label="Ask GreenBasket AI"
                className="h-10 flex-1 rounded-full border border-border-strong bg-warm-cream px-4 text-sm text-ink placeholder:text-muted-ink focus:border-forest focus:bg-white focus:outline-none"
              />
              <Button
                type="submit"
                size="icon"
                className="h-10 w-10 rounded-full"
                disabled={loading || !input.trim()}
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
