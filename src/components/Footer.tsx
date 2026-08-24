import { MessageCircle } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-zinc-200 pt-8 flex flex-col md:flex-row justify-between items-start md:items-center text-sm text-zinc-500 font-mono transition-colors duration-300">
      <div className="flex items-center gap-2 mb-4 md:mb-0">
        <span>
          © 2025 - 2026 DoH Query Tool. <br className="block md:hidden" />
          All Rights Reserved.
        </span>
      </div>
      <div className="inline-flex items-center gap-2 text-zinc-600 hover:text-zinc-900 transition cursor-pointer">
        <MessageCircle className="w-3.5 h-3.5" />
        <span>反馈 / Feedback</span>
      </div>
    </footer>
  );
}
