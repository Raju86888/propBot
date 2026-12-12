import { useState } from 'react';

export default function ChatInput({ onSend }: { onSend: (text: string) => void }) {
  const [text, setText] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    onSend(t);
    setText('');
  }

  return (
    <form onSubmit={submit} className="flex gap-2 p-3 bg-white border-t border-slate-200 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Ask about this property…"
        className="flex-1 min-h-[44px] rounded-full border border-slate-300 px-4 text-base focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
      <button
        type="submit"
        disabled={!text.trim()}
        className="min-h-[44px] px-5 rounded-full bg-indigo-600 text-white text-sm font-medium disabled:opacity-40"
      >
        Send
      </button>
    </form>
  );
}
