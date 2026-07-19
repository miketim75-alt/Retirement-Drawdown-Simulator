const strategies = [
  {
    id: "baseline",
    shortName: "固定4%",
    name: "固定百分比提領 (4% Rule)",
    color: "#64748b",
    icon: "book-open",
    desc: "首年以初始資產的固定比例提領，之後每年跟通膨調整。生活費穩定，但遇到退休初期大跌時，資金耗盡風險較高。",
    steps: [
      "首年提領 = 初始資產 × 初始提領率",
      "次年提領 = 前一年提領額 × (1 + 通膨率)",
      "若資產不足，仍提領到資產歸零"
    ]
  },
  {
    id: "fixedAmount",
    shortName: "固定金額",
    name: "固定金額提領",
    color: "#475569",
    icon: "wallet",
    desc: "每年提領同一個名目金額，不隨市場或通膨變動。現金流最可預期，但購買力會被通膨侵蝕。",
    steps: [
      "每年提領 = 初始資產 × 初始提領率",
      "不做通膨調整，也不依資產餘額調整",
      "資產不足時提領到歸零"
    ]
  },
  {
    id: "oneOverN",
    shortName: "1/N",
    name: "1/N 提領法",
    color: "#14b8a6",
    icon: "divide",
    desc: "每年把剩餘資產除以剩餘年數後提領。理論上最後一年剛好用完，因此存活率高，但生活費會跟市場大幅波動。",
    steps: [
      "剩餘年數 = 總年限 - 已退休年數",
      "當年提領 = 當下資產 ÷ 剩餘年數",
      "市場好壞會直接反映到下一年可提領金額"
    ]
  },
  {
    id: "cape",
    shortName: "CAPE",
    name: "CAPE 基礎提領",
    color: "#8b5cf6",
    icon: "gauge",
    desc: "用估值水位調整提領率。估值偏高時降低提領，估值偏低時提高提領。本模擬用累積市場表現推估 CAPE 變化。",
    steps: [
      "模擬 CAPE = 基準 CAPE × 累積價格表現 / 累積通膨",
      "調整提領率 = 初始提領率 × 基準 CAPE ÷ 當下 CAPE",
      "提領率限制在動態提領率上下限內，避免過度跳動"
    ]
  },
  {
    id: "dynamicSWR",
    shortName: "動態SWR",
    name: "動態 SWR 提領策略",
    color: "#2563eb",
    icon: "activity",
    desc: "依前一年市場表現調整安全提領率。正報酬逐步加碼，負報酬逐步降檔，並用上下限控制風險。",
    steps: [
      "初始提領率 = 使用者設定的初始提領率",
      "前一年正報酬：提領率增加一個調整幅度",
      "前一年負報酬：提領率減少一個調整幅度",
      "提領率限制在動態提領率上下限內"
    ]
  },
  {
    id: "vpw",
    shortName: "VPW",
    name: "VPW 變動百分比提領",
    color: "#0f766e",
    icon: "percent",
    desc: "依剩餘年限與預期報酬計算攤還比例。年限越短，提領比例越高；資產縮水時，提領金額會同步下降。",
    steps: [
      "剩餘年數 = 總年限 - 已退休年數",
      "VPW 提領率 = r ÷ [1 - (1 + r)^(-剩餘年數)]",
      "當年提領 = 當下資產 × VPW 提領率"
    ]
  },
  {
    id: "vanguard",
    shortName: "Vanguard",
    name: "Vanguard 動態護欄",
    color: "#0ea5e9",
    icon: "shield-check",
    desc: "提領當下資產的固定比例，但設有變動天花板與地板，上下限基準為前一年的實際提領額。",
    steps: [
      "預期提領 = 當下資產 × 初始提領率",
      "上限 = 前一年實領金額 × (1 + 上限參數)",
      "下限 = 前一年實領金額 × (1 - 下限參數)",
      "最終提領限制在上下限之間"
    ]
  },
  {
    id: "guyton",
    shortName: "Guyton",
    name: "Guyton-Klinger 法則",
    color: "#f59e0b",
    icon: "trending-up",
    desc: "負報酬凍結通膨；提領率偏高時強制削減生活費，提領率偏低時主動加薪。",
    steps: [
      "負報酬後不做通膨調整",
      "當下提領率 = 預期提領額 ÷ 當下資產",
      "提領率高於保本閥值且前一年負報酬時，削減提領",
      "提領率低於繁榮閥值且前一年正報酬時，增加提領"
    ]
  }
];

const state = {
  initialCapital: 2000,
  initialWithdrawalRate: 4.0,
  cagr: 7.0,
  volatility: 15.0,
  inflation: 3.0,
  years: 30,
  simCount: 1000,
  allocationMode: "etf",
  etfPortfolio: typeof DEFAULT_ETF_PORTFOLIO === "undefined"
    ? []
    : DEFAULT_ETF_PORTFOLIO.map((item) => ({ ...item })),
  cashFlows: [],
  nextCashFlowId: 1,
  criticalYears: 10,
  sorrTest: false,
  stressScenario: "none",
  vanCeiling: 5.0,
  vanFloor: 2.5,
  gkCapPreserveThresh: 20,
  gkCapPreserveCut: 10,
  gkProsperityThresh: 20,
  gkProsperityHike: 10,
  capeBase: 25,
  dynamicRateStep: 0.25,
  dynamicMinRate: 2.5,
  dynamicMaxRate: 7.0,
  trendMode: "netWorth",
  auditMode: "netWorth",
  activeTab: "monteCarlo",
  auditStrategy: "guyton",
  seed: 124816
};

const controlGroups = {
  generalControls: [
    ["initialCapital", "退休初始資產", 1000, 20000, 500, "萬"],
    ["initialWithdrawalRate", "初始提領率", 2, 8, 0.1, "%"],
    ["cagr", "預期年化報酬", 0, 25, 0.5, "%"],
    ["volatility", "投資組合波動率", 1, 60, 1, "%"],
    ["inflation", "平均通膨率", 0, 10, 0.5, "%"],
    ["years", "模擬年限", 10, 50, 5, "年"],
    ["simCount", "模擬次數", 200, 5000, 100, "次"]
  ],
  vanguardControls: [
    ["vanCeiling", "提領增加上限", 0, 15, 0.5, "%"],
    ["vanFloor", "提領減少下限", 0, 15, 0.5, "%"]
  ],
  guytonControls: [
    ["gkCapPreserveThresh", "保本:觸發閥值", 0, 50, 5, "%"],
    ["gkCapPreserveCut", "保本:削減提領", 0, 30, 5, "%"],
    ["gkProsperityThresh", "繁榮:觸發閥值", 0, 50, 5, "%"],
    ["gkProsperityHike", "繁榮:增加提領", 0, 30, 5, "%"]
  ],
  dynamicControls: [
    ["capeBase", "CAPE 基準值", 10, 40, 1, "x"],
    ["dynamicRateStep", "動態SWR調整幅度", 0.1, 1, 0.05, "%"],
    ["dynamicMinRate", "動態提領率下限", 1, 6, 0.1, "%"],
    ["dynamicMaxRate", "動態提領率上限", 4, 12, 0.1, "%"]
  ]
};

