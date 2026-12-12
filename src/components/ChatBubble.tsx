import type { ChatMessage } from '../types';
import { REFUSAL } from '../lib/faq';

interface Props {
  message: ChatMessage;
  onBookVisit?: () => void;
}

export default function ChatBubble({ message: m, onBookVisit }: Props) {
  const mine = m.role === 'user';
  return (
    <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2 text-[15px] whitespace-pre-wrap break-words ${
          mine ? 'bg-indigo-600 text-white rounded-br-sm' : 'bg-white border border-slate-200 rounded-bl-sm'
        }`}
      >
        {m.content}
        {!mine && m.content === REFUSAL && onBookVisit && (
          <button
            onClick={onBookVisit}
            className="mt-2 block min-h-[44px] px-4 rounded-lg bg-indigo-600 text-white text-sm font-medium"
          >
            Book a visit
          </button>
        )}
      </div>
    </div>
  );
}
