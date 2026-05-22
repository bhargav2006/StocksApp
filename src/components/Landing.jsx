import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Landing.css";
import QuoteChart from "./QuoteChart.jsx";

const API_KEY = "d2dl781r01qi5pq6649gd2dl781r01qi5pq664a0";
const DEFAULT_STOCKS = [
  "AAPL",
  "TSLA",
  "MSFT",
  "AMZN",
  "META",
  "GOOGL",
  "NFLX",
  "NVDA",
  "AMD",
  "INTC",
  "BRK.A",
  "JPM",
  "V",
];

const DEFAULT_SYMBOL = DEFAULT_STOCKS[0];

export default function Landing() {
  const [stocksData, setStocksData] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [searchProfile, setSearchProfile] = useState(null);
  const [searchQuote, setSearchQuote] = useState(null);
  const [isLandingLoading, setIsLandingLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [submittedSymbol, setSubmittedSymbol] = useState(DEFAULT_SYMBOL);
  const [hasSubmittedSearch, setHasSubmittedSearch] = useState(false);

  const activeSymbol = hasSubmittedSearch ? submittedSymbol : DEFAULT_SYMBOL;

  useEffect(() => {
    let isMounted = true;

    async function fetchLandingData() {
      if (isMounted) {
        setIsLandingLoading(true);
      }

      try {
        const data = {};

        for (const sym of DEFAULT_STOCKS) {
          const res = await axios.get(
            `https://finnhub.io/api/v1/quote?symbol=${sym}&token=${API_KEY}`,
          );
          data[sym] = res.data;
        }

        if (isMounted) {
          setStocksData(data);
        }
      } catch (err) {
        console.error("Error fetching landing data:", err);
      } finally {
        if (isMounted) {
          setIsLandingLoading(false);
        }
      }
    }

    fetchLandingData();

    return () => {
      isMounted = false;
    };
  }, []);

  const runSearch = async (symbol) => {
    if (!symbol) return;

    setIsSearching(true);
    setSubmittedSymbol(symbol);

    try {
      const profileRes = await axios.get(
        `https://finnhub.io/api/v1/stock/profile2?symbol=${symbol}&token=${API_KEY}`,
      );
      const quoteRes = await axios.get(
        `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${API_KEY}`,
      );

      setSearchProfile(profileRes.data);
      setSearchQuote(quoteRes.data);
      setHasSubmittedSearch(true);
    } catch (err) {
      console.error("Error fetching stock:", err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearch = async () => {
    const normalizedSymbol = searchQuery.trim().toUpperCase();

    if (!normalizedSymbol) return;

    setSearchQuery(normalizedSymbol);
    await runSearch(normalizedSymbol);
  };

  const handleQuickPick = async (symbol) => {
    setSearchQuery(symbol);
    await runSearch(symbol);
  };

  function formatMarketCap(value) {
    if (value == null) return "-";
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    return `$${value}`;
  }

  const tickerSymbols = isLandingLoading
    ? DEFAULT_STOCKS.slice(0, 6)
    : Object.keys(stocksData);

  return (
    <div className="Landing">
      <div className="ticker-container bg-dark text-white py-2">
        <div className="ticker-wrapper">
          <div className="ticker-content">
            {tickerSymbols.map((sym) => {
              const quote = stocksData[sym];

              return (
                <div key={sym} className="ticker-item">
                  <strong>{sym}</strong>
                  {quote ? (
                    <>
                      <span>${quote.c}</span>
                      <span
                        className={
                          quote.dp >= 0 ? "text-success" : "text-danger"
                        }
                      >
                        {quote.dp}%
                      </span>
                    </>
                  ) : (
                    <span className="text-muted">loading...</span>
                  )}
                </div>
              );
            })}
          </div>
          <div className="ticker-content" aria-hidden="true">
            {tickerSymbols.map((sym) => {
              const quote = stocksData[sym];

              return (
                <div key={`${sym}-duplicate`} className="ticker-item">
                  <strong>{sym}</strong>
                  {quote ? (
                    <>
                      <span>${quote.c}</span>
                      <span
                        className={
                          quote.dp >= 0 ? "text-success" : "text-danger"
                        }
                      >
                        {quote.dp}%
                      </span>
                    </>
                  ) : (
                    <span className="text-muted">loading...</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="container mt-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3">
          <div className="text-start">
            <p className="text-uppercase text-muted small mb-1">
              Market overview
            </p>
            <h1 className="mb-1">Free Stocks Dashboard</h1>
            <p className="text-muted mb-0">
              Track a few default names or search for a symbol below.
            </p>
          </div>

          <div className="text-md-end">
            <span className="badge bg-light text-dark border">
              Default chart: {DEFAULT_SYMBOL}
            </span>
          </div>
        </div>
      </div>

      <div className="search-div container mt-3">
        <div className="search-panel">
          <div className="row g-2 align-items-center mb-3">
            <div className="col-12 col-md">
              <input
                type="search"
                placeholder="Search Stock Symbol (e.g. AAPL)"
                className="form-control"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value.toUpperCase())}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSearch();
                  }
                }}
              />
            </div>
            <div className="col-12 col-md-auto d-grid">
              <button
                className="btn btn-primary"
                onClick={handleSearch}
                disabled={isSearching}
              >
                {isSearching ? "Loading..." : "Search"}
              </button>
            </div>
          </div>

          {!hasSubmittedSearch ? (
            <div className="card p-3 shadow-sm default-state">
              <div className="row g-4 align-items-center">
                <div className="col-lg-5 text-start">
                  <p className="text-uppercase text-muted small mb-2">
                    Starter view
                  </p>
                  <h4 className="default-state__title mb-2">
                    Pick a stock to view company details and a live quote chart.
                  </h4>
                  <p className="text-muted mb-3">
                    The dashboard starts on {DEFAULT_SYMBOL}, and the chart will
                    stay on a submitted symbol instead of changing on every
                    keystroke.
                  </p>
                  <div className="quick-picks">
                    {DEFAULT_STOCKS.slice(0, 6).map((symbol) => (
                      <button
                        key={symbol}
                        type="button"
                        className="btn btn-outline-primary btn-sm quick-pick-btn"
                        onClick={() => handleQuickPick(symbol)}
                      >
                        {symbol}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="col-lg-7">
                  <QuoteChart symbol={activeSymbol} />
                </div>
              </div>
            </div>
          ) : (
            <div className="card p-3 shadow-sm results-card">
              <div className="row g-4">
                <div className="col-lg-6 text-start">
                  <div className="d-flex align-items-start mb-3">
                    {searchProfile?.logo && (
                      <img
                        src={searchProfile.logo}
                        alt="logo"
                        width="60"
                        height="60"
                        style={{ objectFit: "contain" }}
                        className="me-3"
                      />
                    )}
                    <div>
                      <h4 className="mb-1">
                        {searchProfile?.name || searchQuery}{" "}
                        <small>
                          ({searchProfile?.ticker || submittedSymbol})
                        </small>
                      </h4>
                      <small className="text-muted">
                        {searchProfile?.exchange} · {searchProfile?.currency}
                        <br />
                        {searchProfile?.finnhubIndustry}
                      </small>
                    </div>
                  </div>

                  {searchQuote && (
                    <div className="d-flex flex-wrap gap-3 mb-3">
                      <div>
                        <strong>Current</strong>
                        <div>${searchQuote.c}</div>
                      </div>
                      <div>
                        <strong>Change</strong>
                        <div
                          className={
                            searchQuote.dp >= 0 ? "text-success" : "text-danger"
                          }
                        >
                          {searchQuote.dp}%
                        </div>
                      </div>
                      <div>
                        <strong>Open</strong>
                        <div>${searchQuote.o}</div>
                      </div>
                    </div>
                  )}

                  <div className="row text-center mb-3">
                    <div className="col-6 col-md-3 mb-2">
                      <div>
                        <strong>Market Cap</strong>
                        <div>
                          {formatMarketCap(searchProfile?.marketCapitalization)}
                        </div>
                      </div>
                    </div>
                    <div className="col-6 col-md-3 mb-2">
                      <div>
                        <strong>Shares</strong>
                        <div>
                          {searchProfile?.shareOutstanding?.toFixed(2) || "-"}
                        </div>
                      </div>
                    </div>
                    <div className="col-6 col-md-3 mb-2">
                      <div>
                        <strong>IPO</strong>
                        <div>{searchProfile?.ipo || "-"}</div>
                      </div>
                    </div>
                    <div className="col-6 col-md-3 mb-2">
                      <div>
                        <strong>HQ</strong>
                        <div>{searchProfile?.country || "-"}</div>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex flex-column flex-md-row justify-content-between align-items-start border-top pt-2 mt-2 gap-2">
                    <div className="mb-2 mb-md-0">
                      <strong>Phone:</strong>{" "}
                      {searchProfile?.phone ? (
                        <a href={`tel:${searchProfile.phone}`}>
                          {searchProfile.phone}
                        </a>
                      ) : (
                        <span>-</span>
                      )}
                    </div>
                    <div>
                      <strong>Website:</strong>{" "}
                      {searchProfile?.weburl ? (
                        <a
                          href={searchProfile.weburl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {searchProfile.weburl}
                        </a>
                      ) : (
                        <span>-</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="col-lg-6">
                  <QuoteChart symbol={activeSymbol} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
