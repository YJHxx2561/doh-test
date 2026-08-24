export type SpeedTier = 'fast' | 'avg' | 'slow' | 'failed';

export const DNS_RECORD_TYPES = [
  { label: 'A', value: 1 },
  { label: 'AAAA', value: 28 },
  { label: 'CNAME', value: 5 },
  { label: 'MX', value: 15 },
  { label: 'TXT', value: 16 },
  { label: 'NS', value: 2 },
  { label: 'SOA', value: 6 },
  { label: 'PTR', value: 12 },
  { label: 'SRV', value: 33 },
  { label: 'CAA', value: 257 },
];

export const DNS_STATUS_MAP: Record<number, { label: string; class: string }> = {
  0: { label: 'NOERROR', class: 'text-green-600' },
  1: { label: 'FORMERR', class: 'text-orange-500' },
  2: { label: 'SERVFAIL', class: 'text-orange-500' },
  3: { label: 'NXDOMAIN', class: 'text-red-600' },
  4: { label: 'NOTIMP', class: 'text-orange-500' },
  5: { label: 'REFUSED', class: 'text-red-600' },
};

export function getTypeNumber(label: string): number {
  return DNS_RECORD_TYPES.find((t) => t.label === label)?.value ?? 1;
}

export function getTypeLabel(typeNum: number): string {
  return DNS_RECORD_TYPES.find((t) => t.value === typeNum)?.label ?? String(typeNum);
}

export function getStatusLabel(status: number): string {
  return DNS_STATUS_MAP[status]?.label ?? `RCODE_${status}`;
}

export function getStatusClass(status: number): string {
  return DNS_STATUS_MAP[status]?.class ?? 'text-zinc-600';
}

export interface IDNSAnswer {
  name: string;
  type: number;
  TTL: number;
  data: string;
}

export interface IDoHResponse {
  Status: number;
  TC: boolean;
  RD: boolean;
  RA: boolean;
  AD: boolean;
  CD: boolean;
  Question: Array<{ name: string; type: number }>;
  Answer?: IDNSAnswer[];
  Authority?: IDNSAnswer[];
  Additional?: Array<{ name: string; type: number; TTL?: number; data?: string }>;
  Comment?: string;
}

export interface IQueryResult {
  serverId: string;
  status: number;
  statusLabel: string;
  responseTime: number;
  answers: IDNSAnswer[];
  error?: string;
}

export async function fetchDoHQuery(
  dohUrl: string,
  domain: string,
  type: number,
  timeoutMs = 8000,
): Promise<IQueryResult & { rawResponse?: IDoHResponse }> {
  const url = `${dohUrl}?name=${encodeURIComponent(domain)}&type=${type}`;
  const start = performance.now();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/dns-json',
      },
      signal: controller.signal,
    });
    const data: IDoHResponse = await res.json();
    const end = performance.now();
    clearTimeout(timer);

    return {
      serverId: '',
      status: data.Status,
      statusLabel: getStatusLabel(data.Status),
      responseTime: Math.round(end - start),
      answers: data.Answer ?? [],
      rawResponse: data,
    };
  } catch (err) {
    clearTimeout(timer);
    return {
      serverId: '',
      status: -1,
      statusLabel: 'ERROR',
      responseTime: Math.round(performance.now() - start),
      answers: [],
      error: err instanceof Error ? err.message : '请求失败',
    };
  }
}

export interface ISpeedTestResult {
  latency: number | null;
  status: 'success' | 'failed';
}

export interface ISpeedTestRecord {
  timestamp: number;
  latency: number | null;
  status: 'success' | 'failed';
}

export async function testDoHSpeed(
  dohUrl: string,
  testDomain = 'example.com',
  timeoutMs = 5000,
): Promise<ISpeedTestResult> {
  const url = `${dohUrl}?name=${encodeURIComponent(testDomain)}&type=1&t=${Date.now()}`;
  const start = performance.now();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/dns-json',
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      clearTimeout(timer);
      return { latency: null, status: 'failed' };
    }
    await res.json();
    const end = performance.now();
    clearTimeout(timer);
    return { latency: Math.round(end - start), status: 'success' };
  } catch {
    clearTimeout(timer);
    return { latency: null, status: 'failed' };
  }
}

export function getSpeedTier(latency: number | null | undefined): SpeedTier {
  if (latency == null) return 'failed';
  if (latency < 50) return 'fast';
  if (latency < 200) return 'avg';
  return 'slow';
}

export function speedTierClass(tier: SpeedTier): string {
  switch (tier) {
    case 'fast':
      return 'text-green-600';
    case 'avg':
      return 'text-yellow-600';
    case 'slow':
      return 'text-red-600';
    case 'failed':
      return 'text-red-600';
  }
}

export function speedTierBg(tier: SpeedTier): string {
  switch (tier) {
    case 'fast':
      return 'bg-green-500';
    case 'avg':
      return 'bg-yellow-500';
    case 'slow':
      return 'bg-red-500';
    case 'failed':
      return 'bg-red-500/40';
  }
}
