"use client";

import useSWR from "swr";
import { Card, CardContent } from "@/components/ui/card";
import { siteConfig } from "@/lib/config";
import {
  Users,
  Phone,
  TrendingUp,
  Sparkles,
  Clock,
  AlertCircle,
  CheckCircle2,
  MessageSquare,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const urgencyConfig: Record<string, { label: string; className: string; Icon: React.ElementType }> = {
  emergency: { label: "Notfall", className: "bg-red-100 text-red-700 border-red-200", Icon: AlertCircle },
  notfall: { label: "Notfall", className: "bg-red-100 text-red-700 border-red-200", Icon: AlertCircle },
  week: { label: "Diese Woche", className: "bg-amber-100 text-amber-700 border-amber-200", Icon: Clock },
  zeitnah: { label: "Zeitnah", className: "bg-amber-100 text-amber-700 border-amber-200", Icon: Clock },
  flexible: { label: "Flexibel", className: "bg-green-100 text-green-700 border-green-200", Icon: CheckCircle2 },
  planbar: { label: "Planbar", className: "bg-green-100 text-green-700 border-green-200", Icon: CheckCircle2 },
};

const statusConfig: Record<string, { label: string; className: string }> = {
  new: { label: "Neu", className: "bg-blue-100 text-blue-700 border-blue-200" },
  contacted: { label: "Kontaktiert", className: "bg-yellow-100 text-yellow-700 border-yellow-200" },
  qualified: { label: "Qualifiziert", className: "bg-purple-100 text-purple-700 border-purple-200" },
  converted: { label: "Gewonnen", className: "bg-green-100 text-green-700 border-green-200" },
  won: { label: "Gewonnen", className: "bg-green-100 text-green-700 border-green-200" },
  lost: { label: "Verloren", className: "bg-gray-100 text-gray-700 border-gray-200" },
};

function formatTimeAgo(ts: string) {
  const diff = Date.now() - new Date(ts).getTime();
  const m = Math.floor(diff / 60000);
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(diff / 86400000);
  if (m < 60) return `vor ${m} Min.`;
  if (h < 24) return `vor ${h} Std.`;
  return `vor ${d} Tag${d > 1 ? "en" : ""}`;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Guten Morgen";
  if (h < 18) return "Guten Tag";
  return "Guten Abend";
}

export default function DashboardPage() {
  const { data: statsData } = useSWR("/api/stats", fetcher, { refreshInterval: 30000 });
  const { data: leadsData } = useSWR("/api/leads?limit=5", fetcher, { refreshInterval: 30000 });

  const stats = statsData ?? {};
  const recentLeads: Record<string, unknown>[] = leadsData?.leads?.slice(0, 5) ?? [];
  const newCount = stats.new_count ?? 0;

  const statCards = [
    {
      label: "Gesamt Anfragen",
      value: stats.total ?? "–",
      delta: stats.this_week != null ? `+${stats.this_week} diese Woche` : "Wird geladen…",
      positive: true,
      icon: Users,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
    },
    {
      label: "Neue Leads",
      value: stats.new_count ?? "–",
      delta: stats.this_month != null ? `${stats.this_month} diesen Monat` : "Wird geladen…",
      positive: true,
      icon: Sparkles,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      label: "Gewonnen",
      value: stats.won ?? "–",
      delta: stats.total ? `${Math.round(((stats.won ?? 0) / stats.total) * 100)}% Conv.` : "–",
      positive: true,
      icon: TrendingUp,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      label: "Notfall-Anfragen",
      value: stats.urgent ?? "–",
      delta: "Sofort bearbeiten",
      positive: stats.urgent === 0,
      icon: Phone,
      iconBg: "bg-orange-100",
      iconColor: "text-orange-600",
    },
  ];

  return (
    <div className="px-4 md:px-6 py-6 space-y-6 max-w-5xl">
      {/* Greeting */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-foreground font-heading">
          {getGreeting()}, {siteConfig.companyName.split(" ")[0]}
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          {newCount > 0 ? (
            <>
              Sie haben{" "}
              <span className="text-blue-600 font-semibold">{newCount} neue {newCount === 1 ? "Anfrage" : "Anfragen"}</span>.{" "}
              Hier ist Ihre Übersicht.
            </>
          ) : (
            "Keine neuen Anfragen. Hier ist Ihre aktuelle Übersicht."
          )}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="border border-border shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-4 md:p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${stat.iconBg}`}>
                    <Icon className={`w-4 h-4 ${stat.iconColor}`} />
                  </div>
                </div>
                <p className="text-2xl md:text-3xl font-bold text-foreground font-heading leading-none mb-1">
                  {stat.value}
                </p>
                <p className="text-xs text-muted-foreground mb-1 leading-none">{stat.label}</p>
                <p className={`text-[11px] font-medium ${stat.positive ? "text-green-600" : "text-orange-600"}`}>
                  {stat.delta}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid md:grid-cols-3 gap-4 md:gap-6">
        {/* Recent Leads */}
        <div className="md:col-span-2">
          <Card className="border border-border shadow-sm">
            <CardContent className="p-0">
              <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                <h2 className="font-bold text-foreground font-heading text-sm">Letzte Kontakte</h2>
                <Link
                  href="/dashboard/kontakte"
                  className="flex items-center gap-1 text-xs text-primary hover:underline font-medium"
                >
                  Alle anzeigen
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {recentLeads.length === 0 ? (
                <div className="flex flex-col items-center py-12 text-muted-foreground">
                  <MessageSquare className="w-8 h-8 mb-3 opacity-30" />
                  <p className="text-sm">Noch keine Anfragen</p>
                  <p className="text-xs mt-1 opacity-60">Leads erscheinen hier sobald das Chat-Widget genutzt wird</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {recentLeads.map((lead) => {
                    const urgency = urgencyConfig[lead.urgency as string] ?? urgencyConfig.flexible;
                    const status = statusConfig[lead.status as string] ?? statusConfig.new;
                    const UrgencyIcon = urgency.Icon;
                    return (
                      <Link
                        key={lead.id as string}
                        href={`/dashboard/kontakte/${lead.id}`}
                        className="flex items-center gap-3 px-5 py-3.5 hover:bg-muted/30 transition-colors"
                      >
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-bold text-primary">
                            {(lead.name as string)?.charAt(0) ?? "?"}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-foreground truncate">
                              {lead.name as string ?? "Unbekannt"}
                            </span>
                            {(lead.status as string) === "new" && (
                              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full flex-shrink-0" />
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[11px] text-muted-foreground truncate">
                              {lead.service as string ?? "–"}
                            </span>
                            <span className="text-muted-foreground/40 text-[11px]">·</span>
                            <span className={`inline-flex items-center gap-0.5 text-[11px] font-medium ${urgency.className.split(" ")[1]}`}>
                              <UrgencyIcon className="w-2.5 h-2.5" />
                              {urgency.label}
                            </span>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <span className={`inline-flex text-[10px] font-medium px-2 py-0.5 rounded-full border ${status.className}`}>
                            {status.label}
                          </span>
                          <p className="text-[10px] text-muted-foreground mt-1">
                            {formatTimeAgo(lead.created_at as string ?? lead.timestamp as string)}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="space-y-3">
          <Card className="border border-border shadow-sm">
            <CardContent className="p-5">
              <h2 className="font-bold text-foreground font-heading text-sm mb-4">Schnellzugriff</h2>
              <div className="space-y-2">
                {[
                  { href: "/dashboard/anfragen", label: "Neue Anfragen bearbeiten", icon: Sparkles, color: "text-blue-600", bg: "bg-blue-50 hover:bg-blue-100" },
                  { href: "/dashboard/whatsapp", label: "WhatsApp verbinden", icon: MessageSquare, color: "text-green-600", bg: "bg-green-50 hover:bg-green-100" },
                  { href: "/dashboard/stats", label: "Statistiken ansehen", icon: TrendingUp, color: "text-primary", bg: "bg-primary/5 hover:bg-primary/10" },
                  { href: "/dashboard/settings", label: "Einstellungen", icon: Phone, color: "text-muted-foreground", bg: "bg-muted/40 hover:bg-muted" },
                ].map((action) => {
                  const Icon = action.icon;
                  return (
                    <Link
                      key={action.href}
                      href={action.href}
                      className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${action.bg}`}
                    >
                      <Icon className={`w-4 h-4 ${action.color} flex-shrink-0`} />
                      <span className="text-sm font-medium text-foreground">{action.label}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-muted-foreground ml-auto" />
                    </Link>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Tip Card */}
          <Card className="border border-primary/20 bg-primary/5 shadow-sm">
            <CardContent className="p-4">
              <p className="text-xs font-semibold text-primary mb-1.5">Tipp des Tages</p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Leads die innerhalb von 5 Minuten kontaktiert werden, konvertieren <strong className="text-foreground">8x häufiger</strong>.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
