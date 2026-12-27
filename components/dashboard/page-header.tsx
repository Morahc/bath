type Props = {
  title: string;
  // A one-line summary of what the page holds, e.g. "28 products · 4 of 6 featured".
  summary: string;
  action: React.ReactNode;
};

export default function PageHeader({ title, summary, action }: Props) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone pb-5">
      <div className="space-y-1.5">
        <h1 className="font-display text-4xl leading-none text-verde md:text-5xl">{title}</h1>
        <p className="text-sm tabular-nums text-ink-soft">{summary}</p>
      </div>
      {action}
    </div>
  );
}
