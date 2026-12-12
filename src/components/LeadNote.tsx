import { useState } from 'react';

const MAX = 300;

interface Props {
  note?: string;
  onSave: (note: string) => void;
}

export default function LeadNote({ note, onSave }: Props) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(note ?? '');

  if (!editing) {
    return note ? (
      <p className="mt-2 text-sm bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 whitespace-pre-wrap break-words">
        <span className="font-medium">Note:</span> {note}{' '}
        <button
          onClick={() => { setText(note); setEditing(true); }}
          className="text-indigo-600 underline min-h-[44px] -my-3 px-1"
        >
          Edit
        </button>
      </p>
    ) : (
      <button
        onClick={() => { setText(''); setEditing(true); }}
        className="mt-2 text-sm text-indigo-600 min-h-[44px] px-1 hover:underline"
      >
        + Add note
      </button>
    );
  }

  return (
    <div className="mt-2 space-y-2">
      <textarea
        autoFocus
        rows={3}
        maxLength={MAX}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="e.g. Asked to call after 6 pm"
        aria-label="Private note about this buyer"
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-indigo-500"
      />
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-400 mr-auto">{text.length}/{MAX} · only you can see this</span>
        <button
          onClick={() => setEditing(false)}
          className="min-h-[44px] px-4 rounded-lg border border-slate-200 bg-white text-sm font-medium hover:bg-slate-100"
        >
          Cancel
        </button>
        <button
          onClick={() => { onSave(text); setEditing(false); }}
          className="min-h-[44px] px-4 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700"
        >
          Save
        </button>
      </div>
    </div>
  );
}
