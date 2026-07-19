// Historical annual data used by the bear-market stress-test selector.
// Equity returns: NYU Stern / Aswath Damodaran, S&P 500 annual total return, includes dividends.
// Inflation: Federal Reserve Bank of Minneapolis CPI annual percent change.
const HISTORICAL_ANNUAL_DATA = {
  "1929": {
    "return": -8.3,
    "inflation": 0
  },
  "1930": {
    "return": -25.12,
    "inflation": -2.7
  },
  "1931": {
    "return": -43.84,
    "inflation": -8.9
  },
  "1932": {
    "return": -8.64,
    "inflation": -10.3
  },
  "1933": {
    "return": 49.98,
    "inflation": -5.2
  },
  "1934": {
    "return": -1.19,
    "inflation": 3.5
  },
  "1935": {
    "return": 46.74,
    "inflation": 2.6
  },
  "1936": {
    "return": 31.94,
    "inflation": 1
  },
  "1937": {
    "return": -35.34,
    "inflation": 3.7
  },
  "1938": {
    "return": 29.28,
    "inflation": -2
  },
  "1939": {
    "return": -1.1,
    "inflation": -1.3
  },
  "1940": {
    "return": -10.67,
    "inflation": 0.7
  },
  "1941": {
    "return": -12.77,
    "inflation": 5.1
  },
  "1942": {
    "return": 19.17,
    "inflation": 10.9
  },
  "1943": {
    "return": 25.06,
    "inflation": 6
  },
  "1944": {
    "return": 19.03,
    "inflation": 1.6
  },
  "1945": {
    "return": 35.82,
    "inflation": 2.3
  },
  "1946": {
    "return": -8.43,
    "inflation": 8.5
  },
  "1947": {
    "return": 5.2,
    "inflation": 14.4
  },
  "1948": {
    "return": 5.7,
    "inflation": 7.7
  },
  "1949": {
    "return": 18.3,
    "inflation": -1
  },
  "1950": {
    "return": 30.81,
    "inflation": 1.1
  },
  "1951": {
    "return": 23.68,
    "inflation": 7.9
  },
  "1952": {
    "return": 18.15,
    "inflation": 2.3
  },
  "1953": {
    "return": -1.21,
    "inflation": 0.8
  },
  "1954": {
    "return": 52.56,
    "inflation": 0.3
  },
  "1955": {
    "return": 32.6,
    "inflation": -0.3
  },
  "1956": {
    "return": 7.44,
    "inflation": 1.5
  },
  "1957": {
    "return": -10.46,
    "inflation": 3.3
  },
  "1958": {
    "return": 43.72,
    "inflation": 2.7
  },
  "1959": {
    "return": 12.06,
    "inflation": 1.08
  },
  "1960": {
    "return": 0.34,
    "inflation": 1.5
  },
  "1961": {
    "return": 26.64,
    "inflation": 1.1
  },
  "1962": {
    "return": -8.81,
    "inflation": 1.2
  },
  "1963": {
    "return": 22.61,
    "inflation": 1.2
  },
  "1964": {
    "return": 16.42,
    "inflation": 1.3
  },
  "1965": {
    "return": 12.4,
    "inflation": 1.6
  },
  "1966": {
    "return": -9.97,
    "inflation": 3
  },
  "1967": {
    "return": 23.8,
    "inflation": 2.8
  },
  "1968": {
    "return": 10.81,
    "inflation": 4.3
  },
  "1969": {
    "return": -8.24,
    "inflation": 5.5
  },
  "1970": {
    "return": 3.56,
    "inflation": 5.8
  },
  "1971": {
    "return": 14.22,
    "inflation": 4.3
  },
  "1972": {
    "return": 18.76,
    "inflation": 3.3
  },
  "1973": {
    "return": -14.31,
    "inflation": 6.2
  },
  "1974": {
    "return": -25.9,
    "inflation": 11.1
  },
  "1975": {
    "return": 37,
    "inflation": 9.1
  },
  "1976": {
    "return": 23.83,
    "inflation": 5.7
  },
  "1977": {
    "return": -6.98,
    "inflation": 6.5
  },
  "1978": {
    "return": 6.51,
    "inflation": 7.6
  },
  "1979": {
    "return": 18.52,
    "inflation": 11.3
  },
  "1980": {
    "return": 31.74,
    "inflation": 13.5
  },
  "1981": {
    "return": -4.7,
    "inflation": 10.3
  },
  "1982": {
    "return": 20.42,
    "inflation": 6.1
  },
  "1983": {
    "return": 22.34,
    "inflation": 3.2
  },
  "1984": {
    "return": 6.15,
    "inflation": 4.3
  },
  "1985": {
    "return": 31.24,
    "inflation": 3.5
  },
  "1986": {
    "return": 18.49,
    "inflation": 1.9
  },
  "1987": {
    "return": 5.81,
    "inflation": 3.7
  },
  "1988": {
    "return": 16.54,
    "inflation": 4.1
  },
  "1989": {
    "return": 31.48,
    "inflation": 4.8
  },
  "1990": {
    "return": -3.06,
    "inflation": 5.4
  },
  "1991": {
    "return": 30.23,
    "inflation": 4.2
  },
  "1992": {
    "return": 7.49,
    "inflation": 3
  },
  "1993": {
    "return": 9.97,
    "inflation": 3
  },
  "1994": {
    "return": 1.33,
    "inflation": 2.6
  },
  "1995": {
    "return": 37.2,
    "inflation": 2.8
  },
  "1996": {
    "return": 22.68,
    "inflation": 2.9
  },
  "1997": {
    "return": 33.1,
    "inflation": 2.3
  },
  "1998": {
    "return": 28.34,
    "inflation": 1.6
  },
  "1999": {
    "return": 20.89,
    "inflation": 2.2
  },
  "2000": {
    "return": -9.03,
    "inflation": 3.4
  },
  "2001": {
    "return": -11.85,
    "inflation": 2.8
  },
  "2002": {
    "return": -21.97,
    "inflation": 1.6
  },
  "2003": {
    "return": 28.36,
    "inflation": 2.3
  },
  "2004": {
    "return": 10.74,
    "inflation": 2.7
  },
  "2005": {
    "return": 4.83,
    "inflation": 3.4
  },
  "2006": {
    "return": 15.61,
    "inflation": 3.2
  },
  "2007": {
    "return": 5.48,
    "inflation": 2.9
  },
  "2008": {
    "return": -36.55,
    "inflation": 3.8
  },
  "2009": {
    "return": 25.94,
    "inflation": -0.4
  },
  "2010": {
    "return": 14.82,
    "inflation": 1.6
  },
  "2011": {
    "return": 2.1,
    "inflation": 3.2
  },
  "2012": {
    "return": 15.89,
    "inflation": 2.1
  },
  "2013": {
    "return": 32.15,
    "inflation": 1.5
  },
  "2014": {
    "return": 13.52,
    "inflation": 1.6
  },
  "2015": {
    "return": 1.38,
    "inflation": 0.1
  },
  "2016": {
    "return": 11.77,
    "inflation": 1.3
  },
  "2017": {
    "return": 21.61,
    "inflation": 2.1
  },
  "2018": {
    "return": -4.23,
    "inflation": 2.4
  },
  "2019": {
    "return": 31.21,
    "inflation": 1.8
  },
  "2020": {
    "return": 18.02,
    "inflation": 1.2
  },
  "2021": {
    "return": 28.47,
    "inflation": 4.7
  },
  "2022": {
    "return": -18.04,
    "inflation": 8
  },
  "2023": {
    "return": 26.06,
    "inflation": 4.1
  },
  "2024": {
    "return": 24.88,
    "inflation": 2.9
  }
};