let results = null;
let charts = {};
let renderTimer = 0;
let portfolioMetrics = null;
const chartHiddenByDefault = new Set(["fixedAmount", "oneOverN", "vpw"]);

function formatWan(value) {
  return `${Math.round(value).toLocaleString("zh-TW")} 萬`;
}

function formatPct(value, digits = 1) {
  return `${value.toFixed(digits)}%`;
}

function mulberry32(seed) {
  let t = seed >>> 0;
  return function random() {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), t | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function normalRandom(random) {
  let u = 0;
  let v = 0;
  while (u === 0) u = random();
  while (v === 0) v = random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function getEtfCatalog() {
  return typeof ETF_CATALOG === "undefined" ? [] : ETF_CATALOG;
}

function getEtfMonthlyReturns() {
  return typeof ETF_MONTHLY_RETURNS === "undefined" ? {} : ETF_MONTHLY_RETURNS;
}

function getEtfProxyMetadata() {
  return typeof ETF_PROXY_METADATA === "undefined" ? {} : ETF_PROXY_METADATA;
}

function findEtf(symbol) {
  return getEtfCatalog().find((item) => item.symbol === symbol) ?? null;
}

function normalizedPortfolioEntries() {
  const rows = state.etfPortfolio
    .map((row) => ({ row, etf: findEtf(row.symbol), weight: Math.max(0, Number(row.weight) || 0) }))
    .filter(({ etf, weight }) => etf && weight > 0);
  const totalWeight = rows.reduce((sum, item) => sum + item.weight, 0);
  return {
    totalWeight,
    entries: totalWeight > 0
      ? rows.map((item) => ({ ...item, normalizedWeight: item.weight / totalWeight }))
      : []
  };
}

function calculatePortfolioMetrics() {
  const { entries, totalWeight } = normalizedPortfolioEntries();
  const series = getEtfMonthlyReturns();
  const proxyMetadata = getEtfProxyMetadata();
  if (!entries.length) {
    return {
      cagr: state.cagr,
      volatility: state.volatility,
      maxDrawdown: 0,
      fee: 0,
      stressBeta: 1,
      start: null,
      end: null,
      months: 0,
      totalWeight
    };
  }

  const proxies = [...new Set(entries.map(({ etf }) => etf.proxy))];
  const availableSeries = proxies.map((proxy) => series[proxy]).filter(Boolean);
  let months = availableSeries.length
    ? Object.keys(availableSeries[0]).filter((month) => availableSeries.every((item) => month in item)).sort()
    : [];
  if (months.length < 24) months = [];

  const fee = entries.reduce((sum, { etf, normalizedWeight }) => sum + normalizedWeight * etf.fee, 0);
  const stressBetas = {
    "0050": 1.05,
    "VWRA.L": 1.00,
    "IBIT": 2.00,
    "CBU7.L": -0.10,
    "IB01.L": 0.00,
    "00864B": 0.00,
    "ETHW": 2.30,
    "00646": 1.00,
    "BOXX": 0.00,
    "00865B": 0.00,
    "00662": 1.20,
    "00670L": 2.00
  };
  const stressBeta = clamp(
    entries.reduce((sum, { etf, normalizedWeight }) => sum + normalizedWeight * (stressBetas[etf.symbol] ?? 1), 0),
    0,
    2.5
  );

  if (!months.length) {
    const cagr = entries.reduce((sum, { etf, normalizedWeight }) => (
      sum + normalizedWeight * (proxyMetadata[etf.proxy]?.cagr ?? state.cagr)
    ), 0);
    const volatility = entries.reduce((sum, { etf, normalizedWeight }) => (
      sum + normalizedWeight * (proxyMetadata[etf.proxy]?.volatility ?? state.volatility)
    ), 0);
    return { cagr, volatility, maxDrawdown: 0, fee, stressBeta, start: null, end: null, months: 0, totalWeight };
  }

  const monthlyPortfolioReturns = months.map((month) => entries.reduce((sum, { etf, normalizedWeight }) => {
    const proxyFee = proxyMetadata[etf.proxy]?.fee ?? 0;
    const monthlyFeeGap = ((etf.fee - proxyFee) / 100) / 12;
    return sum + normalizedWeight * (series[etf.proxy][month] - monthlyFeeGap);
  }, 0));

  const compounded = monthlyPortfolioReturns.reduce((value, monthlyReturn) => value * (1 + monthlyReturn), 1);
  const cagr = (compounded ** (12 / monthlyPortfolioReturns.length) - 1) * 100;
  const mean = monthlyPortfolioReturns.reduce((sum, value) => sum + value, 0) / monthlyPortfolioReturns.length;
  const variance = monthlyPortfolioReturns.reduce((sum, value) => sum + (value - mean) ** 2, 0)
    / Math.max(monthlyPortfolioReturns.length - 1, 1);
  const volatility = Math.sqrt(variance * 12) * 100;
  let wealth = 1;
  let peak = 1;
  let maxDrawdown = 0;
  monthlyPortfolioReturns.forEach((monthlyReturn) => {
    wealth *= 1 + monthlyReturn;
    peak = Math.max(peak, wealth);
    maxDrawdown = Math.min(maxDrawdown, wealth / peak - 1);
  });

  return {
    cagr,
    volatility,
    maxDrawdown: maxDrawdown * 100,
    fee,
    stressBeta,
    start: months[0],
    end: months.at(-1),
    months: months.length,
    totalWeight
  };
}

function activeReturnAssumptions() {
  if (state.allocationMode === "etf") {
    const metrics = portfolioMetrics ?? calculatePortfolioMetrics();
    return { cagr: metrics.cagr, volatility: metrics.volatility };
  }
  return { cagr: state.cagr, volatility: state.volatility };
}

function cashFlowAt(t) {
  const year = t + 1;
  return state.cashFlows.reduce((totals, item) => {
    if (year < item.startYear || year > item.endYear) return totals;
    const growth = (1 + item.inflation / 100) ** (year - item.startYear);
    const amount = Math.max(0, item.amount) * growth;
    if (item.type === "income") totals.income += amount;
    else totals.expense += amount;
    return totals;
  }, { income: 0, expense: 0 });
}

function emptyByStrategy(factory) {
  return Object.fromEntries(strategies.map(({ id }) => [id, factory()]));
}

function getBearScenarios() {
  return typeof BEAR_MARKET_SCENARIOS === "undefined" ? [] : BEAR_MARKET_SCENARIOS;
}

function getHistoricalAnnualData() {
  return typeof HISTORICAL_ANNUAL_DATA === "undefined" ? {} : HISTORICAL_ANNUAL_DATA;
}

function selectedBearScenario() {
  if (state.stressScenario === "none") return null;
  return getBearScenarios().find((scenario) => scenario.id === state.stressScenario) ?? null;
}

function buildAnnualSeries(years, random, scenario = selectedBearScenario()) {
  const historicalData = getHistoricalAnnualData();
  const assumptions = activeReturnAssumptions();
  const metrics = portfolioMetrics ?? calculatePortfolioMetrics();
  const marketReturns = [];
  const inflationRates = [];
  const inflationFactors = [];
  const sourceYears = [];
  let inflationFactor = 1;
  let totalReturn = 1;

  for (let t = 0; t < years; t += 1) {
    let marketReturn = assumptions.cagr / 100 + (assumptions.volatility / 100) * normalRandom(random);
    let inflationRate = state.inflation / 100;
    let sourceYear = null;

    if (scenario) {
      sourceYear = scenario.startYear + t;
      const record = historicalData[sourceYear];
      if (record) {
        inflationRate = record.inflation / 100;
        if (state.allocationMode === "etf") {
          const beta = metrics.stressBeta;
          const defensiveWeight = Math.max(0, 1 - Math.min(beta, 1));
          const defensiveReturn = clamp(inflationRate + 0.01, -0.01, 0.05);
          marketReturn = (record.return / 100) * beta
            + defensiveReturn * defensiveWeight
            - metrics.fee / 100;
        } else {
          marketReturn = record.return / 100;
        }
      } else {
        sourceYear = null;
      }
    } else if (state.sorrTest && t < 3) {
      marketReturn = -0.15;
    }

    marketReturn = clamp(marketReturn, -0.95, 3);

    inflationFactor *= 1 + inflationRate;
    totalReturn *= 1 + marketReturn;
    marketReturns.push(marketReturn);
    inflationRates.push(inflationRate);
    inflationFactors.push(inflationFactor);
    sourceYears.push(sourceYear);
  }

  return { marketReturns, inflationRates, inflationFactors, sourceYears, totalReturn };
}

function simulate() {
  const random = mulberry32(state.seed);
  const years = state.years;
  const simCount = state.simCount;
  const initialWithdrawal = state.initialCapital * (state.initialWithdrawalRate / 100);
  const pathsNW = emptyByStrategy(() => []);
  const pathsW = emptyByStrategy(() => []);
  const survivals = emptyByStrategy(() => new Array(years + 1).fill(0));
  const totals = emptyByStrategy(() => ({ dead: 0, finalNW: [], totalWithdrawn: [], downgradedYears: 0 }));
  const marketPaths = [];
  const auditPaths = [];
  const universePerformances = [];
  let referenceInflationFactors = null;
  strategies.forEach(({ id }) => { survivals[id][0] = simCount; });

  for (let i = 0; i < simCount; i += 1) {
    const { marketReturns, inflationRates, inflationFactors, sourceYears, totalReturn } = buildAnnualSeries(years, random);
    if (!referenceInflationFactors) referenceInflationFactors = inflationFactors;

    universePerformances.push({ idx: i, totalReturn });
    marketPaths.push(marketReturns);

    const audit = [];
    for (let t = 0; t < years; t += 1) {
      const extraCash = cashFlowAt(t);
      audit.push({
        year: t + 1,
        historicalYear: sourceYears[t],
        marketReturn: marketReturns[t] * 100,
        inflationRate: inflationRates[t] * 100,
        inflationMult: inflationFactors[t],
        extraIncome: extraCash.income,
        extraExpense: extraCash.expense,
        cape: estimateCape(t, marketReturns, inflationFactors),
        ...emptyByStrategy(() => ({}))
      });
    }

    strategies.forEach(({ id }) => {
      runStrategy(id, i, initialWithdrawal, marketReturns, inflationRates, inflationFactors, pathsNW, pathsW, survivals, totals, audit);
    });
    auditPaths.push(audit);
  }

  universePerformances.sort((a, b) => a.totalReturn - b.totalReturn);
  const medianUniverseIdx = universePerformances[Math.floor(simCount / 2)].idx;
  const chartDataNW = [];
  const chartDataW = [];
  const chartDataSurv = [];

  for (let t = 0; t <= years; t += 1) {
    const survivalRow = { year: t };
    const nwRow = { year: t, marketReturn: t < years ? marketPaths[medianUniverseIdx][t] * 100 : 0 };
    const wRow = { year: t };
    strategies.forEach(({ id }) => {
      survivalRow[id] = (survivals[id][t] / simCount) * 100;
      nwRow[id] = pathsNW[id][medianUniverseIdx][t];
      if (t > 0) wRow[id] = pathsW[id][medianUniverseIdx][t - 1];
    });
    chartDataSurv.push(survivalRow);
    chartDataNW.push(nwRow);
    if (t > 0) {
      wRow.marketReturn = marketPaths[medianUniverseIdx][t - 1] * 100;
      chartDataW.push(wRow);
    }
  }

  const stats = {};
  strategies.forEach(({ id }) => {
    const finalNWs = [...totals[id].finalNW].sort((a, b) => a - b);
    const totalWithdrawn = totals[id].totalWithdrawn;
    const cvs = pathsW[id].map((path) => {
      const realPath = path.map((w, t) => w / (t === 0 ? 1 : referenceInflationFactors[t - 1]));
      const mean = realPath.reduce((sum, value) => sum + value, 0) / years;
      if (!mean) return 0;
      const variance = realPath.reduce((sum, value) => sum + (value - mean) ** 2, 0) / years;
      return (Math.sqrt(variance) / mean) * 100;
    }).sort((a, b) => a - b);

    stats[id] = {
      successRate: ((simCount - totals[id].dead) / simCount) * 100,
      p10NW: finalNWs[Math.floor(simCount * 0.1)],
      p50NW: finalNWs[Math.floor(simCount * 0.5)],
      p90NW: finalNWs[Math.floor(simCount * 0.9)],
      avgWithdrawn: totalWithdrawn.reduce((sum, value) => sum + value, 0) / simCount,
      qolRate: 100 - (totals[id].downgradedYears / (simCount * years)) * 100,
      cvWithdrawn: cvs[Math.floor(simCount * 0.5)]
    };
  });

  const criticalYear = Math.min(state.criticalYears, years);
  const criticalStats = {};
  strategies.forEach(({ id }) => {
    const values = pathsNW[id].map((path) => path[criticalYear]).sort((a, b) => a - b);
    criticalStats[id] = {
      year: criticalYear,
      survivalRate: (survivals[id][criticalYear] / simCount) * 100,
      p10NW: values[Math.floor(simCount * 0.1)],
      p50NW: values[Math.floor(simCount * 0.5)],
      p90NW: values[Math.floor(simCount * 0.9)],
      belowHalfRate: (values.filter((value) => value < state.initialCapital * 0.5).length / simCount) * 100
    };
  });

  return {
    chartDataNW,
    chartDataW,
    chartDataSurv,
    stats,
    criticalStats,
    criticalYear,
    auditData: auditPaths[medianUniverseIdx],
    stressMatrix: buildStressTestMatrix(),
    portfolioMetrics: portfolioMetrics ?? calculatePortfolioMetrics()
  };
}

function estimateCape(t, marketReturns, inflationFactors) {
  let priceMultiple = 1;
  for (let i = 0; i <= t; i += 1) priceMultiple *= 1 + marketReturns[i];
  const realPriceMultiple = priceMultiple / inflationFactors[t];
  return clamp(state.capeBase * realPriceMultiple, 8, 45);
}

function runStrategy(id, simIndex, initialWithdrawal, marketReturns, inflationRates, inflationFactors, pathsNW, pathsW, survivals, totals, audit) {
  let nw = state.initialCapital;
  let w = 0;
  let totalW = 0;
  let dead = false;
  let dynamicRate = state.initialWithdrawalRate;
  const nwPath = [nw];
  const wPath = [];

  for (let t = 0; t < state.years; t += 1) {
    const decision = decideWithdrawal(id, t, nw, wPath, initialWithdrawal, marketReturns, inflationRates, inflationFactors, dynamicRate);
    const extraCash = cashFlowAt(t);
    const desiredWithdrawal = dead ? 0 : Math.max(0, decision.withdrawal);
    let portfolioFlow = 0;
    w = 0;
    dynamicRate = decision.nextRate ?? dynamicRate;

    if (!dead) {
      const netNeed = desiredWithdrawal + extraCash.expense - extraCash.income;
      if (netNeed >= 0) {
        portfolioFlow = Math.min(netNeed, nw);
        w = Math.min(desiredWithdrawal, Math.max(0, portfolioFlow + extraCash.income - extraCash.expense));
      } else {
        portfolioFlow = netNeed;
        w = desiredWithdrawal;
      }

      nw -= portfolioFlow;
      if (nw <= 0 && netNeed > 0) {
        nw = 0;
        dead = true;
      } else {
        nw *= 1 + marketReturns[t];
      }
    }

    const expectedRealW = t === 0 ? initialWithdrawal : initialWithdrawal * inflationFactors[t - 1];
    if (w < expectedRealW - 0.1) totals[id].downgradedYears += 1;

    totalW += w;
    nwPath.push(nw);
    wPath.push(w);
    if (!dead) survivals[id][t + 1] += 1;
    audit[t][id] = { nw, w, portfolioFlow, note: dead ? "資產耗盡" : decision.note };
  }

  if (nw <= 0) totals[id].dead += 1;
  totals[id].finalNW.push(nw);
  totals[id].totalWithdrawn.push(totalW);
  pathsNW[id][simIndex] = nwPath;
  pathsW[id][simIndex] = wPath;
}

function runSingleStrategy(id, initialWithdrawal, marketReturns, inflationRates, inflationFactors) {
  let nw = state.initialCapital;
  let dead = false;
  let exhaustedYear = null;
  let dynamicRate = state.initialWithdrawalRate;
  const wPath = [];

  for (let t = 0; t < state.years; t += 1) {
    const decision = decideWithdrawal(id, t, nw, wPath, initialWithdrawal, marketReturns, inflationRates, inflationFactors, dynamicRate);
    const extraCash = cashFlowAt(t);
    const desiredWithdrawal = dead ? 0 : Math.max(0, decision.withdrawal);
    let w = 0;
    dynamicRate = decision.nextRate ?? dynamicRate;

    if (!dead) {
      const netNeed = desiredWithdrawal + extraCash.expense - extraCash.income;
      let portfolioFlow;
      if (netNeed >= 0) {
        portfolioFlow = Math.min(netNeed, nw);
        w = Math.min(desiredWithdrawal, Math.max(0, portfolioFlow + extraCash.income - extraCash.expense));
      } else {
        portfolioFlow = netNeed;
        w = desiredWithdrawal;
      }

      nw -= portfolioFlow;
      if (nw <= 0 && netNeed > 0) {
        nw = 0;
        dead = true;
        exhaustedYear = t + 1;
      } else {
        nw *= 1 + marketReturns[t];
      }
    }

    wPath.push(w);
  }

  return { passed: nw > 0, finalNW: nw, exhaustedYear };
}

function buildStressTestMatrix() {
  const scenarios = getBearScenarios();
  const initialWithdrawal = state.initialCapital * (state.initialWithdrawalRate / 100);

  return scenarios.map((scenario, index) => {
    const random = mulberry32((state.seed + scenario.startYear * 9973 + index * 37) >>> 0);
    const { marketReturns, inflationRates, inflationFactors, sourceYears } = buildAnnualSeries(state.years, random, scenario);
    let lastHistoricalYear = null;
    sourceYears.forEach((year) => {
      if (year) lastHistoricalYear = year;
    });

    const requestedEndYear = scenario.startYear + state.years - 1;
    const historicalRange = lastHistoricalYear && lastHistoricalYear < requestedEndYear
      ? `${scenario.startYear}-${lastHistoricalYear} + 假設`
      : `${scenario.startYear}-${requestedEndYear}`;

    return {
      scenario,
      historicalRange,
      outcomes: Object.fromEntries(strategies.map(({ id }) => [
        id,
        runSingleStrategy(id, initialWithdrawal, marketReturns, inflationRates, inflationFactors)
      ]))
    };
  });
}

function decideWithdrawal(id, t, nw, wPath, initialWithdrawal, marketReturns, inflationRates, inflationFactors, currentDynamicRate) {
  const initialRate = state.initialWithdrawalRate / 100;
  if (t === 0) return { withdrawal: initialWithdrawal, note: "初始提領" };

  if (id === "baseline") {
    return { withdrawal: initialWithdrawal * inflationFactors[t - 1], note: "依通膨調整" };
  }

  if (id === "fixedAmount") {
    return { withdrawal: initialWithdrawal, note: "固定名目金額" };
  }

  if (id === "oneOverN") {
    const remainingYears = Math.max(state.years - t, 1);
    return { withdrawal: nw / remainingYears, note: `剩餘 ${remainingYears} 年攤提` };
  }

  if (id === "cape") {
    const cape = estimateCape(t - 1, marketReturns, inflationFactors);
    const adjustedRate = clamp((state.initialWithdrawalRate * state.capeBase) / cape, state.dynamicMinRate, state.dynamicMaxRate);
    return { withdrawal: nw * (adjustedRate / 100), note: `CAPE ${cape.toFixed(1)}x，提領率 ${adjustedRate.toFixed(2)}%` };
  }

  if (id === "dynamicSWR") {
    const prevReturn = marketReturns[t - 1];
    const nextRate = clamp(
      currentDynamicRate + (prevReturn >= 0 ? state.dynamicRateStep : -state.dynamicRateStep),
      state.dynamicMinRate,
      state.dynamicMaxRate
    );
    return {
      withdrawal: nw * (nextRate / 100),
      nextRate,
      note: `${prevReturn >= 0 ? "正報酬加碼" : "負報酬降檔"}，提領率 ${nextRate.toFixed(2)}%`
    };
  }

  if (id === "vpw") {
    const remainingYears = Math.max(state.years - t, 1);
    const r = activeReturnAssumptions().cagr / 100;
    const rate = r > 0 ? r / (1 - (1 + r) ** -remainingYears) : 1 / remainingYears;
    return { withdrawal: nw * rate, note: `剩餘 ${remainingYears} 年，VPW ${(rate * 100).toFixed(2)}%` };
  }

  if (id === "vanguard") {
    const expectedW = nw * initialRate;
    const prevActualW = wPath[t - 1];
    const maxW = prevActualW * (1 + state.vanCeiling / 100);
    const minW = prevActualW * (1 - state.vanFloor / 100);
    const withdrawal = clamp(expectedW, minW, maxW);
    let note = "比例自然變動";
    if (withdrawal === maxW && expectedW > maxW + 0.1) note = "觸發上限，限縮加薪";
    if (withdrawal === minW && expectedW < minW - 0.1) note = "觸發下限，保護生活費";
    return { withdrawal, note };
  }

  if (id === "guyton") {
    const prevReturn = marketReturns[t - 1];
    let nextW = wPath[t - 1];
    let note = "凍結通膨";
    if (prevReturn >= 0) {
      nextW *= 1 + inflationRates[t - 1];
      note = "隨通膨增加";
    }
    const currentWithdrawalRate = nw > 0 ? (nextW / nw) * 100 : Infinity;
    if (prevReturn < 0 && currentWithdrawalRate > state.initialWithdrawalRate * (1 + state.gkCapPreserveThresh / 100)) {
      nextW *= 1 - state.gkCapPreserveCut / 100;
      note += "，保本刪減";
    } else if (prevReturn > 0 && currentWithdrawalRate < state.initialWithdrawalRate * (1 - state.gkProsperityThresh / 100)) {
      nextW *= 1 + state.gkProsperityHike / 100;
      note = "繁榮加薪";
    }
    return { withdrawal: nextW, note };
  }

  return { withdrawal: initialWithdrawal, note: "固定提領" };
}

function controlTemplate(key, label, min, max, step, suffix) {
  const decimals = String(step).includes(".") ? String(step).split(".")[1].length : 0;
  return `
    <div class="control">
      <div class="control-head">
        <label for="${key}">${label}</label>
        <div class="number-wrap">
          <input id="${key}" data-key="${key}" data-min="${min}" data-max="${max}" data-step="${step}" data-decimals="${decimals}" type="number" min="${min}" max="${max}" step="${step}" value="${state[key]}">
          <span>${suffix}</span>
        </div>
      </div>
      <input data-range="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${state[key]}">
    </div>
  `;
}

function initControls() {
  Object.entries(controlGroups).forEach(([containerId, controls]) => {
    document.getElementById(containerId).innerHTML = controls.map((control) => controlTemplate(...control)).join("");
  });

  document.querySelectorAll("input[data-key]").forEach((input) => {
    input.addEventListener("change", () => {
      const key = input.dataset.key;
      const min = Number(input.dataset.min);
      const max = Number(input.dataset.max);
      const step = Number(input.dataset.step);
      const decimals = Number(input.dataset.decimals);
      const rounded = Math.round(clamp(Number(input.value) || state[key], min, max) / step) * step;
      state[key] = Number(rounded.toFixed(decimals));
      input.value = state[key];
      document.querySelector(`[data-range="${key}"]`).value = state[key];
      scheduleRender();
    });
  });

  document.querySelectorAll("input[data-range]").forEach((range) => {
    range.addEventListener("input", () => {
      const key = range.dataset.range;
      state[key] = Number(range.value);
      document.querySelector(`input[data-key="${key}"]`).value = state[key];
      scheduleRender();
    });
  });

  document.getElementById("sorrTest").addEventListener("change", (event) => {
    state.sorrTest = event.target.checked;
    scheduleRender();
  });
}

function syncReturnControls() {
  const usingEtf = state.allocationMode === "etf";
  const metrics = portfolioMetrics ?? calculatePortfolioMetrics();
  const values = {
    cagr: usingEtf ? metrics.cagr : state.cagr,
    volatility: usingEtf ? metrics.volatility : state.volatility
  };

  Object.entries(values).forEach(([key, value]) => {
    const numberInput = document.querySelector(`input[data-key="${key}"]`);
    const rangeInput = document.querySelector(`input[data-range="${key}"]`);
    if (!numberInput || !rangeInput) return;
    numberInput.disabled = usingEtf;
    rangeInput.disabled = usingEtf;
    numberInput.value = Number(value).toFixed(key === "cagr" ? 2 : 1);
    rangeInput.value = clamp(value, Number(rangeInput.min), Number(rangeInput.max));
    numberInput.closest(".control")?.classList.toggle("is-disabled", usingEtf);
  });
}

function renderPortfolioMetrics() {
  portfolioMetrics = calculatePortfolioMetrics();
  const metrics = portfolioMetrics;
  document.getElementById("portfolioReturn").textContent = formatPct(metrics.cagr, 2);
  document.getElementById("portfolioVolatility").textContent = formatPct(metrics.volatility, 2);
  document.getElementById("portfolioDrawdown").textContent = formatPct(metrics.maxDrawdown, 1);
  document.getElementById("portfolioFee").textContent = formatPct(metrics.fee, 3);

  const weightStatus = document.getElementById("portfolioWeightStatus");
  const weightDiff = Math.abs(metrics.totalWeight - 100);
  weightStatus.textContent = `權重合計 ${metrics.totalWeight.toFixed(1)}%`;
  weightStatus.className = weightDiff <= 0.05 ? "weight-ok" : "weight-warning";

  const sample = document.getElementById("portfolioSample");
  const generatedAt = typeof ETF_DATA_GENERATED_AT === "undefined" ? "未知" : ETF_DATA_GENERATED_AT;
  sample.textContent = metrics.months
    ? `共同樣本 ${metrics.start} 至 ${metrics.end}，${metrics.months} 個月；資料更新 ${generatedAt}。權重未滿 100% 時會自動正規化。`
    : "目前組合沒有足夠的共同歷史月份，改用各代理標的的長期統計。";
  syncReturnControls();
}

function renderEtfPortfolioRows() {
  const container = document.getElementById("etfPortfolioRows");
  const catalog = getEtfCatalog();
  const proxyMetadata = getEtfProxyMetadata();
  container.innerHTML = state.etfPortfolio.map((row, index) => {
    const etf = findEtf(row.symbol) ?? catalog[0];
    const proxy = proxyMetadata[etf?.proxy] ?? {};
    return `
      <div class="etf-portfolio-row" data-etf-index="${index}">
        <div class="etf-row-main">
          <label>
            <span class="sr-only">ETF 標的</span>
            <select data-etf-symbol="${index}">
              ${catalog.map((item) => `<option value="${item.symbol}" ${item.symbol === row.symbol ? "selected" : ""}>${item.symbol}</option>`).join("")}
            </select>
          </label>
          <label class="weight-field">
            <span>權重</span>
            <input data-etf-weight="${index}" type="number" min="0" max="100" step="0.1" value="${Number(row.weight).toFixed(1)}">
            <span>%</span>
          </label>
          <button class="icon-button" data-remove-etf="${index}" type="button" aria-label="刪除 ${etf?.symbol ?? "ETF"}" title="刪除 ETF"><i data-lucide="trash-2"></i></button>
        </div>
        <small>${etf?.category ?? ""} · 代理 ${etf?.proxy ?? "--"} · 歷史 ${formatPct(proxy.cagr ?? 0)} / 波動 ${formatPct(proxy.volatility ?? 0)}</small>
      </div>
    `;
  }).join("");

  container.querySelectorAll("select[data-etf-symbol]").forEach((select) => {
    select.addEventListener("change", () => {
      state.etfPortfolio[Number(select.dataset.etfSymbol)].symbol = select.value;
      renderEtfPortfolioRows();
      renderPortfolioMetrics();
      scheduleRender();
    });
  });
  container.querySelectorAll("input[data-etf-weight]").forEach((input) => {
    input.addEventListener("input", () => {
      const index = Number(input.dataset.etfWeight);
      state.etfPortfolio[index].weight = clamp(Number(input.value) || 0, 0, 100);
      renderPortfolioMetrics();
      scheduleRender();
    });
  });
  container.querySelectorAll("button[data-remove-etf]").forEach((button) => {
    button.addEventListener("click", () => {
      state.etfPortfolio.splice(Number(button.dataset.removeEtf), 1);
      renderEtfPortfolioRows();
      renderPortfolioMetrics();
      scheduleRender();
    });
  });
  lucide.createIcons();
}

function initAllocationControls() {
  const mode = document.getElementById("allocationMode");
  mode.value = state.allocationMode;
  mode.addEventListener("change", () => {
    state.allocationMode = mode.value;
    document.getElementById("etfPortfolioPanel").classList.toggle("hidden", state.allocationMode !== "etf");
    document.getElementById("allocationModeNote").textContent = state.allocationMode === "etf"
      ? "依持倉權重與代理標的共同歷史，計算組合年化報酬、波動與回撤。"
      : "直接使用下方的預期年化報酬與投資組合波動率。";
    syncReturnControls();
    scheduleRender();
  });

  document.getElementById("addEtf").addEventListener("click", () => {
    const used = new Set(state.etfPortfolio.map((row) => row.symbol));
    const next = getEtfCatalog().find((item) => !used.has(item.symbol)) ?? getEtfCatalog()[0];
    if (!next) return;
    state.etfPortfolio.push({ symbol: next.symbol, weight: 0 });
    renderEtfPortfolioRows();
    renderPortfolioMetrics();
  });

  document.getElementById("etfPortfolioPanel").classList.toggle("hidden", state.allocationMode !== "etf");
  document.getElementById("allocationModeNote").textContent = "依持倉權重與代理標的共同歷史，計算組合年化報酬、波動與回撤。";
  renderEtfPortfolioRows();
  renderPortfolioMetrics();
}

function renderCashFlowRows() {
  const container = document.getElementById("cashFlowRows");
  if (!state.cashFlows.length) {
    container.innerHTML = '<p class="empty-state">尚未設定額外收入或支出。</p>';
    return;
  }

  container.innerHTML = state.cashFlows.map((item) => `
    <div class="cash-flow-row" data-cash-flow-id="${item.id}">
      <div class="cash-flow-row-head">
        <select data-flow-field="type" aria-label="現金流類型">
          <option value="income" ${item.type === "income" ? "selected" : ""}>額外收入</option>
          <option value="expense" ${item.type === "expense" ? "selected" : ""}>額外支出</option>
        </select>
        <button class="icon-button" data-remove-flow="${item.id}" type="button" aria-label="刪除現金流" title="刪除現金流"><i data-lucide="trash-2"></i></button>
      </div>
      <div class="cash-flow-grid">
        <label>起始年<input data-flow-field="startYear" type="number" min="1" max="100" step="1" value="${item.startYear}"></label>
        <label>結束年<input data-flow-field="endYear" type="number" min="1" max="100" step="1" value="${item.endYear}"></label>
        <label>每年金額<input data-flow-field="amount" type="number" min="0" max="100000" step="1" value="${item.amount}"><span>萬</span></label>
        <label>年通膨率<input data-flow-field="inflation" type="number" min="-10" max="20" step="0.1" value="${item.inflation}"><span>%</span></label>
      </div>
    </div>
  `).join("");

  container.querySelectorAll("[data-flow-field]").forEach((input) => {
    input.addEventListener("change", () => {
      const row = input.closest(".cash-flow-row");
      const item = state.cashFlows.find((flow) => flow.id === Number(row.dataset.cashFlowId));
      const field = input.dataset.flowField;
      if (!item) return;
      item[field] = field === "type" ? input.value : Number(input.value) || 0;
      item.startYear = Math.max(1, Math.round(item.startYear));
      item.endYear = Math.max(item.startYear, Math.round(item.endYear));
      item.amount = Math.max(0, item.amount);
      item.inflation = clamp(item.inflation, -10, 20);
      renderCashFlowRows();
      scheduleRender();
    });
  });
  container.querySelectorAll("button[data-remove-flow]").forEach((button) => {
    button.addEventListener("click", () => {
      state.cashFlows = state.cashFlows.filter((item) => item.id !== Number(button.dataset.removeFlow));
      renderCashFlowRows();
      scheduleRender();
    });
  });
  lucide.createIcons();
}

function addCashFlow(type) {
  state.cashFlows.push({
    id: state.nextCashFlowId++,
    type,
    startYear: type === "income" ? Math.min(20, state.years) : 1,
    endYear: state.years,
    amount: type === "income" ? 30 : 50,
    inflation: type === "income" ? 0 : state.inflation
  });
  renderCashFlowRows();
  scheduleRender();
}

function initCashFlows() {
  document.getElementById("addIncome").addEventListener("click", () => addCashFlow("income"));
  document.getElementById("addExpense").addEventListener("click", () => addCashFlow("expense"));
  renderCashFlowRows();
}

function initStressScenarios() {
  const select = document.getElementById("bearScenario");
  if (!select) return;

  const options = [
    `<option value="none">一般蒙地卡羅（使用上方假設）</option>`,
    ...getBearScenarios().map((scenario) => (
      `<option value="${scenario.id}">${scenario.label}</option>`
    ))
  ];

  select.innerHTML = options.join("");
  select.value = state.stressScenario;
  select.addEventListener("change", () => {
    state.stressScenario = select.value;
    scheduleRender();
  });
}

function renderStressScenarioNote() {
  const note = document.getElementById("bearScenarioNote");
  if (!note) return;

  const scenario = selectedBearScenario();
  if (!scenario) {
    note.textContent = state.sorrTest
      ? "未選歷史熊市時，SORR 會把退休前 3 年市場報酬固定為 -15%。"
      : "選擇後會從熊市第一年起，依序套用史實市場報酬與通膨。";
    return;
  }

  const historicalYears = Object.keys(getHistoricalAnnualData()).map(Number);
  const lastHistoricalYear = Math.max(...historicalYears);
  const requestedEndYear = scenario.startYear + state.years - 1;
  const appliedEndYear = Math.min(requestedEndYear, lastHistoricalYear);
  const fallbackText = appliedEndYear < requestedEndYear
    ? `；${appliedEndYear + 1}-${requestedEndYear} 會回到上方報酬/波動/通膨假設`
    : "";
  const portfolioText = state.allocationMode === "etf"
    ? `；S&P 500 報酬會依 ETF 組合壓力係數 ${(portfolioMetrics?.stressBeta ?? 1).toFixed(2)}x 與加權費率調整`
    : "";
  note.textContent = `從 ${scenario.startYear} 年起算，套用 ${scenario.startYear}-${appliedEndYear} 年史實報酬與通膨${portfolioText}${fallbackText}。`;
}

function stressScenarioLabel() {
  const scenario = selectedBearScenario();
  if (scenario) return `壓力測試：${scenario.label}`;
  if (state.sorrTest) return "壓力測試：前 3 年 -15%";
  return "壓力測試：未啟用";
}

function initDefinitions() {
  document.getElementById("definitions").innerHTML = strategies.map((strategy) => `
    <article class="strategy-card">
      <div class="strategy-title">
        <span class="icon-tile" style="background:${strategy.color}18;color:${strategy.color}"><i data-lucide="${strategy.icon}"></i></span>
        ${strategy.name}
      </div>
      <p>${strategy.desc}</p>
      <div class="formula">
        <strong><i data-lucide="settings"></i>演算法運算邏輯：</strong>
        <ol>${strategy.steps.map((step) => `<li>${step}</li>`).join("")}</ol>
      </div>
    </article>
  `).join("");

  document.getElementById("toggleDefinitions").addEventListener("click", () => {
    const definitions = document.getElementById("definitions");
    definitions.classList.toggle("hidden");
    const hidden = definitions.classList.contains("hidden");
    document.querySelector("#toggleDefinitions span").textContent = hidden ? "展開策略計算原理" : "隱藏計算原理";
  });
}

function initTabs() {
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.activeTab = tab.dataset.tab;
      document.querySelectorAll(".tab").forEach((item) => item.classList.toggle("active", item === tab));
      document.getElementById("monteCarloView").classList.toggle("hidden", state.activeTab !== "monteCarlo");
      document.getElementById("auditView").classList.toggle("hidden", state.activeTab !== "audit");
      renderCharts();
    });
  });

  bindSegmented("trendMode", "trendMode");
  bindSegmented("auditMode", "auditMode");

  document.getElementById("reroll").addEventListener("click", () => {
    state.seed = (state.seed + 7919) >>> 0;
    scheduleRender();
  });

  document.getElementById("fullscreen").addEventListener("click", () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  });
}

