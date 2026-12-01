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
import { Bell, CheckCircle2, X } from 'lucide-react';
import { TOKENS, type TokenItem } from '@/data/tokens';
import {
  USD_TO_VND_RATE,
  calculatePortfolioMetrics,
  evaluatePriceAlert,
  formatMoney,
  type AlertCondition,
  type CurrencyCode,
  type PortfolioHolding,
  type PortfolioSummary,
} from '@/lib/finance';
import {
  cancelOpenOrder,
  createConditionalOrder,
  executeFill,
  getReservedCashUsd,
  getReservedQuantity,
  matchOpenOrders,
  type OpenOrder,
  type OrderType,
  type TradeStrategyTag,
  type TradeTransaction,
} from '@/lib/trading-engine';
import {
  computeRiskAnalytics,
  type RiskAnalyticsReport,
} from '@/lib/risk-analytics';
import type { MarketSource } from '@/lib/market-service';

const PORTFOLIO_STORAGE_KEY = 'klero_portfolio_v2';
const PREFS_STORAGE_KEY = 'klero_prefs_v2';
const LEGACY_PORTFOLIO_KEY = 'ff_portfolio_v1';
const LEGACY_PREFS_KEY = 'ff_prefs_v1';

export type { OpenOrder, OrderType, TradeStrategyTag, TradeTransaction };

export interface PriceAlert {
  id: string;
  tokenId: string;
  symbol: string;
  condition: AlertCondition;
  targetPriceUsd: number;
  createdAt: string;
  triggeredAt?: string;
}

interface PersistedPortfolio {
  cashUsd: number;
  holdings: PortfolioHolding[];
  openOrders: OpenOrder[];
  transactions: TradeTransaction[];
  watchlist: string[];
  alerts: PriceAlert[];
}

interface LiveNotificationToast {
  kind: 'alert' | 'order';
  title: string;
  message: string;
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
      orderType: 'market',
      tokenId: 'bitcoin',
      symbol: 'BTC',
      name: 'Bitcoin',
      quantity: holdings[0].quantity,
      priceUsd: holdings[0].avgBuyPriceUsd,
      grossUsd: 2600,
      feeUsd: 2.6,
      strategyTag: 'DCA',
      note: 'Core Layer 1 anchor allocation',
      fxRateAtExecution: USD_TO_VND_RATE,
    },
    {
      id: 'tx-seed-2',
      timestamp: '2026-05-12T14:30:00.000Z',
      side: 'buy',
      orderType: 'limit',
      tokenId: 'ethereum',
      symbol: 'ETH',
      name: 'Ethereum',
      quantity: holdings[1].quantity,
      priceUsd: holdings[1].avgBuyPriceUsd,
      grossUsd: 1650,
      feeUsd: 1.65,
      strategyTag: 'Dip Buy',
      note: 'Filled limit bid near weekly support',
      fxRateAtExecution: USD_TO_VND_RATE,
    },
    {
      id: 'tx-seed-3',
      timestamp: '2026-05-14T08:45:00.000Z',
      side: 'buy',
      orderType: 'market',
      tokenId: 'solana',
      symbol: 'SOL',
      name: 'Solana',
      quantity: holdings[2].quantity,
      priceUsd: holdings[2].avgBuyPriceUsd,
      grossUsd: 950,
      feeUsd: 0.95,
      strategyTag: 'Breakout',
      note: 'High-throughput ecosystem sleeve',
      fxRateAtExecution: USD_TO_VND_RATE,
    },
    {
      id: 'tx-seed-4',
      timestamp: '2026-05-15T11:20:00.000Z',
      side: 'buy',
      orderType: 'limit',
      tokenId: 'chainlink',
      symbol: 'LINK',
      name: 'Chainlink',
      quantity: holdings[3].quantity,
      priceUsd: holdings[3].avgBuyPriceUsd,
      grossUsd: 600,
      feeUsd: 0.6,
      strategyTag: 'Rebalance',
      note: 'Oracle infrastructure allocation',
      fxRateAtExecution: USD_TO_VND_RATE,
    },
  ];

  return {
    cashUsd: 4200,
    holdings,
    openOrders: [],
    transactions,
    watchlist: ['bitcoin', 'ethereum', 'solana', 'chainlink'],
    alerts: [],
  };
}

