export function MessageBubble({ content }: { content: string }) {
  return (
    <div className="motion-safe:animate-rise">
      <div className="mx-auto max-w-6xl px-6 sm:px-10">
        <div className="inline-block rounded-lg border border-line bg-surface px-4 py-3 text-sm text-ink">
          {content}
        </div>
      </div>
    </div>
  )
}
