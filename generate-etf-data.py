from __future__ import annotations

import json
import math
import statistics
import time
import urllib.parse
import urllib.request
from datetime import UTC, datetime
from pathlib import Path


ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "etf-data.js"
USER_AGENT = "RetirementDrawdownSimulator/1.0"


PROXIES = {
    "0050.TW": {"name": "元大台灣50", "fee": 0.32},
    "VT": {"name": "Vanguard Total World Stock ETF", "fee": 0.06},
    "BTC-USD": {"name": "Bitcoin USD", "fee": 0.00},
    "IEI": {"name": "iShares 3-7 Year Treasury Bond ETF", "fee": 0.15},
    "SHV": {"name": "iShares Short Treasury Bond ETF", "fee": 0.15},
    "ETH-USD": {"name": "Ethereum USD", "fee": 0.00},
    "SPY": {"name": "SPDR S&P 500 ETF Trust", "fee": 0.0945},
    "BIL": {"name": "SPDR Bloomberg 1-3 Month T-Bill ETF", "fee": 0.1353},
    "QQQ": {"name": "Invesco QQQ Trust", "fee": 0.20},
    "QLD": {"name": "ProShares Ultra QQQ", "fee": 0.95},
}

# Yahoo applies the 0050 4-for-1 split only from 2014 onward. Rebase the
# earlier segment so the 2013/2014 boundary does not become a false crash.
PRICE_NORMALIZATIONS = {"0050.TW": [("2014-01", 0.25)]}


ETF_CATALOG = [
    {
        "symbol": "0050",
        "name": "元大台灣50",
        "category": "台灣大型股",
        "proxy": "0050.TW",
        "fee": 0.32,
        "source": "https://www.yuantafunds.com/active/ETF0050/index.html?spilt=1",
    },
    {
        "symbol": "VWRA.L",
        "name": "Vanguard FTSE All-World UCITS ETF",
        "category": "全球股票",
        "proxy": "VT",
        "fee": 0.22,
        "source": "https://www.vanguard.co.uk/professional/product/etf/equity/9679/ftse-all-world-ucits-etf-usd-",
    },
    {
        "symbol": "IBIT",
        "name": "iShares Bitcoin Trust ETF",
        "category": "比特幣",
        "proxy": "BTC-USD",
        "fee": 0.25,
        "source": "https://www.ishares.com/us/products/333011/ishares-bitcoin-trustIBIT",
    },
    {
        "symbol": "CBU7.L",
        "name": "iShares $ Treasury Bond 3-7yr UCITS ETF",
        "category": "美國中期公債",
        "proxy": "IEI",
        "fee": 0.07,
        "source": "https://www.ishares.com/uk/individual/en/products/253744/ishares-usd-government-bond-37-ucits-etf-acc-fund",
    },
    {
        "symbol": "IB01.L",
        "name": "iShares $ Treasury Bond 0-1yr UCITS ETF",
        "category": "美國短期公債",
        "proxy": "SHV",
        "fee": 0.07,
        "source": "https://www.ishares.com/uk/individual/en/products/307243/ishares-treasury-bond-0-1yr-ucits-etf",
    },
    {
        "symbol": "00864B",
        "name": "中信美國公債0-1",
        "category": "美國短期公債",
        "proxy": "SHV",
        "fee": 0.15,
        "source": "https://wwwov.tpex.org.tw/web/etf/etf_specification_bond_detail.php?code=00864B&l=zh-tw",
    },
    {
        "symbol": "ETHW",
        "name": "Bitwise Ethereum ETF",
        "category": "以太幣",
        "proxy": "ETH-USD",
        "fee": 0.20,
        "source": "https://bitwiseinvestments.com/newsroom/the-bitwise-ethereum-etf-ethw-set-to-launch-on-the-nyse",
    },
    {
        "symbol": "00646",
        "name": "元大S&P500",
        "category": "美國大型股",
        "proxy": "SPY",
        "fee": 0.46,
        "source": "https://www.yuantafunds.com/myfund/information/1129",
    },
    {
        "symbol": "BOXX",
        "name": "Alpha Architect 1-3 Month Box ETF",
        "category": "美元短期工具",
        "proxy": "BIL",
        "fee": 0.1949,
        "source": "https://funds.alphaarchitect.com/boxetf/",
    },
    {
        "symbol": "00865B",
        "name": "國泰US短期公債",
        "category": "美國短期公債",
        "proxy": "SHV",
        "fee": 0.12,
        "source": "https://www.cathaysite.com.tw/ETF/detail/ECB",
    },
    {
        "symbol": "00662",
        "name": "富邦NASDAQ",
        "category": "NASDAQ-100",
        "proxy": "QQQ",
        "fee": 0.46,
        "source": "https://www.fubon.com/asset-management/ph/NASDAQ00662/index.html",
    },
    {
        "symbol": "00670L",
        "name": "富邦NASDAQ正2",
        "category": "NASDAQ-100單日正2",
        "proxy": "QLD",
        "fee": 1.00,
        "source": "https://www.fubon.com/asset-management/fund/info/by_nav",
    },
]