function normalizePersistedTransactions(raw: unknown[]): TradeTransaction[] {
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((tx) => ({
      id: String(tx.id ?? `tx-${Math.random().toString(36).slice(2, 8)}`),
      timestamp: String(tx.timestamp ?? '2026-05-14T08:45:00.000Z'),
      side: tx.side === 'sell' ? 'sell' : 'buy',
      orderType:
        tx.orderType === 'limit' ||
        tx.orderType === 'stop_loss' ||
        tx.orderType === 'take_profit'
          ? tx.orderType
          : 'market',
      tokenId: String(tx.tokenId ?? 'bitcoin'),
      symbol: String(tx.symbol ?? 'BTC'),
      name: String(tx.name ?? 'Bitcoin'),
      quantity: Number(tx.quantity ?? 0),
      priceUsd: Number(tx.priceUsd ?? 0),
      grossUsd: Number(tx.grossUsd ?? 0),
      feeUsd: Number(tx.feeUsd ?? 0),
      realizedPnlUsd:
        typeof tx.realizedPnlUsd === 'number' ? tx.realizedPnlUsd : undefined,
      strategyTag:
        tx.strategyTag === 'DCA' ||
        tx.strategyTag === 'Breakout' ||
        tx.strategyTag === 'Dip Buy' ||
        tx.strategyTag === 'Rebalance' ||
        tx.strategyTag === 'Momentum' ||
        tx.strategyTag === 'FOMO'
          ? tx.strategyTag
          : 'DCA',
      note: typeof tx.note === 'string' ? tx.note : undefined,
      fxRateAtExecution:
        typeof tx.fxRateAtExecution === 'number' && tx.fxRateAtExecution > 0
          ? tx.fxRateAtExecution
          : USD_TO_VND_RATE,
    }));
}

export interface ExecuteTradeInput {
  tokenId: string;
  side: 'buy' | 'sell';
  amountUsd: number;
  orderType?: OrderType;
  triggerPriceUsd?: number;
  strategyTag?: TradeStrategyTag;
  note?: string;
}

export interface ExecuteTradeResult {
  ok: boolean;
  error?: string;
  transaction?: TradeTransaction;
  openOrder?: OpenOrder;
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
  riskAnalytics: RiskAnalyticsReport;
  openOrders: OpenOrder[];
  reservedCashUsd: number;
  getReservedAssetQty: (tokenId: string) => number;
  transactions: TradeTransaction[];
  watchlist: string[];
  alerts: PriceAlert[];
  isWatchlisted: (tokenId: string) => boolean;
  toggleWatchlist: (tokenId: string) => void;
  addPriceAlert: (input: AddAlertInput) => { ok: boolean; error?: string };
  removePriceAlert: (alertId: string) => void;
  executeTrade: (input: ExecuteTradeInput) => ExecuteTradeResult;
  cancelOrder: (orderId: string) => void;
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
  const tokensRef = useRef<TokenItem[]>(TOKENS);
  const [source, setSource] = useState<MarketSource>('snapshot');
  const [wsConnected, setWsConnected] = useState(false);
  const [priceFlash, setPriceFlash] = useState<
    Record<string, 'up' | 'down' | undefined>
  >({});
  const [currency, setCurrencyState] = useState<CurrencyCode>('USD');
  const [usdToVndRate, setUsdToVndRate] = useState<number>(USD_TO_VND_RATE);
  const usdToVndRateRef = useRef(USD_TO_VND_RATE);
  const [toast, setToast] = useState<LiveNotificationToast | null>(null);
  const [state, setState] = useState<PersistedPortfolio>(() =>
    createInitialPortfolio(TOKENS)
  );
  const [hydrated, setHydrated] = useState(false);
  const hasSavedPortfolioRef = useRef(false);
  const liveSeededRef = useRef(false);

  const pendingTicksRef = useRef<
    Map<string, { price: number; change24h?: number }>
  >(new Map());

