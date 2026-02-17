"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "lucide-react"
import { ThreatItem } from "@/lib/intel"

interface SearchResultsProps {
    results: ThreatItem[];
}

export function SearchResults({ results }: SearchResultsProps) {
    if (results.length === 0) {
        return <div className="text-center text-slate-500 py-10">No results found or search not started.</div>
    }

    return (
        <div className="space-y-4">
            {results.map((item) => (
                <Card key={item.id} className="border-l-4 border-l-cyan-500 bg-slate-900/40 hover:bg-slate-900/60 transition-colors">
                    <CardHeader className="pb-2">
                        <div className="flex items-start justify-between">
                            <div>
                                <CardTitle className="text-lg text-cyan-100 line-clamp-1">
                                    <a href={item.link || '#'} target="_blank" rel="noreferrer" className="hover:underline">
                                        {item.title}
                                    </a>
                                </CardTitle>
                                <CardDescription className="mt-1 flex items-center gap-2 text-xs">
                                    <span className={`font-semibold ${item.source === 'CISA_KEV' ? 'text-red-400' :
                                        item.source === 'CISA_ADVISORY' ? 'text-blue-400' :
                                            item.source === 'BLEEPING_COMPUTER' ? 'text-orange-400' :
                                                item.source === 'HACKER_NEWS' ? 'text-green-400' : 'text-slate-300'
                                        }`}>
                                        {item.source.replace('_', ' ')}
                                    </span>
                                    <span>•</span>
                                    <span>{item.publishedDate}</span>
                                </CardDescription>
                            </div>
                            {item.source === 'CISA_KEV' && (
                                <div className="px-2 py-1 rounded text-xs font-bold bg-red-900/50 text-red-500 border border-red-800">
                                    KEV
                                </div>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent>
                        {/* Summary often has HTML, we need to be careful or strip it. For now, simple truncate */}
                        <div className="text-sm text-slate-300 line-clamp-2 overflow-hidden text-ellipsis">
                            {item.summary?.replace(/<[^>]*>?/gm, '')}
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                            {/* Smart Links for X Search */}
                            <a
                                href={`https://twitter.com/search?q=${encodeURIComponent(item.title + " security")}&src=typed_query&f=live`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-cyan-400 border border-slate-700 transition"
                            >
                                🔍 Search on X
                            </a>
                            {item.tags?.map(tag => (
                                <span key={tag} className="px-2 py-1 rounded bg-slate-800 text-xs text-slate-400 border border-slate-700">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}