function bindSegmented(elementId, stateKey) {
  document.querySelectorAll(`#${elementId} button`).forEach((button) => {
    button.addEventListener("click", () => {
      state[stateKey] = button.dataset.mode;
      document.querySelectorAll(`#${elementId} button`).forEach((item) => item.classList.toggle("active", item === button));
      renderCharts();
      if (elementId === "auditMode") renderAuditTable();
    });
  });
}

function initAuditStrategies() {
  const container = document.getElementById("auditStrategies");
  container.innerHTML = strategies.map((strategy) => `
    <button type="button" data-strategy="${strategy.id}" style="color:${strategy.id === state.auditStrategy ? strategy.color : ""}">${strategy.shortName}</button>
  `).join("");

  container.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.auditStrategy = button.dataset.strategy;
      renderAuditStrategy();
      renderAuditTable();
    });
  });
}

function scheduleRender() {
  window.clearTimeout(renderTimer);
  renderTimer = window.setTimeout(renderAll, 60);
}

function renderAll() {
  portfolioMetrics = calculatePortfolioMetrics();
  results = simulate();
  renderPortfolioMetrics();
  renderStats();
  renderCriticalTable();
  renderStressMatrix();
  renderAuditStrategy();
  renderAuditTable();
  renderCharts();
  lucide.createIcons();
}

