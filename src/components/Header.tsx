export default function Header() {
  return (
    <header className="absolute top-0 left-0 w-full z-50 pointer-events-none">
      <div className="absolute top-0 left-0 w-full h-px bg-linear-to-r from-transparent via-zinc-300 to-transparent" />
      <div className="max-w-5xl mx-auto pt-4 px-3 md:px-6 relative h-12 flex items-center justify-between">
        <div className="pointer-events-auto font-mono font-bold text-lg border border-zinc-200 bg-zinc-100/80 backdrop-blur-sm hover:border-zinc-300 transition-colors">
          <div className="px-3 py-1 text-zinc-900">
            DoH Lab <span className="text-zinc-400">.</span>
          </div>
        </div>
      </div>
    </header>
  );
}
