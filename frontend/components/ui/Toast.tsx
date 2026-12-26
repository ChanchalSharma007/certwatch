"use client";

export function Toast({ message }: { message: string }) {
  return (
    <div className="glass-card fixed bottom-24 right-5 z-50 px-4 py-2 text-sm font-medium text-ok">
      ✓ {message}
    </div>
  );
}
