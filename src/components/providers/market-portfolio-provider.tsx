'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Bell, X } from 'lucide-react';
import { TOKENS, type TokenItem } from '@/data/tokens';
import {
  USD_TO_VND_RATE,
  calculatePortfolioMetrics,
  calculateTradeSummary,
  evaluatePriceAlert,
  formatMoney,
  type AlertCondition,
  type CurrencyCode,
  type PortfolioHolding,
  type PortfolioSummary,
} from '@/lib/finance';
import type { MarketSource } from '@/lib/market-service';

const PORTFOLIO_STORAGE_KEY = 'ff_portfolio_v1';
const PREFS_STORAGE_KEY = 'ff_prefs_v1';

export interface PriceAlert {
  id: string;
  tokenId: string;
  symbol: string;
  condition: AlertCondition;
  targetPriceUsd: number;
  createdAt: string;
  triggeredAt?: string;
}

export interface TradeTransaction {
  id: string;
  timestamp: string;
  side: 'buy' | 'sell';
  tokenId: string;
  symbol: string;
  name: string;
  quantity: number;
  priceUsd: number;
  grossUsd: number;
  feeUsd: number;
}

interface PersistedPortfolio {
  cashUsd: number;
  holdings: PortfolioHolding[];
  transactions: TradeTransaction[];
  watchlist: string[];
  alerts: PriceAlert[];
}

function createInitialPortfolio(seedTokens: TokenItem[]): PersistedPortfolio {
  const priceOf = (id: string, fallback: number) =>
    seedTokens.find((t) => t.id === id)?.price ?? fallback;

  const btcPrice = priceOf('bitcoin', 96420.5);
  const ethPrice = priceOf('ethereum', 3485.2);
  const solPrice = priceOf('solana', 214.8);
  const linkPrice = priceOf('chainlink', 24.35);

  const holdings: PortfolioHolding[] = [
    {
      tokenId: 'bitcoin',
      symbol: 'BTC',
      name: 'Bitcoin',
      quantity: Number((2600 / btcPrice).toFixed(6)),
      avgBuyPriceUsd: Number((btcPrice * 0.942).toFixed(2)),
    },
    {
      tokenId: 'ethereum',
      symbol: 'ETH',
      name: 'Ethereum',
      quantity: Number((1650 / ethPrice).toFixed(5)),
      avgBuyPriceUsd: Number((ethPrice * 0.955).toFixed(2)),
    },
    {
      tokenId: 'solana',
      symbol: 'SOL',
      name: 'Solana',
      quantity: Number((950 / solPrice).toFixed(4)),
      avgBuyPriceUsd: Number((solPrice * 0.918).toFixed(2)),
    },
    {
      tokenId: 'chainlink',
      symbol: 'LINK',
      name: 'Chainlink',
      quantity: Number((600 / linkPrice).toFixed(3)),
      avgBuyPriceUsd: Number((linkPrice * 0.968).toFixed(2)),
    },
  ];

  const transactions: TradeTransaction[] = [
    {
      id: 'tx-seed-1',
      timestamp: '2026-05-10T09:15:00.000Z',
      side: 'buy',
      tokenId: 'bitcoin',
      symbol: 'BTC',
      name: 'Bitcoin',
      quantity: holdings[0].quantity,
      priceUsd: holdings[0].avgBuyPriceUsd,
      grossUsd: 2600,
      feeUsd: 2.6,
    },
    {
      id: 'tx-seed-2',
      timestamp: '2026-05-12T14:30:00.000Z',
      side: 'buy',
      tokenId: 'ethereum',
      symbol: 'ETH',
      name: 'Ethereum',
      quantity: holdings[1].quantity,
      priceUsd: holdings[1].avgBuyPriceUsd,
      grossUsd: 1650,
      feeUsd: 1.65,
    },
    {
      id: 'tx-seed-3',
      timestamp: '2026-05-14T08:45:00.000Z',
      side: 'buy',
      tokenId: 'solana',
      symbol: 'SOL',
      name: 'Solana',
      quantity: holdings[2].quantity,
      priceUsd: holdings[2].avgBuyPriceUsd,
      grossUsd: 950,
      feeUsd: 0.95,
    },
  ];

  return {
    cashUsd: 4200,
    holdings,
    transactions,
    watchlist: ['bitcoin', 'ethereum', 'solana', 'chainlink'],
    alerts: [],
  };
}

