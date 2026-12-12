export default function CallbackBar({ onRequest }: { onRequest: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 bg-indigo-50 border-b border-indigo-100 px-4 py-2">
      <p className="text-sm text-indigo-900">Want to talk to the seller?</p>
      <button
        onClick={onRequest}
        className="shrink-0 min-h-[44px] px-4 rounded-lg bg-indigo-600 text-white text-sm font-medium transition-colors hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        Request a call
      </button>
    </div>
  );
}
