
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Eye, TrendingUp } from "lucide-react";

const BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export default function VisitorCounter() {
  const [count, setCount] = useState(null);
  const [todayCount, setTodayCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadCounter() {
      try {
        const response = await fetch(`${BASE_URL}/api/visitors/visit`, {
          method: "POST",
        });

        if (!response.ok) {
          throw new Error("Visitor API failed");
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error("Visitor count unavailable");
        }

        if (!cancelled) {
          setCount(result.totalVisitors);
          setTodayCount(result.todayVisitors);
          setError(false);
        }
      } catch (err) {
        console.error("Visitor Counter Error:", err);

        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadCounter();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="px-4 pb-16 pt-4 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl border border-[#453027] bg-[#201B19] p-6 sm:p-10"
        >
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FF6D29]/10 text-[#FF6D29]">
              <Eye size={26} />
            </div>

            <p className="mt-4 text-xs font-bold uppercase tracking-[3px] text-[#BABABA]">
              Website Statistics
            </p>

            <h2 className="mt-2 text-xl sm:text-2xl font-bold text-white">
              कुल वेबसाइट विज़िटर
            </h2>

            <motion.p
              key={count}
              initial={{ opacity: 0.5, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 text-4xl sm:text-6xl font-black tracking-wider text-[#FF6D29]"
            >
              {loading
                ? "..."
                : error
                ? "Unavailable"
                : count?.toLocaleString("en-IN")}
            </motion.p>

            <div className="mt-4 flex items-center gap-2 text-sm text-[#BABABA]">
              <TrendingUp size={16} className="text-[#FF6D29]" />
              <span>Ward 02 · Jatav Pura</span>
            </div>

            {!loading && !error && (
              <p className="mt-3 text-sm text-[#BABABA]">
                आज के विज़िटर: {todayCount?.toLocaleString("en-IN")}
              </p>
            )}

            <p className="mt-3 text-xs text-[#777]">
              {error
                ? "Visitor count load nahi hua. Please try again."
                : "Visitor statistics updated live."}
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
