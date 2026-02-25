"use client";

import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { reportChartMock } from "@/lib/data/mock";
import { currencyFcfa } from "@/lib/utils";

export function MarketKpiChart() {
  return (
    <div className="glass rounded-3xl p-4">
      <div className="mb-3">
        <h3 className="text-sm font-bold text-white">Tendance hebdomadaire (mock)</h3>
        <p className="text-xs text-white/70">Visiteurs et estimation ventes</p>
      </div>
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={reportChartMock} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <XAxis dataKey="name" tick={{ fill: "#e5f7ea", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis hide />
            <Tooltip
              contentStyle={{
                background: "rgba(12,18,14,0.94)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 14,
                color: "white"
              }}
              formatter={(value: number, key: string) =>
                key === "ventes" ? [currencyFcfa(value), "Ventes"] : [value, "Visiteurs"]
              }
            />
            <Line type="monotone" dataKey="visiteurs" stroke="#b5ff65" strokeWidth={2.5} dot={false} />
            <Line type="monotone" dataKey="ventes" stroke="#45d97a" strokeWidth={2.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
