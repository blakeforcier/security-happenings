"use client"

import { useState } from "react"
import { Textarea } from "@/components/ui/textarea" // We might need to create this if not exists, but I'll use standard textarea or check inputs
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeftRight, Copy } from "lucide-react"

// Simple TextArea component inline to avoid creating new file if not strictly needed in implementation plan, 
// but consistent with design system.
const StyledTextarea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
    <textarea
        {...props}
        className={`flex min-h-[120px] w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 disabled:cursor-not-allowed disabled:opacity-50 ${props.className}`}
    />
)

export default function DecoderPage() {
    const [input, setInput] = useState("")
    const [output, setOutput] = useState("")
    const [mode, setMode] = useState<'base64' | 'hex' | 'url'>('base64')

    const handleProcess = (direction: 'encode' | 'decode') => {
        try {
            let res = "";
            if (mode === 'base64') {
                res = direction === 'encode' ? btoa(input) : atob(input);
            } else if (mode === 'url') {
                res = direction === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input);
            } else if (mode === 'hex') {
                if (direction === 'encode') {
                    res = input.split('').map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join('');
                } else {
                    res = input.match(/.{1,2}/g)?.map(byte => String.fromCharCode(parseInt(byte, 16))).join('') || '';
                }
            }
            setOutput(res);
        } catch (e) {
            setOutput("Error: Invalid Input for " + mode);
        }
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-100">Cyber Decoder</h1>
                <p className="text-sm text-slate-400">Simple encoding/decoding for common formats.</p>
            </div>

            <div className="flex gap-2 p-1 bg-slate-800 rounded-lg w-fit">
                {(['base64', 'hex', 'url'] as const).map(m => (
                    <button
                        key={m}
                        onClick={() => setMode(m)}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${mode === m ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
                            }`}
                    >
                        {m.toUpperCase()}
                    </button>
                ))}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                <Card className="bg-slate-900/50 border-slate-800">
                    <CardHeader><CardTitle className="text-sm text-slate-400">Input</CardTitle></CardHeader>
                    <CardContent>
                        <StyledTextarea value={input} onChange={e => setInput(e.target.value)} placeholder="Paste content here..." />
                    </CardContent>
                </Card>

                <div className="flex md:flex-col justify-center gap-4 items-center">
                    <Button onClick={() => handleProcess('encode')} className="w-32 bg-slate-700 hover:bg-slate-600">Encode <ArrowLeftRight className="ml-2 h-4 w-4" /></Button>
                    <Button onClick={() => handleProcess('decode')} className="w-32 bg-cyan-600 hover:bg-cyan-700">Decode <ArrowLeftRight className="ml-2 h-4 w-4" /></Button>
                </div>

                <Card className="bg-slate-900/50 border-slate-800">
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-sm text-slate-400">Output</CardTitle>
                        <button
                            onClick={() => navigator.clipboard.writeText(output)}
                            className="text-slate-500 hover:text-cyan-400"
                            title="Copy"
                        >
                            <Copy className="h-4 w-4" />
                        </button>
                    </CardHeader>
                    <CardContent>
                        <StyledTextarea value={output} readOnly className="font-mono text-cyan-100" />
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
