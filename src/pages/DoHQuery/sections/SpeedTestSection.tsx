import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Loader2, Ban, ArrowDownAZ, Square } from 'lucide-react';
import { motion } from 'framer-motion';
import { MOCK_DOH_SERVERS, type IDoHServer } from '@/data/dohservers';
import {
  testDoHSpeed,
  getSpeedTier,
  speedTierClass,
  speedTierBg,
  type SpeedTier,
  type ISpeedTestResult,
  type ISpeedTestRecord,
} from '@/lib/doh';

const STORAGE_KEY = '__doh_query_speed_history';
const MAX_HISTORY = 8;

interface IServerState {
  status: 'idle' | 'testing' | 'success' | 'failed';
  latency: number | null;
  history: ISpeedTestRecord[];
}

export default function SpeedTestSection() {
  const [serverStates, setServerStates] = useState<Map<string, IServerState>>(
    () => new Map(),
  );
  const [isRunning, setIsRunning] = useState(false);
  const [sortBySpeed, setSortBySpeed] = useState(false);
  const abortRef = useRef(false);

  // 初始化：从 localStorage 读取历史
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const historyData = JSON.parse(raw) as Record<string, ISpeedTestRecord[]>;
        const states = new Map<string, IServerState>();
        MOCK_DOH_SERVERS.forEach((server) => {
          const hist = historyData[server.id] ?? [];
          states.set(server.id, {
            status: 'idle',
            latency: null,
            history: hist,
          });
        });
        setServerStates(states);
      } else {
        const states = new Map<string, IServerState>();
        MOCK_DOH_SERVERS.forEach((server) => {
          states.set(server.id, { status: 'idle', latency: null, history: [] });
        });
        setServerStates(states);
      }
    } catch {
      const states = new Map<string, IServerState>();
      MOCK_DOH_SERVERS.forEach((server) => {
        states.set(server.id, { status: 'idle', latency: null, history: [] });
      });
      setServerStates(states);
    }
  }, []);

  // 保存历史到 localStorage
  const saveHistory = useCallback((states: Map<string, IServerState>) => {
    try {
      const data: Record<string, ISpeedTestRecord[]> = {};
      states.forEach((state, id) => {
        data[id] = state.history;
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
  }, []);

  // 开始测速
  const startTest = useCallback(async () => {
    if (isRunning) return;
    abortRef.current = false;
    setIsRunning(true);

    for (const server of MOCK_DOH_SERVERS) {
      if (abortRef.current) break;

      setServerStates((prev) => {
        const next = new Map(prev);
        const state = next.get(server.id);
        if (state) {
          next.set(server.id, { ...state, status: 'testing' });
        }
        return next;
      });

      const result = await testDoHSpeed(server.url, 'example.com', 5000);

      if (abortRef.current) break;

      setServerStates((prev) => {
        const next = new Map(prev);
        const state = next.get(server.id);
        if (state) {
          const newRecord: ISpeedTestRecord = {
            timestamp: Date.now(),
            latency: result.latency,
            status: result.status,
          };
          const newHistory = [...state.history, newRecord].slice(-MAX_HISTORY);
          next.set(server.id, {
            status: result.status,
            latency: result.latency,
            history: newHistory,
          });
          saveHistory(next);
        }
        return next;
      });

      await new Promise((r) => setTimeout(r, 100));
    }

    setIsRunning(false);
  }, [isRunning, saveHistory]);

  // 停止测速
  const stopTest = useCallback(() => {
    abortRef.current = true;
    setIsRunning(false);
    setServerStates((prev) => {
      const next = new Map(prev);
      next.forEach((state, id) => {
        if (state.status === 'testing') {
          next.set(id, { ...state, status: 'idle' });
        }
      });
      return next;
    });
  }, []);

  // 进入 tab 后自动开始
  useEffect(() => {
    if (serverStates.size > 0 && !isRunning) {
      const hasRun = MOCK_DOH_SERVERS.some(
        (s) => serverStates.get(s.id)?.status === 'success' || serverStates.get(s.id)?.status === 'failed',
      );
      if (!hasRun) {
        void startTest();
      }
    }
  }, [serverStates.size, startTest]);

  const sortedServers = useMemo(() => {
    if (!sortBySpeed) return MOCK_DOH_SERVERS;
    return [...MOCK_DOH_SERVERS].sort((a, b) => {
      const aState = serverStates.get(a.id);
      const bState = serverStates.get(b.id);
      const aLat = aState?.latency ?? (aState?.status === 'failed' ? 99999 : 50000);
      const bLat = bState?.latency ?? (bState?.status === 'failed' ? 99999 : 50000);
      return aLat - bLat;
    });
  }, [sortBySpeed, serverStates]);

  return (
    <div className="space-y-4 md:space-y-6">
      {/* 顶部控制栏 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={isRunning ? stopTest : startTest}
            className="px-3 py-1.5 text-xs font-medium bg-zinc-100 hover:bg-zinc-200 border border-zinc-200 text-zinc-700 transition-colors flex items-center gap-1.5"
          >
            {isRunning ? (
              <>
                <Square className="w-3 h-3 fill-current" />
                停止
              </>
            ) : (
              <>
                <Loader2 className="w-3 h-3" />
                开始
              </>
            )}
          </button>
          <button
            onClick={() => setSortBySpeed((v) => !v)}
            className={`px-3 py-1.5 text-xs font-medium border transition-colors flex items-center gap-1.5 ${
              sortBySpeed
                ? 'bg-zinc-900 text-white border-zinc-900'
                : 'bg-zinc-100 hover:bg-zinc-200 border-zinc-200 text-zinc-700'
            }`}
          >
            <ArrowDownAZ className="w-3 h-3" />
            排序
          </button>
          <span className="text-xs text-zinc-500 ml-2">
            测试域名：<span className="font-mono">example.com</span>
          </span>
        </div>

        {/* 图例 */}
        <div className="flex items-center gap-3 text-xs text-zinc-500">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500" />
            FAST
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-yellow-500" />
            AVG
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            SLOW
          </div>
        </div>
      </div>

      {/* 测速卡片网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {sortedServers.map((server, index) => {
          const state = serverStates.get(server.id);
          const tier = getSpeedTier(state?.latency);
          return (
            <SpeedCard
              key={server.id}
              server={server}
              state={state}
              tier={tier}
              index={index}
            />
          );
        })}
      </div>
    </div>
  );
}

interface SpeedCardProps {
  server: IDoHServer;
  state?: IServerState;
  tier: SpeedTier;
  index: number;
}

function SpeedCard({ server, state, tier, index }: SpeedCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.015 }}
      className="border border-zinc-200 bg-white p-4 flex flex-col gap-3"
    >
      {/* 头部：图标 + 名称 + 地区 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 flex items-center justify-center bg-zinc-100 border border-zinc-200 text-[10px] font-bold text-zinc-600 font-mono shrink-0">
            {server.icon}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium text-zinc-900 truncate">
              {server.name}
            </div>
            <div className="text-[11px] text-zinc-400 truncate">
              {server.description}
            </div>
          </div>
        </div>
        <span className="px-1.5 py-0.5 text-[10px] font-medium bg-zinc-100 text-zinc-500 shrink-0">
          {server.regionLabel}
        </span>
      </div>

      {/* 延迟数值 */}
      <div className="flex items-baseline justify-between">
        {state?.status === 'testing' ? (
          <div className="flex items-center gap-2 text-zinc-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-xs">测试中...</span>
          </div>
        ) : state?.status === 'failed' ? (
          <div className="flex items-center gap-1.5 text-red-500">
            <Ban className="w-4 h-4" />
            <span className="text-sm font-medium">失败</span>
          </div>
        ) : state?.status === 'success' && state.latency != null ? (
          <div className={`text-2xl font-bold tabular-nums ${speedTierClass(tier)}`}>
            {state.latency}
            <span className="text-sm font-normal ml-0.5">ms</span>
          </div>
        ) : (
          <div className="text-zinc-300 text-sm">等待测试</div>
        )}
      </div>

      {/* 历史进度条 */}
      <div className="flex gap-1">
        {state?.history && state.history.length > 0
          ? state.history.map((record, i) => {
              const hTier = getSpeedTier(record.latency);
              return (
                <div
                  key={i}
                  className={`h-1.5 flex-1 rounded-sm ${speedTierBg(hTier)}`}
                />
              );
            })
          : Array.from({ length: MAX_HISTORY }).map((_, i) => (
              <div
                key={i}
                className="h-1.5 flex-1 rounded-sm bg-zinc-100"
              />
            ))}
      </div>
    </motion.div>
  );
}
