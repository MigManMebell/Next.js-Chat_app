'use client';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import ThemeToggle from '../../components/ThemeToggle';

interface Sender {
  id: number;
  email: string;
  nickname: string;
}

interface ChatMessage {
  id: number;
  content: string;
  sender: Sender;
  timestamp: string | Date;
}

export default function ChatPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMessages = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.replace('/login');
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/messages/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        localStorage.removeItem('token');
        router.replace('/login');
        return;
      }

      if (!res.ok) {
        throw new Error('Failed to fetch messages');
      }

      const data: ChatMessage[] = await res.json();
      setMessages(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const sendMessage = async () => {
    const token = localStorage.getItem('token');
    if (!token || !content.trim()) return;

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/messages/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: content.trim() }),
      });

      if (res.status === 401) {
        localStorage.removeItem('token');
        router.replace('/login');
        return;
      }

      if (!res.ok) {
        throw new Error('Failed to send message');
      }

      setContent('');
      await fetchMessages(); // Refresh messages after sending
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Загрузка...</div>;
  }

  return (
    <div className="min-h-screen gradient-bg p-4">
      <div className="max-w-4xl mx-auto h-screen flex flex-col">
        {/* Header */}
        <div className="glass p-6 mb-4 animate-fadeInUp">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">Общий чат</h1>
              <p className="text-white/80 text-sm mt-1">Общайтесь в реальном времени</p>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <button 
                onClick={() => router.push('/profile')} 
                className="glass-button px-4 py-2 text-white font-medium hover:text-white"
              >
                Профиль
              </button>
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 glass p-4 mb-4 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
          <div className="h-full overflow-y-auto space-y-4 pr-2">
            {error && <p className="text-red-300">{error}</p>}
            {messages.length === 0 && !error ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-white/60 text-lg">Сообщений пока нет. Начните общение!</p>
              </div>
            ) : (
              messages.map((m, idx) => (
                <div 
                  key={m.id || idx} 
                  className="glass-button p-4 animate-slideInFromLeft"
                  style={{ animationDelay: `${idx * 0.05}s` }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-white text-sm">
                      {m.sender.nickname || 'User'}
                    </span>
                    <span className="text-white/60 text-xs">
                      {new Date(m.timestamp).toLocaleTimeString('ru-RU', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <div className="text-white/90 text-sm leading-relaxed">
                    {m.content}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Input Area */}
        <div className="glass p-4 animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
          <div className="flex gap-3">
            <input
              className="flex-1 glass-input px-4 py-3 text-white placeholder:text-white/70"
              placeholder="Введите сообщение..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
            />
            <button 
              onClick={sendMessage} 
              className="btn-primary px-6 py-3 font-semibold hover:scale-105 transition-transform"
              disabled={!content.trim()}
            >
              ✈️ Отправить
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
