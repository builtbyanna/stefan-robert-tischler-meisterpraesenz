"use client";

import useSWR from "swr";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { TrendingUp, TrendingDown, Users, Phone, MessageSquare, Zap } from "lucide-react";

const monthlyLeads = [
  { month: "Okt", leads: 12, converted: 7 },
  { month: "Nov", leads: 18, converted: 11 },
  { month: "Dez", leads: 9, converted: 6 },
  { month: "Jan", leads: 22, converted: 15 },
  { month: "Feb", leads: 19, converted: 14 },
  { month: "Mär", leads: 24, converted: 16 },
];

const sourceData = [
  { name: "Chat Widget", value: 68, color: "hsl(var(--chart-1))" },
  { name: "Kontaktformular", value: 24, color: "hsl(var(--chart-2))" },
  { name: "Direktanruf", value: 8, color: "hsl(var(--chart-3))" },
];

const serviceData = [
  { service: "Elektroinstallation", count: 8 },
  { service: "Smart Home", count: 6 },
  { service: "Photovoltaik", count: 5 },
  { service: "E-Check", count: 3 },
  { service: "Notdienst", count: 2 },
];

const kpis = [
  { label: "Leads diesen Monat", value: "24", delta: "+26%", positive: true, icon: Users },
  { label: "Conversion Rate", value: "68%", delta: "+5%", positive: true, icon: TrendingUp },
  { label: "Antwortzeit Ø", value: "18 Min.", delta: "-3 Min.", positive: true, icon: Zap },
  { label: "WhatsApp-Kontakte", value: "16", delta: "+8", positive: true, icon: MessageSquare },
];

const fetcher = (url: string) => fetch(url).then((r) => r.json());

export default function StatsPage() {
  const { data: statsData } = useSWR("/api/stats", fetcher, { refreshInterval: 60000 });
  const s = statsData ?? {};

  // Override KPIs with real data when available
  const liveKpis = [
    { label: "Leads diesen Monat", value: s.this_month ?? kpis[0].value, delta: s.last_month != null ? (s.this_month >= s.last_month ? `+${s.this_month - s.last_month}` : `${s.this_month - s.last_month}`) : kpis[0].delta, positive: s.last_month == null || s.this_month >= s.last_month, icon: kpis[0].icon },
    { ...kpis[1], value: s.total ? `${Math.round(((s.won ?? 0) / s.total) * 100)}%` : kpis[1].value },
    kpis[2],
    { ...kpis[3], value: s.total ?? kpis[3].value },
  ];

  return (
    <div className="px-4 md:px-6 py-6 space-y-6 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold text-foreground font-heading">Statistiken</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Auswertung der letzten 6 Monate</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {liveKpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className="border border-border shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Icon className="w-4 h-4 text-muted-foreground" />
                  <span className={`text-[11px] font-bold flex items-center gap-0.5 ${kpi.positive ? "text-green-600" : "text-red-600"}`}>
                    {kpi.positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {kpi.delta}
                  </span>
                </div>
                <p className="text-2xl font-bold text-foreground font-heading leading-none">{kpi.value}</p>
                <p className="text-[11px] text-muted-foreground mt-1">{kpi.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Monthly chart */}
        <Card className="border border-border shadow-sm">
          <CardHeader className="pb-2 px-5 pt-5">
            <CardTitle className="text-sm font-semibold">Leads & Conversions (6 Monate)</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthlyLeads} barGap={4}>
                <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid var(--border)", background: "var(--card)" }}
                  cursor={{ fill: "oklch(var(--muted) / 0.4)" }}
                />
                <Bar dataKey="leads" fill="oklch(0.55 0.18 45 / 0.25)" radius={4} name="Anfragen" />
                <Bar dataKey="converted" fill="oklch(0.55 0.18 45)" radius={4} name="Gewonnen" />
              </BarChart>
            </ResponsiveContainer>
            <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-primary/25 inline-block" />Anfragen</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-primary inline-block" />Gewonnen</span>
            </div>
          </CardContent>
        </Card>

        {/* Source Pie */}
        <Card className="border border-border shadow-sm">
          <CardHeader className="pb-2 px-5 pt-5">
            <CardTitle className="text-sm font-semibold">Herkunft der Anfragen</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <div className="flex items-center justify-between">
              <ResponsiveContainer width="50%" height={160}>
                <PieChart>
                  <Pie
                    data={sourceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {sourceData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 flex-1 pl-2">
                {sourceData.map((item, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: item.color }} />
                      <span className="text-[11px] text-muted-foreground">{item.name}</span>
                    </div>
                    <span className="text-[11px] font-bold text-foreground">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Top Services */}
        <Card className="border border-border shadow-sm md:col-span-2">
          <CardHeader className="pb-2 px-5 pt-5">
            <CardTitle className="text-sm font-semibold">Beliebteste Leistungen</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5 space-y-2.5">
            {serviceData.map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-[11px] text-muted-foreground w-4 text-right flex-shrink-0">{i + 1}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-foreground">{item.service}</span>
                    <span className="text-sm font-bold text-foreground">{item.count}</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-700"
                      style={{ width: `${(item.count / serviceData[0].count) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
