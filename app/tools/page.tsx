import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Globe, Network, ShieldCheck, Binary, FileSearch, ShieldAlert } from "lucide-react"

const tools = [
    {
        name: "IP Analyzer",
        description: "Analyze IP addresses for geolocation and reputation using simulated threat intel.",
        href: "/tools/ip-analyzer",
        icon: Globe,
        color: "text-blue-500",
        bg: "bg-blue-500/10",
    },
    {
        name: "DNS Inspector",
        description: "Query DNS records (A, AAAA, MX, TXT, NS) to verify domain configuration.",
        href: "/tools/dns",
        icon: Network,
        color: "text-purple-500",
        bg: "bg-purple-500/10",
    },
    {
        name: "Header Analyzer",
        description: "Scan HTTP headers for security best practices (CSP, HSTS) and vulnerabilities.",
        href: "/tools/headers",
        icon: ShieldCheck,
        color: "text-green-500",
        bg: "bg-green-500/10",
    },
    {
        name: "Cyber Decoder",
        description: "Decode and encode data using Base64, Hex, URL, and HTML entities.",
        href: "/tools/decoder",
        icon: Binary,
        color: "text-yellow-500",
        bg: "bg-yellow-500/10",
    },
    {
        name: "Malware Bazaar",
        description: "Lookup file hashes (MD5, SHA256) in the Abuse.ch MalwareBazaar database.",
        href: "/tools/malware-bazaar",
        icon: FileSearch,
        color: "text-red-500",
        bg: "bg-red-500/10",
    },
    {
        name: "URLhaus Feed",
        description: "Live feed of malicious URLs (malware/phishing) from Abuse.ch URLhaus.",
        href: "/tools/urlhaus",
        icon: ShieldAlert,
        color: "text-orange-500",
        bg: "bg-orange-500/10",
    }
]

export default function ToolsPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-100">Security Tools</h1>
                <p className="text-sm text-slate-400">Essential utilities for security analysis and reconnaissance.</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {tools.map((tool) => (
                    <Link key={tool.name} href={tool.href}>
                        <Card className="h-full border-slate-800 bg-slate-900/50 transition-colors hover:bg-slate-900 hover:border-cyan-900 group">
                            <CardHeader className="pb-4">
                                <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${tool.bg}`}>
                                    <tool.icon className={`h-6 w-6 ${tool.color}`} />
                                </div>
                                <CardTitle className="text-xl text-slate-100 group-hover:text-cyan-400 transition-colors">{tool.name}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <CardDescription className="text-slate-400">
                                    {tool.description}
                                </CardDescription>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    )
}
