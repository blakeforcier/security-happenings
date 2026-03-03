"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Shield, Radio, PenTool, AlertTriangle, LayoutDashboard, Share2, Mail } from "lucide-react"
import { cn } from "@/lib/utils"

const navigation = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "Threat Intel", href: "/intel", icon: Radio },
    { name: "Incidents", href: "/incidents", icon: AlertTriangle },
    { name: "Tools & Utilities", href: "/tools", icon: PenTool },
    { name: "Log Parser", href: "/tools/parser", icon: Shield },
    { name: "PCAP Analyzer", href: "/tools/pcap", icon: Share2 },
    { name: "Email Headers", href: "/tools/email-headers", icon: Mail },
]

export function Sidebar() {
    const pathname = usePathname()

    return (
        <div className="flex h-screen w-64 flex-col border-r border-slate-800 bg-slate-950/50 backdrop-blur-xl">
            <div className="flex h-16 items-center border-b border-slate-800 px-6">
                <Shield className="mr-2 h-6 w-6 text-cyan-500" />
                <span className="text-lg font-bold tracking-wider text-slate-100">SEC<span className="text-cyan-500">OPS</span></span>
            </div>
            <nav className="flex-1 space-y-1 p-4">
                {navigation.map((item) => {
                    const isActive = pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href))
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={cn(
                                "group flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                                isActive
                                    ? "bg-cyan-950/30 text-cyan-400"
                                    : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
                            )}
                        >
                            <item.icon
                                className={cn(
                                    "mr-3 h-5 w-5 flex-shrink-0 transition-colors",
                                    isActive ? "text-cyan-500" : "text-slate-500 group-hover:text-slate-300"
                                )}
                            />
                            {item.name}
                        </Link>
                    )
                })}
            </nav>
            <div className="border-t border-slate-800 p-4">
                <div className="flex items-center">
                    <div className="ml-3">
                        <p className="text-sm font-medium text-slate-200">Analyst</p>
                        <p className="text-xs text-slate-500">Security Team</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
