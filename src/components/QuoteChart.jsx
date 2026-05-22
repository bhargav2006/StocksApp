import { useState, useEffect } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

function QuoteChart({ symbol }) {
  const [chartData, setChartData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!symbol) {
      setChartData(null);
      setIsLoading(false);
      setError("Search for a stock symbol to load the chart.");
      return;
    }

    const controller = new AbortController();

    const fetchData = async () => {
      setIsLoading(true);
      setError("");

      try {
        const res = await fetch(
          `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=d2dl781r01qi5pq6649gd2dl781r01qi5pq664a0`,
          { signal: controller.signal },
        );
        const data = await res.json();

        if (controller.signal.aborted) {
          return;
        }

        setChartData({
          labels: ["Open", "Current", "High", "Low", "Prev Close"],
          datasets: [
            {
              label: "Quote Values",
              data: [data.o, data.c, data.h, data.l, data.pc],
              backgroundColor: [
                "rgba(54, 162, 235, 0.7)",
                "rgba(75, 192, 192, 0.7)",
                "rgba(255, 99, 132, 0.7)",
                "rgba(255, 206, 86, 0.7)",
                "rgba(153, 102, 255, 0.7)",
              ],
              borderWidth: 1,
            },
          ],
        });
      } catch (err) {
        if (!controller.signal.aborted) {
          console.error("Error fetching chart data:", err);
          setChartData(null);
          setError("Chart data is unavailable right now.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => controller.abort();
  }, [symbol]);

  return (
    <div className="quote-chart">
      {isLoading ? (
        <div className="quote-chart__state">
          <div>
            <div className="fw-semibold">Loading chart</div>
            <div className="text-muted small">Preparing data for {symbol}</div>
          </div>
        </div>
      ) : error ? (
        <div className="quote-chart__state">
          <div>
            <div className="fw-semibold">Chart unavailable</div>
            <div className="text-muted small">{error}</div>
          </div>
        </div>
      ) : chartData ? (
        <div className="quote-chart__frame">
          <Bar
            data={chartData}
            options={{
              maintainAspectRatio: false,
              responsive: true,
              plugins: {
                legend: {
                  display: false,
                },
                title: {
                  display: true,
                  text: `Stock Quote Data for ${symbol}`,
                },
              },
              scales: {
                x: {
                  ticks: {
                    font: {
                      size: 12,
                    },
                  },
                },
                y: {
                  ticks: {
                    font: {
                      size: 12,
                    },
                  },
                },
              },
            }}
          />
        </div>
      ) : (
        <div className="quote-chart__state">
          <div>
            <div className="fw-semibold">No chart data yet</div>
            <div className="text-muted small">
              Search for a symbol to begin.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default QuoteChart;