function renderStats() {
  document.getElementById("reportYear").textContent = `(第 ${state.years} 年)`;
  document.getElementById("simCountBadge").textContent = `總模擬數: ${state.simCount.toLocaleString("zh-TW")} 次`;
  document.getElementById("stressScenarioBadge").textContent = stressScenarioLabel();
  renderStressScenarioNote();
  document.getElementById("statsTable").innerHTML = strategies.map((strategy) => {
    const stat = results.stats[strategy.id];
    return `
      <tr>
        <td><span class="strategy-name" style="color:${strategy.color}"><i data-lucide="${strategy.icon}"></i>${strategy.shortName}</span></td>
        <td class="mono" style="color:var(--emerald)">${formatPct(stat.successRate)}</td>
        <td class="mono" style="color:#2563eb">${formatPct(stat.qolRate)}</td>
        <td class="mono" style="color:#b45309">${formatPct(stat.cvWithdrawn)}</td>
        <td class="mono">${formatWan(stat.avgWithdrawn)}</td>
      </tr>
    `;
  }).join("");
}

function renderStressMatrix() {
  const head = document.getElementById("stressMatrixHead");
  const body = document.getElementById("stressMatrixBody");
  if (!head || !body) return;

  head.innerHTML = [
    "<th>熊市情境</th>",
    ...strategies.map((strategy) => (
      `<th><span class="strategy-name" style="color:${strategy.color}"><i data-lucide="${strategy.icon}"></i>${strategy.shortName}</span></th>`
    ))
  ].join("");

  body.innerHTML = results.stressMatrix.map(({ scenario, historicalRange, outcomes }) => `
    <tr>
      <td class="stress-scenario-cell">
        <strong>${scenario.label}</strong>
        <small>${historicalRange}</small>
      </td>
      ${strategies.map((strategy) => {
        const outcome = outcomes[strategy.id];
        return `
          <td>
            <span class="stress-pill ${outcome.passed ? "pass" : "fail"}">${outcome.passed ? "通過" : "歸零"}</span>
            <small class="stress-final">${outcome.passed ? formatWan(outcome.finalNW) : `第 ${outcome.exhaustedYear} 年`}</small>
          </td>
        `;
      }).join("")}
    </tr>
  `).join("");
}