interface ExecuteTradeInput {
  tokenId: string;
  side: 'buy' | 'sell';
  amountUsd: number;
}

interface ExecuteTradeResult {
  ok: boolean;
  error?: string;
  transaction?: TradeTransaction;
}

interface AddAlertInput {
  tokenId: string;
  condition: AlertCondition;
  targetPriceUsd: number;
}

interface MarketPortfolioContextValue {
  tokens: TokenItem[];
  source: MarketSource;
  wsConnected: boolean;
  priceFlash: Record<string, 'up' | 'down' | undefined>;
  currency: CurrencyCode;
  usdToVndRate: number;
  setCurrency: (code: CurrencyCode) => void;
  toggleCurrency: () => void;
  formatPrice: (
    usdAmount: number,
    options?: { compact?: boolean; decimals?: number }
  ) => string;
  portfolio: PortfolioSummary;
  transactions: TradeTransaction[];
  watchlist: string[];
  alerts: PriceAlert[];
  isWatchlisted: (tokenId: string) => boolean;
  toggleWatchlist: (tokenId: string) => void;
  addPriceAlert: (input: AddAlertInput) => { ok: boolean; error?: string };
  removePriceAlert: (alertId: string) => void;
  executeTrade: (input: ExecuteTradeInput) => ExecuteTradeResult;
  resetDemoPortfolio: () => void;
  getTokenById: (tokenId: string) => TokenItem | undefined;
}

const MarketPortfolioContext =
  createContext<MarketPortfolioContextValue | null>(null);

export function useMarketPortfolio() {
  const ctx = useContext(MarketPortfolioContext);
  if (!ctx) {
    throw new Error(
      'useMarketPortfolio must be used within MarketPortfolioProvider'
    );
  }
  return ctx;
}

const WS_STREAM_TOKENS = [
  'btcusdt',
  'ethusdt',
  'solusdt',
  'bnbusdt',
  'xrpusdt',
  'adausdt',
  'avaxusdt',
  'linkusdt',
  'dotusdt',
  'ltcusdt',
  'trxusdt',
  'suiusdt',
  'uniusdt',
  'aaveusdt',
  'arbusdt',
  'opusdt',
  'nearusdt',
];

