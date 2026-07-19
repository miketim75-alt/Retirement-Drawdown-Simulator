# ETF 投資組合資料與代理方法

## 計算方式

- 歷史價格使用 Yahoo Finance 月頻 Adjusted Close。Yahoo 說明此欄位會調整股票分割與現金股利，因此可用於近似含息總報酬。
- 排除尚未結束的當月，以相鄰月底價格計算月報酬。
- Yahoo 的 0050 舊資料在 2014 年分界未完整回溯 4 比 1 分割；產生器會將 2014 年前價格按 0.25 重整，移除非市場造成的斷點。
- 投資組合報酬採使用者權重加總；所有標的使用共同有資料的月份。
- 年化報酬採幾何複利，年化波動採月報酬樣本標準差乘以 `sqrt(12)`。
- ETF 與代理標的費率不同時，月報酬會扣除兩者費率差。畫面另顯示投資組合加權費率。
- 這些統計描述歷史樣本，不是未來報酬保證。

Yahoo Finance 對 Adjusted Close 的定義：
https://help.yahoo.com/kb/SLN28256.html

## 預設投資組合

預設權重讀取自 `F:\OneDrive\文件\股票倉位管理\portfolio.db` 的啟用持倉：0050 10%、VWRA.L 28%、IBIT 3%、CBU7.L 4.3%、IB01.L 7.5%、00864B 1.2%、ETHW 1.5%、00646 12.5%、BOXX 1.2%、00865B 15.5%、00662 6.2%、00670L 9.1%。合計 100%。

「小台指」屬期貨曝險，不納入 ETF 現貨投資組合模式；使用者仍可在畫面調整、刪除或新增 ETF 權重。

## 標的與歷史代理

| ETF | 歷史代理 | 理由 |
| --- | --- | --- |
| 0050 | 0050.TW | 使用 ETF 本身的長期歷史 |
| VWRA.L | VT | 全球股票長期代理，補足 VWRA 2019 年以前資料 |
| IBIT | BTC-USD | IBIT 2024 年才成立，使用比特幣現貨歷史 |
| CBU7.L | IEI | 同為美國 3-7 年期公債 |
| IB01.L | SHV | 同為美國超短期公債 |
| 00864B | SHV | 追蹤美國政府 0-1 年期債券 |
| ETHW | ETH-USD | ETHW 2024 年才成立，使用以太幣現貨歷史 |
| 00646 | SPY | 同為 S&P 500 大型股曝險 |
| BOXX | BIL | BOXX 2022 年才成立，以 1-3 月期國庫券近似其低波動短期工具特性 |
| 00865B | SHV | 美國短期公債代理 |
| 00662 | QQQ | 同為 NASDAQ-100 曝險 |
| 00670L | QLD | 同為 NASDAQ-100 每日正向兩倍曝險，可保留槓桿耗損特性 |

## 官方產品資料

- 0050：https://www.yuantafunds.com/active/ETF0050/index.html?spilt=1
- VWRA：https://www.vanguard.co.uk/professional/product/etf/equity/9679/ftse-all-world-ucits-etf-usd-
- IBIT：https://www.ishares.com/us/products/333011/ishares-bitcoin-trustIBIT
- CBU7：https://www.ishares.com/uk/individual/en/products/253744/ishares-usd-government-bond-37-ucits-etf-acc-fund
- IB01：https://www.ishares.com/uk/individual/en/products/307243/ishares-treasury-bond-0-1yr-ucits-etf
- 00864B：https://wwwov.tpex.org.tw/web/etf/etf_specification_bond_detail.php?code=00864B&l=zh-tw
- ETHW：https://bitwiseinvestments.com/newsroom/the-bitwise-ethereum-etf-ethw-set-to-launch-on-the-nyse
- 00646：https://www.yuantafunds.com/myfund/information/1129
- BOXX：https://funds.alphaarchitect.com/boxetf/
- 00865B：https://www.cathaysite.com.tw/ETF/detail/ECB
- 00662、00670L：https://www.fubon.com/asset-management/fund/info/by_nav

## 限制

- 代理 ETF 與原 ETF 的追蹤誤差、幣別、稅務與交易成本不完全相同。
- 加密資產的共同樣本始於 2017 年，會縮短整體估計期間並提高估計誤差。
- 正向兩倍 ETF 是每日槓桿，長期結果受波動耗損影響，不能直接以兩倍年報酬取代。
- 熊市逐年回放仍以既有 S&P 500 總報酬與 CPI 年資料為基準；ETF 模式會依投資組合相對風險調整衝擊幅度，而非宣稱每檔 ETF 在 1929 年已有真實價格。