const BEAR_MARKET_SCENARIOS = [
  {
    "id": "bear-1929",
    "startYear": 1929,
    "label": "1929 大蕭條初段"
  },
  {
    "id": "bear-1930",
    "startYear": 1930,
    "label": "1930 大蕭條續跌"
  },
  {
    "id": "bear-1931",
    "startYear": 1931,
    "label": "1931 大蕭條深跌"
  },
  {
    "id": "bear-1932",
    "startYear": 1932,
    "label": "1932 大蕭條尾段"
  },
  {
    "id": "bear-1933",
    "startYear": 1933,
    "label": "1933 復甦前震盪"
  },
  {
    "id": "bear-1934",
    "startYear": 1934,
    "label": "1934 新政後回落"
  },
  {
    "id": "bear-1937",
    "startYear": 1937,
    "label": "1937-1938 衰退熊市"
  },
  {
    "id": "bear-1938",
    "startYear": 1938,
    "label": "1938 戰前波動"
  },
  {
    "id": "bear-1939",
    "startYear": 1939,
    "label": "1939 二戰初期"
  },
  {
    "id": "bear-1940",
    "startYear": 1940,
    "label": "1940 二戰熊市"
  },
  {
    "id": "bear-1946",
    "startYear": 1946,
    "label": "1946 戰後調整"
  },
  {
    "id": "bear-1948",
    "startYear": 1948,
    "label": "1948 戰後衰退"
  },
  {
    "id": "bear-1956",
    "startYear": 1956,
    "label": "1956-1957 熊市"
  },
  {
    "id": "bear-1961",
    "startYear": 1961,
    "label": "1961-1962 熊市"
  },
  {
    "id": "bear-1966",
    "startYear": 1966,
    "label": "1966 信貸緊縮"
  },
  {
    "id": "bear-1968",
    "startYear": 1968,
    "label": "1968-1970 熊市"
  },
  {
    "id": "bear-1973",
    "startYear": 1973,
    "label": "1973-1974 停滯通膨"
  },
  {
    "id": "bear-1980",
    "startYear": 1980,
    "label": "1980-1982 高通膨升息"
  },
  {
    "id": "bear-1987",
    "startYear": 1987,
    "label": "1987 黑色星期一"
  },
  {
    "id": "bear-2000",
    "startYear": 2000,
    "label": "2000 網路泡沫"
  },
  {
    "id": "bear-2002",
    "startYear": 2002,
    "label": "2002 網路泡沫尾段"
  },
  {
    "id": "bear-2007",
    "startYear": 2007,
    "label": "2007 金融海嘯"
  },
  {
    "id": "bear-2009",
    "startYear": 2009,
    "label": "2009 金融海嘯低點年"
  },
  {
    "id": "bear-2020",
    "startYear": 2020,
    "label": "2020 COVID 熊市"
  },
  {
    "id": "bear-2022",
    "startYear": 2022,
    "label": "2022 升息熊市"
  }
];