export function MarketPortfolioProvider({ children }: { children: ReactNode }) {
  const [tokens, setTokens] = useState<TokenItem[]>(TOKENS);
  const [source, setSource] = useState<MarketSource>('snapshot');
  const [wsConnected, setWsConnected] = useState(false);
  const [priceFlash, setPriceFlash] = useState<
    Record<string, 'up' | 'down' | undefined>
  >({});
  const [currency, setCurrencyState] = useState<CurrencyCode>('USD');
  const [usdToVndRate, setUsdToVndRate] = useState<number>(USD_TO_VND_RATE);
  const [triggeredToast, setTriggeredToast] = useState<PriceAlert | null>(null);
  const [state, setState] = useState<PersistedPortfolio>(() =>
    createInitialPortfolio(TOKENS)
  );
  const [hydrated, setHydrated] = useState(false);
  const hasSavedPortfolioRef = useRef(false);
  const liveSeededRef = useRef(false);

  const pendingTicksRef = useRef<
    Map<string, { price: number; change24h?: number }>
  >(new Map());

  const checkAlertsAgainstPrices = useCallback((nextTokens: TokenItem[]) => {
    const priceById = new Map(nextTokens.map((t) => [t.id, t.price]));
    setState((prev) => {
      if (!prev.alerts.length) return prev;
      let newlyTriggered: PriceAlert | null = null;
      const nextAlerts = prev.alerts.map((alert) => {
        if (alert.triggeredAt) return alert;
        const livePrice = priceById.get(alert.tokenId);
        if (
          typeof livePrice === 'number' &&
          evaluatePriceAlert(livePrice, alert.condition, alert.targetPriceUsd)
        ) {
          const updated: PriceAlert = {
            ...alert,
            triggeredAt: new Date().toISOString(),
          };
          newlyTriggered = updated;
          return updated;
        }
        return alert;
      });
      if (!newlyTriggered) return prev;
      setTriggeredToast(newlyTriggered);
      return { ...prev, alerts: nextAlerts };
    });
  }, []);

  // Hydrate persisted user preferences & paper-trading portfolio asynchronously to avoid sync effect setState
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const savedPrefs = window.localStorage.getItem(PREFS_STORAGE_KEY);
        if (savedPrefs) {
          const parsed = JSON.parse(savedPrefs) as { currency?: CurrencyCode };
          if (parsed.currency === 'USD' || parsed.currency === 'VND') {
            setCurrencyState(parsed.currency);
          }
        }

        const savedPortfolio = window.localStorage.getItem(
          PORTFOLIO_STORAGE_KEY
        );
        if (savedPortfolio) {
          const parsed = JSON.parse(savedPortfolio) as Partial<PersistedPortfolio>;
          if (
            typeof parsed.cashUsd === 'number' &&
            Array.isArray(parsed.holdings) &&
            Array.isArray(parsed.transactions) &&
            Array.isArray(parsed.watchlist)
          ) {
            hasSavedPortfolioRef.current = true;
            setState({
              cashUsd: parsed.cashUsd,
              holdings: parsed.holdings,
              transactions: parsed.transactions,
              watchlist: parsed.watchlist,
              alerts: Array.isArray(parsed.alerts) ? parsed.alerts : [],
            });
          }
        }
      } catch {
        // Ignore malformed storage
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist portfolio changes
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  // Persist currency preference
  const setCurrency = useCallback((code: CurrencyCode) => {
    setCurrencyState(code);
    try {
      window.localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify({ currency: code })
      );
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleCurrency = useCallback(() => {
    setCurrencyState((prev) => {
      const next: CurrencyCode = prev === 'USD' ? 'VND' : 'USD';
      try {
        window.localStorage.setItem(
          PREFS_STORAGE_KEY,
          JSON.stringify({ currency: next })
        );
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  // Fetch live market snapshot from our cached API route
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    async function loadSnapshot() {
      try {
        const res = await fetch('/api/market', { signal: controller.signal });
        if (!res.ok) return;
        const data = (await res.json()) as {
          tokens?: TokenItem[];
          source?: MarketSource;
          usdToVndRate?: number;
        };
        if (active && Array.isArray(data.tokens) && data.tokens.length > 0) {
          setTokens(data.tokens);
          if (data.source) setSource(data.source);
          if (
            typeof data.usdToVndRate === 'number' &&
            data.usdToVndRate >= 20000 &&
            data.usdToVndRate <= 35000
          ) {
            setUsdToVndRate(data.usdToVndRate);
          }
          checkAlertsAgainstPrices(data.tokens);
          if (!hasSavedPortfolioRef.current && !liveSeededRef.current) {
            liveSeededRef.current = true;
            setState(createInitialPortfolio(data.tokens));
          }
        }
      } catch {
        // Keep current snapshot silently
      }
    }
    loadSnapshot();
    const poll = window.setInterval(loadSnapshot, 60_000);
    return () => {
      active = false;
      controller.abort();
      window.clearInterval(poll);
    };
  }, [checkAlertsAgainstPrices]);

  // Live Binance WebSocket ticker stream (throttled flush every 1.6s to avoid render thrashing)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof WebSocket === 'undefined') return;

    let socket: WebSocket | null = null;
    let closedByCleanup = false;

    const streamQuery = WS_STREAM_TOKENS.map((s) => `${s}@miniTicker`).join('/');
    try {
      socket = new WebSocket(
        `wss://stream.binance.com:9443/stream?streams=${streamQuery}`
      );

      socket.onopen = () => {
        if (!closedByCleanup) setWsConnected(true);
      };

      socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data as string) as {
            data?: { s?: string; c?: string; o?: string };
          };
          const ticker = payload.data;
          if (!ticker?.s || !ticker.c) return;
          const price = Number(ticker.c);
          const open = Number(ticker.o);
          if (!Number.isFinite(price) || price <= 0) return;

          const change24h =
            Number.isFinite(open) && open > 0
              ? Number((((price - open) / open) * 100).toFixed(2))
              : undefined;

          pendingTicksRef.current.set(ticker.s.toLowerCase(), {
            price,
            change24h,
          });
        } catch {
          // Ignore invalid socket frames
        }
      };

      socket.onerror = () => {
        if (!closedByCleanup) setWsConnected(false);
      };

      socket.onclose = () => {
        if (!closedByCleanup) setWsConnected(false);
      };
    } catch {
      // WebSocket unavailable; keep REST polling & snapshot silently
    }

    const flushInterval = window.setInterval(() => {
      if (pendingTicksRef.current.size === 0) return;
      const batch = new Map(pendingTicksRef.current);
      pendingTicksRef.current.clear();

      const flashes: Record<string, 'up' | 'down' | undefined> = {};

      setTokens((prev) => {
        const updated = prev.map((token) => {
          if (!token.binanceSymbol) return token;
          const tick = batch.get(token.binanceSymbol);
          if (!tick || tick.price === token.price) return token;

          flashes[token.id] = tick.price > token.price ? 'up' : 'down';
          return {
            ...token,
            price: tick.price,
            change24h: tick.change24h ?? token.change24h,
            marketCap: Math.round(tick.price * token.circulatingSupply),
          };
        });
        checkAlertsAgainstPrices(updated);
        return updated;
      });

      if (Object.keys(flashes).length > 0) {
        setPriceFlash(flashes);
        window.setTimeout(() => setPriceFlash({}), 650);
      }
    }, 1600);

    return () => {
      closedByCleanup = true;
      window.clearInterval(flushInterval);
      if (socket && socket.readyState <= WebSocket.OPEN) {
        socket.close();
      }
    };
  }, [checkAlertsAgainstPrices]);

  const livePrices = useMemo(() => {
    const map: Record<string, number> = {};
    for (const token of tokens) {
      map[token.id] = token.price;
    }
    return map;
  }, [tokens]);

  const portfolio = useMemo(
    () => calculatePortfolioMetrics(state.holdings, state.cashUsd, livePrices),
    [state.holdings, state.cashUsd, livePrices]
  );

  const watchlistSet = useMemo(() => new Set(state.watchlist), [state.watchlist]);

  const isWatchlisted = useCallback(
    (tokenId: string) => watchlistSet.has(tokenId),
    [watchlistSet]
  );

  const toggleWatchlist = useCallback((tokenId: string) => {
    setState((prev) => {
      const exists = prev.watchlist.includes(tokenId);
      return {
        ...prev,
        watchlist: exists
          ? prev.watchlist.filter((id) => id !== tokenId)
          : [...prev.watchlist, tokenId],
      };
    });
  }, []);

  const getTokenById = useCallback(
    (tokenId: string) => tokens.find((t) => t.id === tokenId),
    [tokens]
  );

  const executeTrade = useCallback(
    ({ tokenId, side, amountUsd }: ExecuteTradeInput): ExecuteTradeResult => {
      const token = tokens.find((t) => t.id === tokenId);
      if (!token) {
        return { ok: false, error: 'Asset not found.' };
      }
      if (!Number.isFinite(amountUsd) || amountUsd < 10) {
        return { ok: false, error: 'Minimum simulated order is $10.' };
      }

      const calc = calculateTradeSummary({
        side,
        amountUsd,
        tokenPriceUsd: token.price,
      });

      if (side === 'buy' && amountUsd > state.cashUsd + 0.01) {
        return {
          ok: false,
          error: 'Insufficient paper USD cash balance for this order.',
        };
      }

      const existingHolding = state.holdings.find((h) => h.tokenId === tokenId);
      if (side === 'sell') {
        const availableUsd = (existingHolding?.quantity ?? 0) * token.price;
        if (!existingHolding || amountUsd > availableUsd + 0.05) {
          return {
            ok: false,
            error: `Insufficient ${token.symbol} balance to sell.`,
          };
        }
      }

      const tx: TradeTransaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        side,
        tokenId: token.id,
        symbol: token.symbol,
        name: token.name,
        quantity: calc.quantity,
        priceUsd: token.price,
        grossUsd: calc.grossUsd,
        feeUsd: calc.feeUsd,
      };

      setState((prev) => {
        if (side === 'buy') {
          const prevHolding = prev.holdings.find((h) => h.tokenId === tokenId);
          const nextHoldings = prevHolding
            ? prev.holdings.map((h) => {
                if (h.tokenId !== tokenId) return h;
                const newQty = h.quantity + calc.quantity;
                const newAvg =
                  (h.quantity * h.avgBuyPriceUsd + calc.quantity * token.price) /
                  newQty;
                return {
                  ...h,
                  quantity: newQty,
                  avgBuyPriceUsd: newAvg,
                };
              })
            : [
                ...prev.holdings,
                {
                  tokenId: token.id,
                  symbol: token.symbol,
                  name: token.name,
                  quantity: calc.quantity,
                  avgBuyPriceUsd: token.price,
                },
              ];

          return {
            ...prev,
            cashUsd: Math.max(0, prev.cashUsd - amountUsd),
            holdings: nextHoldings,
            transactions: [tx, ...prev.transactions].slice(0, 40),
          };
        }

        // Sell
        const nextHoldings = prev.holdings
          .map((h) => {
            if (h.tokenId !== tokenId) return h;
            return {
              ...h,
              quantity: Math.max(0, h.quantity - calc.quantity),
            };
          })
          .filter((h) => h.quantity > 1e-7);

        return {
          ...prev,
          cashUsd: prev.cashUsd + calc.netUsd,
          holdings: nextHoldings,
          transactions: [tx, ...prev.transactions].slice(0, 40),
        };
      });

      return { ok: true, transaction: tx };
    },
    [tokens, state.cashUsd, state.holdings]
  );

  const resetDemoPortfolio = useCallback(() => {
    setState(createInitialPortfolio(tokens));
  }, [tokens]);

  const addPriceAlert = useCallback(
    ({ tokenId, condition, targetPriceUsd }: AddAlertInput) => {
      const token = tokens.find((t) => t.id === tokenId);
      if (!token) return { ok: false, error: 'Asset not found.' };
      if (!Number.isFinite(targetPriceUsd) || targetPriceUsd <= 0) {
        return { ok: false, error: 'Enter a valid target price greater than $0.' };
      }

      const alreadyMet = evaluatePriceAlert(token.price, condition, targetPriceUsd);
      const alert: PriceAlert = {
        id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        tokenId: token.id,
        symbol: token.symbol,
        condition,
        targetPriceUsd,
        createdAt: new Date().toISOString(),
        triggeredAt: alreadyMet ? new Date().toISOString() : undefined,
      };

      setState((prev) => ({
        ...prev,
        alerts: [alert, ...prev.alerts].slice(0, 20),
      }));

      if (alreadyMet) {
        setTriggeredToast(alert);
      }

      return { ok: true };
    },
    [tokens]
  );

  const removePriceAlert = useCallback((alertId: string) => {
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.filter((a) => a.id !== alertId),
    }));
  }, []);

  const formatPrice = useCallback(
    (usdAmount: number, options?: { compact?: boolean; decimals?: number }) =>
      formatMoney(usdAmount, currency, { ...options, usdToVndRate }),
    [currency, usdToVndRate]
  );

  const value = useMemo<MarketPortfolioContextValue>(
    () => ({
      tokens,
      source,
      wsConnected,
      priceFlash,
      currency,
      usdToVndRate,
      setCurrency,
      toggleCurrency,
      formatPrice,
      portfolio,
      transactions: state.transactions,
      watchlist: state.watchlist,
      alerts: state.alerts,
      isWatchlisted,
      toggleWatchlist,
      addPriceAlert,
      removePriceAlert,
      executeTrade,
      resetDemoPortfolio,
      getTokenById,
    }),
    [
      tokens,
      source,
      wsConnected,
      priceFlash,
      currency,
      usdToVndRate,
      setCurrency,
      toggleCurrency,
      formatPrice,
      portfolio,
      state.transactions,
      state.watchlist,
      state.alerts,
      isWatchlisted,
      toggleWatchlist,
      addPriceAlert,
      removePriceAlert,
      executeTrade,
      resetDemoPortfolio,
      getTokenById,
    ]
  );

  return (
    <MarketPortfolioContext.Provider value={value}>
      {children}

      {/* Live WebSocket Price Alert Toast */}
      {triggeredToast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 z-40 flex max-w-sm items-start gap-3 rounded-2xl border border-brand/60 bg-[#030b33]/95 p-4 text-xs shadow-2xl backdrop-blur-md md:bottom-6 md:left-6"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand/25 text-blue-300">
            <Bell className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold uppercase tracking-wider text-blue-300">
              Price Alert Triggered
            </p>
            <p className="tabular-nums mt-1 text-sm font-semibold text-white">
              {triggeredToast.symbol} crossed {triggeredToast.condition}{' '}
              {formatPrice(triggeredToast.targetPriceUsd)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTriggeredToast(null)}
            aria-label="Dismiss price alert"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-subtle transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}
    </MarketPortfolioContext.Provider>
  );
}
