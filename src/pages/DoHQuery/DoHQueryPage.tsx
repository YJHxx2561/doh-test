import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import DnsQuerySection from './sections/DnsQuerySection';
import SpeedTestSection from './sections/SpeedTestSection';

type TabType = 'query' | 'speed';

export default function DoHQueryPage() {
  const [activeTab, setActiveTab] = useState<TabType>('query');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => {
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-700 font-sans relative overflow-x-hidden">
      {/* 网格背景 */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
      {/* 噪点纹理 */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.02] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E\")",
        }}
      />

      <Header />

      {/* 主内容区 */}
      <div className="relative flex-1 flex flex-col max-w-5xl mx-auto w-full px-3 md:px-6 pt-20 md:pt-32 pb-8 md:pb-10">
        {/* 标题区 */}
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-4 md:mb-6"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 border bg-zinc-100/80 backdrop-blur-sm border-zinc-200 text-xs font-mono text-zinc-500 mb-3 md:mb-4">
            <span className="w-2 h-2 rounded-full animate-pulse bg-green-600" />
            DOH QUERY
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-zinc-900 tracking-tight mb-4 font-mono">
            DoH 查询工具
            <span className="text-zinc-300">.</span>
          </h1>
          <p className="text-base text-zinc-500 max-w-2xl leading-relaxed">
            使用 DNS-over-HTTPS (DoH) 执行 DNS 查询并展示完整响应详情与解析时间。
            <br className="hidden md:block" />
            支持自定义查询类型与服务器。
          </p>
        </motion.header>

        {/* Tab 切换 */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="flex items-start gap-2 mb-4 md:mb-6"
        >
          <div className="flex flex-wrap gap-2 flex-1">
            <button
              onClick={() => setActiveTab('query')}
              className={`px-3 py-1.5 md:px-4 md:py-2 text-sm font-medium transition-all ${
                activeTab === 'query'
                  ? 'bg-zinc-900 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              DNS 查询
            </button>
            <button
              onClick={() => setActiveTab('speed')}
              className={`px-3 py-1.5 md:px-4 md:py-2 text-sm font-medium transition-all ${
                activeTab === 'speed'
                  ? 'bg-zinc-900 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              测速检查
            </button>
          </div>
          <button
            onClick={handleRefresh}
            className="px-2 py-2 md:py-2 text-sm font-medium bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 transition-all flex items-center gap-2 shrink-0"
            title="刷新"
          >
            <RefreshCw className="w-4 h-4 text-zinc-600" />
          </button>
        </motion.div>

        {/* Tab 内容 */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeTab}-${refreshKey}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {activeTab === 'query' ? (
              <DnsQuerySection key={`query-${refreshKey}`} />
            ) : (
              <SpeedTestSection key={`speed-${refreshKey}`} />
            )}
          </motion.div>
        </AnimatePresence>

        {/* 底部 */}
        <div className="mt-auto">
          <Footer />
        </div>
      </div>
    </div>
  );
}