DEFAULT_PORTFOLIO = [
    {"symbol": "0050", "weight": 10.0},
    {"symbol": "VWRA.L", "weight": 28.0},
    {"symbol": "IBIT", "weight": 3.0},
    {"symbol": "CBU7.L", "weight": 4.3},
    {"symbol": "IB01.L", "weight": 7.5},
    {"symbol": "00864B", "weight": 1.2},
    {"symbol": "ETHW", "weight": 1.5},
    {"symbol": "00646", "weight": 12.5},
    {"symbol": "BOXX", "weight": 1.2},
    {"symbol": "00865B", "weight": 15.5},
    {"symbol": "00662", "weight": 6.2},
    {"symbol": "00670L", "weight": 9.1},
]


def yahoo_monthly_adjusted_close(symbol: str) -> list[tuple[str, float]]:
    params = urllib.parse.urlencode(
        {
            "period1": 0,
            "period2": int(time.time()) + 86_400,
            "interval": "1d",
            "events": "div,splits",
            "includeAdjustedClose": "true",
        }
    )
    encoded = urllib.parse.quote(symbol, safe="")
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/{encoded}?{params}"
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=30) as response:
        payload = json.load(response)

    result = payload["chart"]["result"][0]
    timestamps = result["timestamp"]
    adjusted = result.get("indicators", {}).get("adjclose", [{}])[0].get("adjclose")
    if not adjusted:
        adjusted = result["indicators"]["quote"][0]["close"]

    current_month = datetime.now(UTC).strftime("%Y-%m")
    # Daily data is grouped locally because Yahoo's pre-aggregated monthly
    # endpoint can place split adjustments on the wrong side of a month.
    prices: dict[str, float] = {}
    for timestamp, value in zip(timestamps, adjusted, strict=True):
        if value is None or not math.isfinite(value) or value <= 0:
            continue
        month = datetime.fromtimestamp(timestamp, UTC).strftime("%Y-%m")
        if month == current_month:
            continue
        normalized = float(value)
        for cutoff, factor in PRICE_NORMALIZATIONS.get(symbol, []):
            if month < cutoff:
                normalized *= factor
        prices[month] = normalized
    return sorted(prices.items())


def monthly_returns(prices: list[tuple[str, float]]) -> dict[str, float]:
    returns: dict[str, float] = {}
    for index in range(1, len(prices)):
        month, price = prices[index]
        previous_price = prices[index - 1][1]
        change = price / previous_price - 1
        if math.isfinite(change) and change > -1:
            returns[month] = round(change, 7)
    return returns


def annualized_stats(returns: dict[str, float]) -> dict[str, float | str | int]:
    values = list(returns.values())
    compounded = math.prod(1 + value for value in values)
    cagr = compounded ** (12 / len(values)) - 1
    volatility = statistics.stdev(values) * math.sqrt(12) if len(values) > 1 else 0
    return {
        "start": next(iter(returns)),
        "end": next(reversed(returns)),
        "months": len(values),
        "cagr": round(cagr * 100, 2),
        "volatility": round(volatility * 100, 2),
    }


def main() -> None:
    series: dict[str, dict[str, float]] = {}
    proxy_metadata: dict[str, dict[str, object]] = {}

    for symbol, metadata in PROXIES.items():
        returns = monthly_returns(yahoo_monthly_adjusted_close(symbol))
        if len(returns) < 24:
            raise RuntimeError(f"{symbol} only returned {len(returns)} monthly observations")
        series[symbol] = returns
        proxy_metadata[symbol] = {**metadata, **annualized_stats(returns)}
        print(f"{symbol}: {len(returns)} months")

    output = "\n".join(
        [
            "// Generated by generate-etf-data.py. Do not hand-edit the return series.",
            "// Prices are Yahoo Finance monthly adjusted closes; the current partial month is excluded.",
            f"const ETF_DATA_GENERATED_AT = {json.dumps(datetime.now(UTC).date().isoformat())};",
            f"const ETF_PROXY_METADATA = {json.dumps(proxy_metadata, ensure_ascii=False, separators=(',', ':'))};",
            f"const ETF_MONTHLY_RETURNS = {json.dumps(series, ensure_ascii=False, separators=(',', ':'))};",
            f"const ETF_CATALOG = {json.dumps(ETF_CATALOG, ensure_ascii=False, separators=(',', ':'))};",
            f"const DEFAULT_ETF_PORTFOLIO = {json.dumps(DEFAULT_PORTFOLIO, ensure_ascii=False, separators=(',', ':'))};",
            "",
        ]
    )
    OUTPUT.write_text(output, encoding="utf-8")
    print(f"Wrote {OUTPUT}")


if __name__ == "__main__":
    main()
