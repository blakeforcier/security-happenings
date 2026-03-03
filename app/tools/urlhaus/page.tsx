"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getUrlHausData, UrlHausItem } from "@/app/actions/intel"
import { ShieldAlert, ExternalLink, RefreshCw, Copy, Check, Search } from "lucide-react"

export default function UrlHausPage() {
    const [items, setItems] = useState<UrlHausItem[]>([])
    const [filteredItems, setFilteredItems] = useState<UrlHausItem[]>([])
    const [loading, setLoading] = useState(true)
    const [copiedId, setCopiedId] = useState<string | null>(null)
    const [searchQuery, setSearchQuery] = useState("")

    const fetchData = async () => {
        setLoading(true)
        try {
            const data = await getUrlHausData()
            setItems(data)
            setFilteredItems(data)
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    useEffect(() => {
        if (!searchQuery) {
            setFilteredItems(items)
            return
        }
        const lowerQ = searchQuery.toLowerCase()
        const filtered = items.filter(item =>
            item.url.toLowerCase().includes(lowerQ) ||
            item.threat.toLowerCase().includes(lowerQ) ||
            (item.tags && item.tags.some(tag => tag.toLowerCase().includes(lowerQ)))
        )
        setFilteredItems(filtered)
    }, [searchQuery, items])

    const copyToClipboard = (text: string, id: string) => {
        navigator.clipboard.writeText(text)
        setCopiedId(id)
        setTimeout(() => setCopiedId(null), 2000)
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-100">Malicious URL Feed</h1>
                    <p className="text-sm text-slate-400">Live stream of malicious URLs from URLhaus (Abuse.ch).</p>
                </div>
                <div className="flex flex-col gap-2 md:flex-row md:items-center">
                    <div className="relative w-full md:w-80">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-slate-500" />
                        <Input
                            placeholder="Search URLs, tags, threats..."
                            className="pl-8 bg-slate-900 border-slate-700 focus:ring-red-500 text-slate-300 placeholder:text-slate-500"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <Button variant="outline" size="sm" onClick={fetchData} disabled={loading} className="text-slate-300 border-slate-700 hover:bg-slate-800">
                        <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                        Refresh
                    </Button>
                </div>
            </div>

            <Card className="border-slate-800 bg-slate-900/50">
                <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                            <ShieldAlert className="h-5 w-5 text-red-500" />
                            <CardTitle className="text-lg">Recent Threats</CardTitle>
                        </div>
                        <span className="text-xs text-slate-500">
                            Showing {filteredItems.length} urls
                        </span>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-slate-500 uppercase bg-slate-900/50 border-b border-slate-800">
                                <tr>
                                    <th className="px-4 py-3">Date Added (UTC)</th>
                                    <th className="px-4 py-3">URL</th>
                                    <th className="px-4 py-3">Threat</th>
                                    <th className="px-4 py-3">Tags</th>
                                    <th className="px-4 py-3">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {loading && items.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="py-8 text-center text-slate-500">Loading feed...</td>
                                    </tr>
                                ) : filteredItems.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="py-8 text-center text-slate-500">No matching URLs found.</td>
                                    </tr>
                                ) : filteredItems.map((item) => (
                                    <tr key={item.id} className="hover:bg-slate-800/30 transition-colors">
                                        <td className="px-4 py-3 font-mono text-slate-400 whitespace-nowrap">
                                            {item.date_added}
                                        </td>
                                        <td className="px-4 py-3 max-w-md truncate">
                                            <div className="flex items-center space-x-2 group">
                                                <span className="text-slate-300 font-mono truncate" title={item.url}>
                                                    {item.url}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-900/30 text-red-400 border border-red-900/50">
                                                {item.threat}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-1">
                                                {item.tags && item.tags.map(tag => (
                                                    <span key={tag} className="px-1.5 py-0.5 rounded text-[10px] bg-slate-800 text-slate-400 border border-slate-700">
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center space-x-2">
                                                <button
                                                    onClick={() => copyToClipboard(item.url, item.id)}
                                                    className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-cyan-400 transition-colors"
                                                    title="Copy URL"
                                                >
                                                    {copiedId === item.id ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                                                </button>
                                                <a
                                                    href={item.urlhaus_link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-cyan-400 transition-colors"
                                                    title="View on URLhaus"
                                                >
                                                    <ExternalLink className="h-4 w-4" />
                                                </a>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