  const processMarketUpdates = useCallback((nextTokens: TokenItem[]) => {
    const priceById: Record<string, number> = {};
    for (const t of nextTokens) {
      priceById[t.id] = t.price;
    }

    let pendingToast: LiveNotificationToast | null = null;

    setState((prev) => {
      let nextState = prev;
      let latestToast: LiveNotificationToast | null = null;

      // 1. Evaluate pending Limit / Stop-Loss / Take-Profit orders
      if (prev.openOrders.length > 0) {
        const matched = matchOpenOrders(
          {
            cashUsd: prev.cashUsd,
            holdings: prev.holdings,
            openOrders: prev.openOrders,
            transactions: prev.transactions,
          },
          priceById,
          usdToVndRateRef.current
        );
        if (matched.filledOrders.length > 0) {
          nextState = {
            ...prev,
            ...matched.nextState,
          };
          const lastFill = matched.filledOrders[matched.filledOrders.length - 1];
          const label = lastFill.order.type.replace('_', ' ');
          latestToast = {
            kind: 'order',
            title: `${label} order filled`,
            message: `${lastFill.order.side.toUpperCase()} ${lastFill.transaction.quantity.toFixed(
              lastFill.transaction.priceUsd > 100 ? 5 : 3
            )} ${lastFill.order.symbol} @ $${lastFill.transaction.priceUsd.toLocaleString('en-US', {
              maximumFractionDigits: lastFill.transaction.priceUsd < 1 ? 4 : 2,
            })}`,
          };
        }
      }

      // 2. Evaluate live Price Alerts
      if (nextState.alerts.length > 0) {
        let triggeredAlert: PriceAlert | null = null;
        const nextAlerts = nextState.alerts.map((alert) => {
          if (alert.triggeredAt) return alert;
          const livePrice = priceById[alert.tokenId];
          if (
            typeof livePrice === 'number' &&
            evaluatePriceAlert(livePrice, alert.condition, alert.targetPriceUsd)
          ) {
            const updated: PriceAlert = {
              ...alert,
              triggeredAt: new Date().toISOString(),
            };
            triggeredAlert = updated;
            return updated;
          }
          return alert;
        });

        if (triggeredAlert) {
          nextState = { ...nextState, alerts: nextAlerts };
          const alertRef = triggeredAlert as PriceAlert;
          latestToast = {
            kind: 'alert',
            title: 'Price Alert Triggered',
            message: `${alertRef.symbol} crossed ${alertRef.condition} $${alertRef.targetPriceUsd.toLocaleString('en-US')}`,
          };
        }
      }

      if (latestToast) {
        pendingToast = latestToast;
      }

      return nextState;
    });

    queueMicrotask(() => {
      if (pendingToast) {
        setToast(pendingToast);
      }
    });
  }, []);

  // Hydrate persisted preferences & portfolio asynchronously with seamless legacy migration
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const savedPrefs =
          window.localStorage.getItem(PREFS_STORAGE_KEY) ??
          window.localStorage.getItem(LEGACY_PREFS_KEY);
        if (savedPrefs) {
          const parsed = JSON.parse(savedPrefs) as { currency?: CurrencyCode };
          if (parsed.currency === 'USD' || parsed.currency === 'VND') {
            setCurrencyState(parsed.currency);
          }
        }

        const savedPortfolio =
          window.localStorage.getItem(PORTFOLIO_STORAGE_KEY) ??
          window.localStorage.getItem(LEGACY_PORTFOLIO_KEY);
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
              openOrders: Array.isArray(parsed.openOrders)
                ? parsed.openOrders
                : [],
              transactions: normalizePersistedTransactions(parsed.transactions),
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

  // Persist portfolio changes under klero_portfolio_v2
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  // Persist currency preference under klero_prefs_v2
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