function renderCriticalTable() {
  const note = document.getElementById("criticalPeriodNote");
  note.textContent = `退休前 ${results.criticalYear} 年通常最容易受到順序風險影響，以下比較第 ${results.criticalYear} 年期末資產分布。`;
  document.getElementById("criticalTable").innerHTML = strategies.map((strategy) => {
    const stat = results.criticalStats[strategy.id];
    return `
      <tr>
        <td><span class="strategy-name" style="color:${strategy.color}"><i data-lucide="${strategy.icon}"></i>${strategy.shortName}</span></td>
        <td class="mono" style="color:var(--emerald)">${formatPct(stat.survivalRate)}</td>
        <td class="mono">${formatWan(stat.p10NW)}</td>
        <td class="mono">${formatWan(stat.p50NW)}</td>
        <td class="mono">${formatWan(stat.p90NW)}</td>
        <td class="mono" style="color:${stat.belowHalfRate > 20 ? "var(--rose)" : "var(--muted)"}">${formatPct(stat.belowHalfRate)}</td>
      </tr>
    `;
  }).join("");
}

function renderAuditStrategy() {
  const strategy = strategies.find((item) => item.id === state.auditStrategy);
  document.querySelectorAll("#auditStrategies button").forEach((button) => {
    const active = button.dataset.strategy === state.auditStrategy;
    button.classList.toggle("active", active);
    button.style.color = active ? strategy.color : "";
  });
  document.getElementById("auditDescription").innerHTML = `
    <span class="icon-tile" style="background:${strategy.color}18;color:${strategy.color}"><i data-lucide="${strategy.icon}"></i></span>
    <span>${strategy.desc}</span>
  `;
}

