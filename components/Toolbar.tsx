'use client';

type Action = {
  label: string;
  title: string;
  onClick: () => void;
};

export default function Toolbar({ actions }: { actions: Action[] }) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto scrollbar-thin pb-1">
      {actions.map((a) => (
        <button
          key={a.title}
          type="button"
          title={a.title}
          onClick={a.onClick}
          className="btn-ghost font-mono text-sm px-2.5 py-1.5 shrink-0"
        >
          {a.label}
        </button>
      ))}
    </div>
  );
}
