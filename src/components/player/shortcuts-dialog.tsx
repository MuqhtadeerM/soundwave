"use client";

import { Modal } from "@/components/ui/modal";
import { useUiStore } from "@/store/ui-store";

const SHORTCUTS: ReadonlyArray<{ keys: string[]; action: string }> = [
  { keys: ["Space"], action: "Play / pause" },
  { keys: ["→"], action: "Seek forward 5 seconds" },
  { keys: ["←"], action: "Seek back 5 seconds" },
  { keys: ["↑"], action: "Volume up" },
  { keys: ["↓"], action: "Volume down" },
  { keys: ["N"], action: "Next track" },
  { keys: ["P"], action: "Previous track" },
  { keys: ["M"], action: "Mute / unmute" },
  { keys: ["?"], action: "Show this help" },
];

export function ShortcutsDialog() {
  const open = useUiStore((s) => s.shortcutsOpen);
  const setOpen = useUiStore((s) => s.setShortcutsOpen);

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title="Keyboard shortcuts"
    >
      <dl className="flex flex-col gap-3">
        {SHORTCUTS.map((s) => (
          <div
            key={s.action}
            className="flex items-center justify-between gap-4"
          >
            <dt className="text-sm text-muted">{s.action}</dt>
            <dd className="flex gap-1">
              {s.keys.map((k) => (
                <kbd
                  key={k}
                  className="min-w-8 rounded-md border border-border bg-surface-2 px-2 py-1 text-center text-xs font-semibold"
                >
                  {k}
                </kbd>
              ))}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-xs text-muted">
        Shortcuts are paused while you type in a text field.
      </p>
    </Modal>
  );
}
