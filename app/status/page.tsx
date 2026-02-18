"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wifi, WifiOff, RefreshCw, Server, Clock, Activity } from "lucide-react";

interface ServiceStatus {
    name: string;
    url: string;
    status: "up" | "down" | "unknown";
    httpCode: number | null;
    latencyMs: number;
}

interface StatusResponse {
    timestamp: string;
    overallStatus: "healthy" | "degraded";
    services: ServiceStatus[];
}

export default function StatusPage() {
    const [data, setData] = useState<StatusResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
    const [autoRefresh, setAutoRefresh] = useState(true);

    const fetchStatus = useCallback(async () => {
        try {
            const res = await fetch("/api/status");
            const json: StatusResponse = await res.json();
            setData(json);
            setLastRefresh(new Date());
        } catch {
            setData(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchStatus();
        if (!autoRefresh) return;
        const interval = setInterval(fetchStatus, 30000); // 30s refresh
        return () => clearInterval(interval);
    }, [fetchStatus, autoRefresh]);

    const upCount = data?.services.filter((s) => s.status === "up").length ?? 0;
    const totalCount = data?.services.length ?? 0;
    const avgLatency = data
        ? Math.round(data.services.reduce((sum, s) => sum + s.latencyMs, 0) / data.services.length)
        : 0;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-100">
                        Network Status
                    </h1>
                    <p className="text-sm text-slate-400 mt-1">
                        Live service health monitoring across the home network
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setAutoRefresh(!autoRefresh)}
                        className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md border transition-colors ${autoRefresh
                                ? "border-cyan-800 bg-cyan-950/30 text-cyan-400"
                                : "border-slate-700 bg-slate-900 text-slate-400"
                            }`}
                    >
                        <Activity className="h-3 w-3" />
                        {autoRefresh ? "Auto-refresh ON" : "Auto-refresh OFF"}
                    </button>
                    <button
                        onClick={() => {
                            setLoading(true);
                            fetchStatus();
                        }}
                        className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 transition-colors"
                    >
                        <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
                        Refresh
                    </button>
                </div>
            </div>

            {/* Overall status banner */}
            <div
                className={`rounded-lg border p-4 flex items-center justify-between ${data?.overallStatus === "healthy"
                        ? "border-emerald-800/50 bg-emerald-950/20"
                        : "border-red-800/50 bg-red-950/20"
                    }`}
            >
                <div className="flex items-center gap-3">
                    {data?.overallStatus === "healthy" ? (
                        <Wifi className="h-6 w-6 text-emerald-400" />
                    ) : (
                        <WifiOff className="h-6 w-6 text-red-400" />
                    )}
                    <div>
                        <p
                            className={`text-lg font-semibold ${data?.overallStatus === "healthy"
                                    ? "text-emerald-300"
                                    : "text-red-300"
                                }`}
                        >
                            {data?.overallStatus === "healthy"
                                ? "All Systems Operational"
                                : "Service Degradation Detected"}
                        </p>
                        <p className="text-xs text-slate-400">
                            {upCount}/{totalCount} services up
                            {lastRefresh && ` · Last checked ${lastRefresh.toLocaleTimeString()}`}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-slate-300">
                    <div className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-slate-500" />
                        <span>{avgLatency}ms avg</span>
                    </div>
                </div>
            </div>

            {/* Service cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {data?.services.map((service) => (
                    <Card key={service.name} className="relative overflow-hidden">
                        {/* Status indicator strip */}
                        <div
                            className={`absolute top-0 left-0 w-1 h-full ${service.status === "up" ? "bg-emerald-500" : "bg-red-500"
                                }`}
                        />
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 pl-5">
                            <CardTitle className="text-sm font-medium text-slate-200">
                                {service.name}
                            </CardTitle>
                            <div
                                className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded-full ${service.status === "up"
                                        ? "bg-emerald-900/30 text-emerald-400"
                                        : "bg-red-900/30 text-red-400"
                                    }`}
                            >
                                <span
                                    className={`h-2 w-2 rounded-full ${service.status === "up"
                                            ? "bg-emerald-400 animate-pulse"
                                            : "bg-red-400"
                                        }`}
                                />
                                {service.status === "up" ? "Operational" : "Down"}
                            </div>
                        </CardHeader>
                        <CardContent className="pl-5">
                            <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-1.5 text-slate-400">
                                        <Server className="h-3.5 w-3.5" />
                                        <span className="text-xs font-mono">{service.url.replace(/^https?:\/\//, "")}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 text-xs text-slate-500">
                                    {service.httpCode && (
                                        <span
                                            className={`font-mono ${service.httpCode < 400
                                                    ? "text-emerald-400"
                                                    : "text-red-400"
                                                }`}
                                        >
                                            HTTP {service.httpCode}
                                        </span>
                                    )}
                                    <span className="font-mono">{service.latencyMs}ms</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Loading state */}
            {loading && !data && (
                <div className="flex items-center justify-center py-12">
                    <RefreshCw className="h-8 w-8 text-cyan-500 animate-spin" />
                </div>
            )}
        </div>
    );
}
