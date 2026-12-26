export function AppFooter({ onHelp }: { onHelp: () => void }) {
  return (
    <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6 text-sm text-muted-foreground">
      <span>© {new Date().getFullYear()} BoldFi. Empowering trade. Enabling growth.</span>
      <span className="flex flex-wrap items-center gap-4">
        <button className="rounded-md transition-colors hover:text-foreground" onClick={onHelp}>Help &amp; support ↗</button>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-success" />
          Demo · session-only data
        </span>
      </span>
    </footer>
  );
}