function renderAuditTable() {
  const strategy = strategies.find((item) => item.id === state.auditStrategy);
  document.getElementById("auditTable").innerHTML = results.auditData.map((row) => {
    const data = row[state.auditStrategy];
    const noteClass = noteType(data.note);
    const returnColor = row.marketReturn < 0 ? "var(--rose)" : "var(--emerald)";
    const extraNet = row.extraIncome - row.extraExpense;
    const extraText = extraNet === 0
      ? "—"
      : `${extraNet > 0 ? "+" : "-"}${formatWan(Math.abs(extraNet))}`;
    const flowText = data.portfolioFlow === 0
      ? "—"
      : `${data.portfolioFlow > 0 ? "-" : "+"}${formatWan(Math.abs(data.portfolioFlow))}`;
    return `
      <tr style="${data.nw <= 0 ? "background:#fff1f2;color:#94a3b8" : ""}">
        <td class="mono">第 ${row.year} 年</td>
        <td class="mono">${row.historicalYear ?? "模擬"}</td>
        <td class="mono">${row.inflationRate > 0 ? "+" : ""}${formatPct(row.inflationRate)}</td>
        <td class="mono" style="color:${returnColor}">${row.marketReturn > 0 ? "+" : ""}${formatPct(row.marketReturn)}</td>
        <td class="mono">${row.inflationMult.toFixed(2)}x</td>
        <td class="mono" style="color:${extraNet >= 0 ? "var(--emerald)" : "var(--rose)"}">${extraText}</td>
        <td class="mono" style="color:${data.nw <= 0 ? "#94a3b8" : strategy.color}">${formatWan(data.w)}</td>
        <td class="mono" style="color:${data.portfolioFlow <= 0 ? "var(--emerald)" : "var(--rose)"}">${flowText}</td>
        <td class="mono">${formatWan(data.nw)}</td>
        <td><span class="note ${noteClass}">${data.note}</span></td>
      </tr>
    `;
  }).join("");
}

