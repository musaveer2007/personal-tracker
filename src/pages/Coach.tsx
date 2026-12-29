import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, User, RefreshCw, Dumbbell, Utensils, Moon, Flame } from 'lucide-react';
import { aiService } from '../lib/ai/aiService';
import type { AIResponse } from '../lib/ai/aiService';
import { useAuthStore } from '../lib/auth';
import { useAppStore } from '../data/store';
import { EntitlementService } from '../lib/entitlements';
import { Link, useParams } from 'react-router-dom';

interface Message {
  id: string;
  role: 'USER' | 'ASSISTANT';
  content: string;
  confidence?: string;
}

const QUICK_PROMPTS = [
  { label: 'Build Chest Workout', icon: Dumbbell, text: 'Build a high-intensity chest & shoulder workout' },
  { label: 'Check Protein Goals', icon: Utensils, text: 'How much protein should I eat today and what meals?' },
  { label: 'Analyze Recovery', icon: Moon, text: 'I feel sore today. How should I adjust my training?' },
  { label: 'Check My Streak', icon: Flame, text: 'What is my current streak and level progress?' }
];

export const Coach = () => {
  const { user } = useAuthStore();
  const { profileId } = useParams<{ profileId: string }>();
  const currentProfileId = useAppStore(state => state.currentProfileId);
  const targetId = user?.id || profileId || currentProfileId || 'musaveer';

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init',
      role: 'ASSISTANT',
      content: 'Greetings, Athlete. I am ARC, your dedicated personal fitness intelligence layer.\n\nAsk me to construct a targeted workout split, evaluate your macronutrient targets, or analyze your recovery.'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [aiUsage, setAiUsage] = useState({ current: 0, limit: 10 });
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAiUsage(EntitlementService.getUsageStat(targetId, 'MAX_AI_REQUESTS_PER_DAY') as any);
  }, [targetId, messages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg = textToSend.trim();
    setInput('');
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'USER', content: userMsg }]);
    setLoading(true);

    try {
      const response: AIResponse = await aiService.askCoach(targetId, userMsg);
      setMessages(prev => [...prev, { 
        id: Date.now().toString() + 'r', 
        role: 'ASSISTANT', 
        content: response.content,
        confidence: response.confidence 
      }]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { 
        id: Date.now().toString() + 'e', 
        role: 'ASSISTANT', 
        content: 'I encountered an error analyzing your data. Please try again.' 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = () => sendMessage(input);

  const isPro = EntitlementService.hasEntitlement(targetId, 'AI_WEEKLY_REVIEW');

  return (
    <div className="pb-24 px-2 pt-2 flex flex-col h-[calc(100vh-5rem)] md:h-[calc(100vh-2rem)] animate-fade-in relative max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-purple-500/10 p-2.5 rounded-xl border border-purple-500/20 shadow-lg shadow-purple-500/10">
            <Sparkles className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-white uppercase flex items-center gap-2">
              ARC COACH
              {isPro && (
                <span className="text-[10px] bg-gradient-to-r from-purple-500 to-indigo-600 text-white px-2 py-0.5 rounded-full uppercase tracking-widest font-black">PRO</span>
              )}
            </h1>
            <p className="text-textMuted font-bold tracking-widest text-[11px] uppercase">Personal Intelligence Layer</p>
          </div>
        </div>
        
        {/* Usage Display */}
        {aiUsage.limit !== undefined && (
          <div className="text-right">
            <div className="text-[10px] font-bold text-textMuted uppercase tracking-widest mb-1">DAILY QUOTA</div>
            <div className="flex items-center gap-2">
              <div className="w-20 h-1.5 bg-surfaceHighlight rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all ${aiUsage.current >= aiUsage.limit ? 'bg-red-500' : 'bg-purple-500'}`}
                  style={{ width: `${Math.min(100, (aiUsage.current / aiUsage.limit) * 100)}%` }}
                />
              </div>
              <span className={`text-xs font-black ${aiUsage.current >= aiUsage.limit ? 'text-red-500' : 'text-white'}`}>
                {aiUsage.current} / {aiUsage.limit}
              </span>
            </div>
            {aiUsage.current >= aiUsage.limit && !isPro && (
              <Link to={`/profile/${targetId}/pricing`} className="text-[10px] text-purple-400 hover:text-purple-300 uppercase tracking-widest font-bold mt-1 block">
                Upgrade for Unlimited
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Chat Container */}
      <div className="flex-1 bg-surface border border-border rounded-2xl overflow-hidden flex flex-col relative mb-3 shadow-xl">
        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-5 custom-scrollbar">
          {messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.role === 'USER' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex gap-3 max-w-[90%] md:max-w-[80%] ${msg.role === 'USER' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className="flex-shrink-0 mt-1">
                  {msg.role === 'USER' ? (
                    <div className="w-8 h-8 bg-surfaceHighlight rounded-full flex items-center justify-center border border-border">
                      <User className="w-4 h-4 text-white" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 bg-purple-500/20 border border-purple-500/30 rounded-full flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-purple-400" />
                    </div>
                  )}
                </div>
                <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'USER' 
                    ? 'bg-primary text-black font-semibold rounded-tr-none shadow-md' 
                    : 'bg-surfaceHighlight border border-border/60 text-white rounded-tl-none font-medium'
                }`}>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            </div>
          ))}
          {loading && (
             <div className="flex justify-start">
               <div className="flex gap-3 max-w-[85%]">
                 <div className="w-8 h-8 bg-purple-500/20 border border-purple-500/30 rounded-full flex items-center justify-center">
                   <RefreshCw className="w-4 h-4 text-purple-400 animate-spin" />
                 </div>
                 <div className="p-4 rounded-2xl bg-surfaceHighlight border border-border rounded-tl-none flex items-center gap-2">
                   <span className="text-xs text-textMuted font-bold uppercase tracking-wider">Analyzing fitness data</span>
                   <div className="flex gap-1 items-center">
                     <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce"></span>
                     <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                     <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                   </div>
                 </div>
               </div>
             </div>
          )}
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-4 py-2 bg-surface/50 border-t border-border/40 overflow-x-auto no-scrollbar flex gap-2">
          {QUICK_PROMPTS.map((prompt, i) => {
            const Icon = prompt.icon;
            return (
              <button
                key={i}
                onClick={() => sendMessage(prompt.text)}
                disabled={loading}
                className="whitespace-nowrap px-3 py-1.5 bg-surfaceHighlight hover:bg-border/80 border border-border/80 rounded-lg text-xs font-bold text-textMuted hover:text-white transition-colors flex items-center gap-1.5"
              >
                <Icon className="w-3.5 h-3.5 text-primary" />
                <span>{prompt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Input */}
        <div className="p-3 md:p-4 bg-background border-t border-border">
          <div className="relative flex items-center">
            <input 
              type="text" 
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Ask ARC about your workouts, nutrition, recovery, or split..."
              disabled={loading}
              className="w-full bg-surface border border-border rounded-xl py-3.5 pl-4 pr-12 text-sm text-white placeholder-textMuted focus:outline-none focus:border-primary transition-colors"
            />
            <button 
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="absolute right-2 bg-primary text-black hover:bg-primary/90 rounded-lg p-2 transition-all disabled:opacity-40"
              title="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
