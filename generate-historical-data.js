const fs = require('fs');
function strip(s){return s.replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();}
const nyu = fs.readFileSync('nyu.html','utf8');
const returns = {};
for (const m of nyu.matchAll(/<tr[\s\S]*?<\/tr>/gi)) {
  const cells = [...m[0].matchAll(/<td[\s\S]*?<\/td>/gi)].map(x => strip(x[0]));
  if (cells.length > 2 && /^\d{4}$/.test(cells[0])) {
    const year = Number(cells[0]);
    const value = Number.parseFloat(cells[1].replace('%','').replace(',',''));
    if (year >= 1929 && year <= 2024 && Number.isFinite(value)) returns[year] = value;
  }
}
const cpi = fs.readFileSync('cpi.html','utf8');
const inflation = {};
for (const m of cpi.matchAll(/<tr[\s\S]*?<\/tr>/gi)) {
  const cells = [...m[0].matchAll(/<td[\s\S]*?<\/td>/gi)].map(x => strip(x[0]));
  if (cells.length >= 3 && /^\d{4}$/.test(cells[0])) {
    const year = Number(cells[0]);
    const value = Number.parseFloat(cells[2].replace('%','').replace('−','-').replace(',',''));
    if (year >= 1929 && year <= 2024 && Number.isFinite(value)) inflation[year] = value;
  }
}
const years = Object.keys(returns).map(Number).filter(y => inflation[y] !== undefined).sort((a,b)=>a-b);
const annual = Object.fromEntries(years.map(y => [y, { return: Number(returns[y].toFixed(2)), inflation: Number(inflation[y].toFixed(2)) }]));
const scenarios = [
  { id: 'bear-1929', startYear: 1929, label: '1929 大蕭條初段' },
  { id: 'bear-1930', startYear: 1930, label: '1930 大蕭條續跌' },
  { id: 'bear-1931', startYear: 1931, label: '1931 大蕭條深跌' },
  { id: 'bear-1932', startYear: 1932, label: '1932 大蕭條尾段' },
  { id: 'bear-1933', startYear: 1933, label: '1933 復甦前震盪' },
  { id: 'bear-1934', startYear: 1934, label: '1934 新政後回落' },
  { id: 'bear-1937', startYear: 1937, label: '1937-1938 衰退熊市' },
  { id: 'bear-1938', startYear: 1938, label: '1938 戰前波動' },
  { id: 'bear-1939', startYear: 1939, label: '1939 二戰初期' },
  { id: 'bear-1940', startYear: 1940, label: '1940 二戰熊市' },
  { id: 'bear-1946', startYear: 1946, label: '1946 戰後調整' },
  { id: 'bear-1948', startYear: 1948, label: '1948 戰後衰退' },
  { id: 'bear-1956', startYear: 1956, label: '1956-1957 熊市' },
  { id: 'bear-1961', startYear: 1961, label: '1961-1962 熊市' },
  { id: 'bear-1966', startYear: 1966, label: '1966 信貸緊縮' },
  { id: 'bear-1968', startYear: 1968, label: '1968-1970 熊市' },
  { id: 'bear-1973', startYear: 1973, label: '1973-1974 停滯通膨' },
  { id: 'bear-1980', startYear: 1980, label: '1980-1982 高通膨升息' },
  { id: 'bear-1987', startYear: 1987, label: '1987 黑色星期一' },
  { id: 'bear-2000', startYear: 2000, label: '2000 網路泡沫' },
  { id: 'bear-2002', startYear: 2002, label: '2002 網路泡沫尾段' },
  { id: 'bear-2007', startYear: 2007, label: '2007 金融海嘯' },
  { id: 'bear-2009', startYear: 2009, label: '2009 金融海嘯低點年' },
  { id: 'bear-2020', startYear: 2020, label: '2020 COVID 熊市' },
  { id: 'bear-2022', startYear: 2022, label: '2022 升息熊市' }
];
const out = `// Historical annual data used by the bear-market stress-test selector.\n// Equity returns: NYU Stern / Aswath Damodaran, S&P 500 annual total return, includes dividends.\n// Inflation: Federal Reserve Bank of Minneapolis CPI annual percent change.\nconst HISTORICAL_ANNUAL_DATA = ${JSON.stringify(annual, null, 2)};\n\nconst BEAR_MARKET_SCENARIOS = ${JSON.stringify(scenarios, null, 2)};\n`;
fs.writeFileSync('historical-data.js', out, 'utf8');
console.log(`wrote historical-data.js with ${years.length} years, ${scenarios.length} scenarios`);