function noteType(note) {
  if (note.includes("保本") || note.includes("耗盡") || note.includes("負報酬")) return "warn";
  if (note.includes("繁榮") || note.includes("正報酬") || note.includes("上限")) return "good";
  if (note.includes("凍結") || note.includes("下限") || note.includes("CAPE")) return "freeze";
  return "neutral";
}

function chartDatasets(data, axis = "y") {
  return strategies.map((strategy) => ({
    label: strategy.shortName,
    data: data.map((row) => row[strategy.id]),
    borderColor: strategy.color,
    backgroundColor: strategy.color,
    tension: 0.28,
    borderWidth: 2.2,
    pointRadius: 0,
    yAxisID: axis,
    hidden: chartHiddenByDefault.has(strategy.id)
  }));
}

function renderCharts() {
  if (!results) return;
  renderSummaryChart();
  renderTrendChart();
  renderCriticalChart();
  renderAuditChart();
}

function renderSummaryChart() {
  const labels = ["資金存活率", "預期生活品質佔比", "提領變異係數"];
  const datasets = strategies.map((strategy) => ({
    label: strategy.shortName,
    data: [
      results.stats[strategy.id].successRate,
      results.stats[strategy.id].qolRate,
      results.stats[strategy.id].cvWithdrawn
    ],
    backgroundColor: strategy.color,
    borderRadius: 5,
    maxBarThickness: 28,
    hidden: chartHiddenByDefault.has(strategy.id)
  }));
  charts.summary = upsertChart(charts.summary, "summaryChart", {
    type: "bar",
    data: { labels, datasets },
    options: commonChartOptions({ percent: true, max: 100 })
  });
}

