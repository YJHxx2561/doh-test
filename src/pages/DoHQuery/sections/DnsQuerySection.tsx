import { useState, useCallback, useMemo } from 'react';
import { RefreshCw, Plus, AlertCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { MOCK_DOH_SERVERS, type IDoHServer } from '@/data/dohservers';
import {
  DNS_RECORD_TYPES,
  fetchDoHQuery,
  getTypeLabel,
  getStatusLabel,
  getStatusClass,
  type IQueryResult,
} from '@/lib/doh';

export default function DnsQuerySection() {
  const [selectedServers, setSelectedServers] = useState<string[]>(['1']);
  const [recordType, setRecordType] = useState('A');
  const [domain, setDomain] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<Map<string, IQueryResult>>(new Map());
  const [hasQueried, setHasQueried] = useState(false);
  const [showCustom, setShowCustom] = useState(false);
  const [customUrl, setCustomUrl] = useState('');
  const [customServers, setCustomServers] = useState<IDoHServer[]>([]);

  const allServers = useMemo(
    () => [...customServers, ...MOCK_DOH_SERVERS],
    [customServers],
  );

  const totalServers = allServers.length;

  const toggleServer = useCallback((id: string) => {
    setSelectedServers((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
  }, []);

  const selectAll = useCallback(() => {
    setSelectedServers(allServers.map((s) => s.id));
  }, [allServers]);

  const addCustomServer = useCallback(() => {
    if (!customUrl.trim()) return;
    const trimmed = customUrl.trim();
    if (!/^https:\/\//i.test(trimmed)) return;
    const id = `custom-${Date.now()}`;
    const newServer: IDoHServer = {
      id,
      name: '自定义',
      region: '国际',
      regionLabel: '自定义',
      url: trimmed,
      description: '自定义 DoH 服务器',
      icon: '★',
    };
    setCustomServers((prev) => [...prev, newServer]);
    setSelectedServers((prev) => [...prev, id]);
    setCustomUrl('');
    setShowCustom(false);
  }, [customUrl]);

  const removeCustomServer = useCallback((id: string) => {
    setCustomServers((prev) => prev.filter((s) => s.id !== id));
    setSelectedServers((prev) => prev.filter((s) => s !== id));
  }, []);

  const handleQuery = useCallback(async () => {
    if (!domain.trim() || selectedServers.length === 0) return;
    const typeNum = DNS_RECORD_TYPES.find((t) => t.label === recordType)?.value ?? 1;

    setIsLoading(true);
    setHasQueried(true);
    const newResults = new Map<string, IQueryResult>();

    const selected = allServers.filter((s) => selectedServers.includes(s.id));

    await Promise.all(
      selected.map(async (server) => {
        const result = await fetchDoHQuery(server.url, domain.trim(), typeNum);
        result.serverId = server.id;
        newResults.set(server.id, result);
        setResults(new Map(newResults));
      }),
    );

    setIsLoading(false);
  }, [domain, recordType, selectedServers, allServers]);

  const handleRefresh = useCallback(() => {
    setResults(new Map());
    setHasQueried(false);
    if (domain.trim() && selectedServers.length > 0) {
      void handleQuery();
    }
  }, [domain, selectedServers.length, handleQuery]);

  const successCount = useMemo(() => {
    let count = 0;
    results.forEach((r) => {
      if (r.status === 0) count++;
    });
    return count;
  }, [results]);

  const getServer = useCallback(
    (id: string) => allServers.find((s) => s.id === id),
    [allServers],
  );

  const isCustomServer = useCallback(
    (id: string) => customServers.some((s) => s.id === id),
    [customServers],
  );

  return (
    <div className="space-y-4 md:space-y-6">
      {/* 服务器选择区 */}
      <div className="bg-zinc-100/50 border border-zinc-200 p-4 md:p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs text-zinc-500 font-medium">
            DoH 服务器 ({selectedServers.length}/{totalServers})
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCustom((v) => !v)}
              className="px-2.5 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 transition-colors"
            >
              {showCustom ? '取消' : '自定义'}
            </button>
            <button
              onClick={selectAll}
              className="px-2.5 py-1 text-xs font-medium text-zinc-500 hover:text-zinc-900 transition-colors"
            >
              全选
            </button>
          </div>
        </div>

        <AnimatePresence>
          {showCustom && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mb-4"
            >
              <div className="flex gap-2">
                <input
                  type="url"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  placeholder="https://example.com/dns-query"
                  className="flex-1 px-3 py-2 text-sm border border-zinc-300 bg-white focus:outline-none focus:border-zinc-400 transition-colors font-mono"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') addCustomServer();
                  }}
                />
                <button
                  onClick={addCustomServer}
                  className="px-4 py-2 text-sm font-medium bg-zinc-900 text-white hover:bg-zinc-800 transition-colors flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  添加
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-wrap gap-2">
          {allServers.map((server) => {
            const selected = selectedServers.includes(server.id);
            const custom = isCustomServer(server.id);
            return (
              <div key={server.id} className="relative group">
                <button
                  onClick={() => toggleServer(server.id)}
                  className={`px-3 py-1.5 text-xs font-medium transition-all border ${
                    selected
                      ? 'bg-zinc-900 text-white border-zinc-900'
                      : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  {server.name}
                </button>
                {custom && selected && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeCustomServer(server.id);
                    }}
                    className="!absolute -top-1.5 -right-1.5 z-20 h-5 w-5 rounded-full bg-zinc-700 text-white flex items-center justify-center hover:bg-red-500 transition-colors"
                    aria-label="删除自定义服务器"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 记录类型选择 */}
      <div className="space-y-2">
        <span className="text-xs text-zinc-500 font-medium">记录类型</span>
        <div className="flex flex-wrap gap-2">
          {DNS_RECORD_TYPES.map((type) => (
            <button
              key={type.label}
              onClick={() => setRecordType(type.label)}
              className={`px-3 py-1 text-xs font-medium transition-all ${
                recordType === type.label
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-200 text-zinc-600 hover:bg-zinc-300'
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* 域名输入与查询按钮 */}
      <div className="flex gap-2">
        <input
          type="text"
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          placeholder="输入域名，如 example.com"
          className="flex-1 px-4 py-3 text-base border border-zinc-300 bg-white focus:outline-none focus:border-zinc-400 transition-colors"
          onKeyDown={(e) => {
            if (e.key === 'Enter') void handleQuery();
          }}
        />
        <button
          onClick={() => void handleQuery()}
          disabled={isLoading || !domain.trim() || selectedServers.length === 0}
          className="px-6 py-3 text-sm font-medium bg-zinc-900 text-white hover:bg-zinc-800 disabled:bg-zinc-400 disabled:cursor-not-allowed transition-colors flex items-center gap-2 shrink-0"
        >
          {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
          查询
        </button>
        <button
          onClick={handleRefresh}
          className="px-3 py-3 bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 transition-colors"
          title="刷新"
        >
          <RefreshCw className="w-4 h-4 text-zinc-600" />
        </button>
      </div>

      {/* 结果展示区 */}
      <AnimatePresence>
        {hasQueried && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2 text-sm font-medium text-zinc-700">
              查询结果：<span className="text-green-600">{successCount}</span> 成功
              {isLoading && (
                <span className="text-zinc-400">
                  ({results.size}/{selectedServers.length})
                </span>
              )}
            </div>

            <div className="space-y-3">
              {selectedServers.map((serverId) => {
                const server = getServer(serverId);
                const result = results.get(serverId);
                if (!server) return null;

                return (
                  <motion.div
                    key={serverId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="border border-zinc-200 bg-white overflow-hidden"
                  >
                    {/* 卡片头部 */}
                    <div className="flex items-center justify-between px-4 py-3 bg-zinc-50 border-b border-zinc-100">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-medium text-sm text-zinc-900 truncate">
                            {server.name}
                          </span>
                          <span className="px-1.5 py-0.5 text-[10px] font-medium bg-zinc-200 text-zinc-600 shrink-0">
                            {server.regionLabel}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 shrink-0">
                        {result ? (
                          <>
                            <span className={`text-xs font-medium ${getStatusClass(result.status)}`}>
                              {result.statusLabel}
                            </span>
                            <span className="text-xs text-zinc-500 tabular-nums">
                              {result.responseTime}ms
                            </span>
                          </>
                        ) : (
                          <div className="flex items-center gap-2">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-zinc-400" />
                            <span className="text-xs text-zinc-400">查询中...</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 卡片内容 */}
                    <div className="px-4 py-3">
                      {result?.error ? (
                        <div className="text-sm text-red-600 flex items-center gap-2">
                          <AlertCircle className="w-4 h-4" />
                          {result.error}
                        </div>
                      ) : result && result.answers.length > 0 ? (
                        <div className="space-y-2">
                          {result.answers.map((ans, idx) => (
                            <div key={idx} className="flex items-start gap-3 text-sm">
                              <span className="px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-blue-100 text-blue-700 shrink-0">
                                {getTypeLabel(ans.type)}
                              </span>
                              <span className="text-xs text-zinc-400 tabular-nums shrink-0 w-16">
                                TTL {ans.TTL}
                              </span>
                              <span className="text-zinc-800 font-mono text-xs break-all flex-1">
                                {ans.data}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : result ? (
                        <div className="text-sm text-zinc-400">无解析记录</div>
                      ) : (
                        <div className="h-6" />
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 信息提示区 */}
      <div className="bg-blue-50 border border-blue-200 p-4 space-y-2 text-sm text-blue-900">
        <div className="flex items-start gap-2">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-blue-600" />
          <span>
            <span className="font-semibold">并发查询：</span>
            同时向多个 DoH 服务器发起查询，对比不同服务器的解析结果和响应速度。
          </span>
        </div>
        <div className="flex items-start gap-2 pl-6">
          <span>
            <span className="font-semibold">服务器选择：</span>
            点击服务器名称切换选中状态，支持同时查询多个服务器。
          </span>
        </div>
        <div className="flex items-start gap-2 pl-6">
          <span>
            <span className="font-semibold">安全说明：</span>
            所有查询在浏览器端完成，本站不会存储任何查询记录。
          </span>
        </div>
      </div>
    </div>
  );
}
