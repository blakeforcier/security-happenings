import { NextResponse } from "next/server";

interface ServiceCheck {
    name: string;
    url: string;
    status: "up" | "down" | "unknown";
    httpCode: number | null;
    latencyMs: number;
}

const SERVICES = [
    { name: "AdGuard Home", url: "http://192.168.0.50:8083" },
    { name: "Nginx Proxy Manager", url: "http://192.168.0.50:81" },
    { name: "OpenClaw Gateway", url: "http://192.168.0.28:18789" },
];

async function checkService(service: { name: string; url: string }): Promise<ServiceCheck> {
    const start = Date.now();
    try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        const res = await fetch(service.url, {
            signal: controller.signal,
            redirect: "follow",
        });
        clearTimeout(timeout);
        return {
            name: service.name,
            url: service.url,
            status: res.ok ? "up" : "down",
            httpCode: res.status,
            latencyMs: Date.now() - start,
        };
    } catch {
        return {
            name: service.name,
            url: service.url,
            status: "down",
            httpCode: null,
            latencyMs: Date.now() - start,
        };
    }
}

export async function GET() {
    const results = await Promise.all(SERVICES.map(checkService));
    const allUp = results.every((r) => r.status === "up");

    return NextResponse.json({
        timestamp: new Date().toISOString(),
        overallStatus: allUp ? "healthy" : "degraded",
        services: results,
    });
}
