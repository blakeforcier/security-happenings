"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"
import { ThreatItem } from "@/lib/intel"
import { SearchResults } from "@/components/intel/search-results"
import { getIntelData } from "@/app/actions/intel"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Minus, Info } from "lucide-react"

export default function IntelPage() {
    const [query, setQuery] = useState("")
    const [selectedSource, setSelectedSource] = useState<string>("ALL")
    const [showCritical, setShowCritical] = useState(false)
    const [allItems, setAllItems] = useState<ThreatItem[]>([])
    const [filteredItems, setFilteredItems] = useState<ThreatItem[]>([])
    const [marketData, setMarketData] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function loadData() {
            try {
                const [intel, markets] = await Promise.all([
                    getIntelData(),
                    fetch("/api/markets").then(r => r.json())
                ])
                setAllItems(intel)
                setFilteredItems(intel)
                if (markets.marketwizard) setMarketData(markets.marketwizard)
            } catch (e) {
                console.error("Failed to load data", e)
            } finally {
                setLoading(false)
            }
        }
        loadData()
    }, [])
    // Filter logic
    useEffect(() => {
        let result = allItems

        // 1. Source Filter
        if (selectedSource !== "ALL") {
            result = result.filter(item => item.source === selectedSource)
        }
        // 2. Severity Filter
        if (showCritical) {
            result = result.filter(item =>
                item.severity === "Critical" ||
                (item.tags && item.tags.includes("Exploited"))
            )
        }

        // 3. Search Query
        if (query) {
            const lowerQ = query.toLowerCase()
            result = result.filter(item =>
                item.title.toLowerCase().includes(lowerQ) ||
                (item.summary && item.summary.toLowerCase().includes(lowerQ)) ||
                item.id.toLowerCase().includes(lowerQ)
            )
        }

        setFilteredItems(result)
    }, [query, selectedSource, showCritical, allItems])
    return (
        <div className="space-y-6">
            <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-100">Global Threat Intelligence</h1>
                    <p className="text-sm text-slate-400">Aggregated vulnerability and advisory monitoring</p>
                </div>

                <div className="flex flex-col gap-4 md:flex-row md:items-center">
                    {/* Source Filters */}
                    <div className="flex items-center space-x-2 bg-slate-900/50 p-1 rounded-lg border border-slate-800">
                        {["ALL", "CISA_ADVISORY", "CISA_KEV", "BLEEPING_COMPUTER", "HACKER_NEWS"].map((source) => (
                            <button
                                key={source}
                                onClick={() => setSelectedSource(source)}
                                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${selectedSource === source
                                    ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 shadow-[0_0_10px_rgba(6,182,212,0.15)]"
                                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                                    }`}
                            >
                                {source === "ALL" ? "All Sources" : source.replace(/_/g, " ")}
                            </button>
                        ))}
                    </div>

                    {/* Critical Toggle */}
                    <button
                        onClick={() => setShowCritical(!showCritical)}
                        className={`flex items-center space-x-2 px-3 py-1.5 text-xs font-medium rounded-md border transition-all ${showCritical
                            ? "bg-red-500/20 text-red-400 border-red-500/50 shadow-[0_0_10px_rgba(239,68,68,0.15)]"
                            : "bg-slate-900/50 text-slate-400 border-slate-800 hover:bg-slate-800 hover:text-slate-200"
                            }`}
                    >
                        <span className={`h-2 w-2 rounded-full ${showCritical ? "bg-red-500 animate-pulse" : "bg-slate-600"}`} />
                        <span>Critical Only</span>
                    </button>

                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-slate-500" />
                        <Input
                            placeholder="Search threats..."
                            className="pl-8 bg-slate-900 border-slate-800 focus:ring-cyan-500 text-slate-100 placeholder:text-slate-600"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
                </div>
            ) : (
                <SearchResults results={filteredItems} />
            )}
        </div>
    )
}