function renderTrendChart() {
  const mode = state.trendMode;
  const data = mode === "survival" ? results.chartDataSurv : mode === "withdrawal" ? results.chartDataW : results.chartDataNW;
  charts.trend = upsertChart(charts.trend, "trendChart", {
    type: "line",
    data: {
      labels: data.map((row) => `第 ${row.year} 年`),
      datasets: chartDatasets(data)
    },
    options: commonChartOptions({ percent: mode === "survival" })
  });
}

function renderCriticalChart() {
  const datasets = strategies.map((strategy) => {
    const stat = results.criticalStats[strategy.id];
    return {
      label: strategy.shortName,
      data: [stat.p10NW, stat.p50NW, stat.p90NW],
      backgroundColor: strategy.color,
      borderRadius: 4,
      maxBarThickness: 30,
      hidden: chartHiddenByDefault.has(strategy.id)
    };
  });
  charts.critical = upsertChart(charts.critical, "criticalChart", {
    type: "bar",
    data: { labels: ["P10 悲觀", "P50 中位", "P90 樂觀"], datasets },
    options: commonChartOptions({})
  });
}

function renderAuditChart() {
  const data = results.auditData.map((row) => {
    const item = { year: row.year, marketReturn: row.marketReturn };
    strategies.forEach(({ id }) => {
      item[id] = state.auditMode === "netWorth" ? row[id].nw : row[id].w;
    });
    return item;
  });

  const datasets = [
    {
      label: "市場報酬",
      type: "bar",
      data: data.map((row) => row.marketReturn),
      backgroundColor: "rgba(203, 213, 225, 0.65)",
      yAxisID: "y1",
      borderRadius: 3,
      maxBarThickness: 18
    },
    ...chartDatasets(data, "y")
  ];

  charts.audit = upsertChart(charts.audit, "auditChart", {
    type: "line",
    data: { labels: data.map((row) => `第 ${row.year} 年`), datasets },
    options: {
      ...commonChartOptions({}),
      scales: {
        x: { grid: { display: false }, ticks: { color: "#64748b", maxRotation: 0, autoSkip: true } },
        y: {
          position: "left",
          grid: { color: "#f1f5f9" },
          ticks: { color: "#64748b", callback: (value) => `${Number(value).toLocaleString("zh-TW")}萬` }
        },
        y1: {
          position: "right",
          grid: { drawOnChartArea: false },
          ticks: { color: "#94a3b8", callback: (value) => `${value}%` }
        }
      }
    }
  });
}

function commonChartOptions({ percent = false, max = undefined } = {}) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: {
        position: "top",
        labels: { usePointStyle: true, boxWidth: 8, boxHeight: 8, font: { weight: "700" } }
      },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const value = Number(ctx.raw);
            const text = percent || ctx.dataset.yAxisID === "y1" ? formatPct(value) : formatWan(value);
            return `${ctx.dataset.label}: ${text}`;
          }
        }
      }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: "#64748b", maxRotation: 0, autoSkip: true } },
      y: {
        beginAtZero: true,
        max,
        grid: { color: "#f1f5f9" },
        ticks: {
          color: "#64748b",
          callback: (value) => percent ? `${value}%` : `${Number(value).toLocaleString("zh-TW")}萬`
        }
      }
    }
  };
}

function upsertChart(existing, canvasId, config) {
  if (existing) existing.destroy();
  return new Chart(document.getElementById(canvasId), config);
}

function init() {
  initDefinitions();
  initControls();
  initAllocationControls();
  initCashFlows();
  initStressScenarios();
  initTabs();
  initAuditStrategies();
  renderAll();
}

document.addEventListener("DOMContentLoaded", init);