  // Fetch live market snapshot & USD/VND FX from cached API route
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
          tokensRef.current = data.tokens;
          setTokens(data.tokens);
          if (data.source) setSource(data.source);
          if (
            typeof data.usdToVndRate === 'number' &&
            data.usdToVndRate >= 20000 &&
            data.usdToVndRate <= 35000
          ) {
            usdToVndRateRef.current = data.usdToVndRate;
            setUsdToVndRate(data.usdToVndRate);
          }
          processMarketUpdates(data.tokens);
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
  }, [processMarketUpdates]);

  // Live Binance WebSocket ticker stream (throttled flush every 1.6s)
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
          // Ignore invalid frames
        }
      };

      socket.onerror = () => {
        if (!closedByCleanup) setWsConnected(false);
      };

      socket.onclose = () => {
        if (!closedByCleanup) setWsConnected(false);
      };
    } catch {
      // Keep REST polling & snapshot silently
    }

    const flushInterval = window.setInterval(() => {
      if (pendingTicksRef.current.size === 0) return;
      const batch = new Map(pendingTicksRef.current);
      pendingTicksRef.current.clear();

      const flashes: Record<string, 'up' | 'down' | undefined> = {};

      const updated = tokensRef.current.map((token) => {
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

      tokensRef.current = updated;
      setTokens(updated);
      processMarketUpdates(updated);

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
  }, [processMarketUpdates]);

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

  const riskAnalytics = useMemo(
    () =>
      computeRiskAnalytics(
        portfolio,
        state.transactions,
        state.openOrders,
        usdToVndRate
      ),
    [portfolio, state.transactions, state.openOrders, usdToVndRate]
  );

  const reservedCashUsd = useMemo(
    () => getReservedCashUsd(state.openOrders),
    [state.openOrders]
  );

  const getReservedAssetQty = useCallback(
    (tokenId: string) => getReservedQuantity(state.openOrders, tokenId),
    [state.openOrders]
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
    ({
      tokenId,
      side,
      amountUsd,
      orderType = 'market',
      triggerPriceUsd,
      strategyTag = 'DCA',
      note,
    }: ExecuteTradeInput): ExecuteTradeResult => {
      const token = tokens.find((t) => t.id === tokenId);
      if (!token) {
        return { ok: false, error: 'Asset not found.' };
      }

      const accountSlice = {
        cashUsd: state.cashUsd,
        holdings: state.holdings,
        openOrders: state.openOrders,
        transactions: state.transactions,
      };

      if (orderType === 'market') {
        const res = executeFill(accountSlice, {
          tokenId: token.id,
          symbol: token.symbol,
          name: token.name,
          side,
          orderType: 'market',
          amountUsd,
          executionPriceUsd: token.price,
          strategyTag,
          note,
          fxRateAtExecution: usdToVndRateRef.current,
        });
        if (!res.ok || !res.nextState || !res.transaction) {
          return { ok: false, error: res.error ?? 'Order failed.' };
        }
        setState((prev) => ({ ...prev, ...res.nextState }));
        return { ok: true, transaction: res.transaction };
      }

      // Conditional order (limit / stop_loss / take_profit)
      const created = createConditionalOrder(accountSlice, {
        tokenId: token.id,
        symbol: token.symbol,
        name: token.name,
        side,
        type: orderType,
        triggerPriceUsd: triggerPriceUsd ?? 0,
        currentPriceUsd: token.price,
        amountUsd,
        strategyTag,
        note,
      });

      if (!created.ok || !created.nextState || !created.order) {
        return { ok: false, error: created.error ?? 'Could not place conditional order.' };
      }

      setState((prev) => ({ ...prev, ...created.nextState }));
      return { ok: true, openOrder: created.order };
    },
    [tokens, state.cashUsd, state.holdings, state.openOrders, state.transactions]
  );

  const cancelOrder = useCallback((orderId: string) => {
    setState((prev) => {
      const next = cancelOpenOrder(
        {
          cashUsd: prev.cashUsd,
          holdings: prev.holdings,
          openOrders: prev.openOrders,
          transactions: prev.transactions,
        },
        orderId
      );
      return { ...prev, ...next };
    });
  }, []);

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
        setToast({
          kind: 'alert',
          title: 'Price Alert Triggered',
          message: `${alert.symbol} crossed ${alert.condition} ${formatMoney(
            alert.targetPriceUsd,
            currency,
            { usdToVndRate: usdToVndRateRef.current }
          )}`,
        });
      }

      return { ok: true };
    },
    [tokens, currency]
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
      riskAnalytics,
      openOrders: state.openOrders,
      reservedCashUsd,
      getReservedAssetQty,
      transactions: state.transactions,
      watchlist: state.watchlist,
      alerts: state.alerts,
      isWatchlisted,
      toggleWatchlist,
      addPriceAlert,
      removePriceAlert,
      executeTrade,
      cancelOrder,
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
      riskAnalytics,
      state.openOrders,
      reservedCashUsd,
      getReservedAssetQty,
      state.transactions,
      state.watchlist,
      state.alerts,
      isWatchlisted,
      toggleWatchlist,
      addPriceAlert,
      removePriceAlert,
      executeTrade,
      cancelOrder,
      resetDemoPortfolio,
      getTokenById,
    ]
  );

  return (
    <MarketPortfolioContext.Provider value={value}>
      {children}

      {/* Live WebSocket Order Fill & Price Alert Toast */}
      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 z-40 flex max-w-sm items-start gap-3 rounded-2xl border border-brand/60 bg-[#030b33]/95 p-4 text-xs shadow-2xl backdrop-blur-md md:bottom-6 md:left-6"
        >
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
              toast.kind === 'order'
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-brand/25 text-blue-300'
            }`}
          >
            {toast.kind === 'order' ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <Bell className="h-4 w-4" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold uppercase tracking-wider text-blue-300">
              {toast.title}
            </p>
            <p className="tabular-nums mt-1 text-sm font-semibold text-white">
              {toast.message}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink-subtle transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}
    </MarketPortfolioContext.Provider>
  );
}
