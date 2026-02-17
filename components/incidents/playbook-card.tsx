"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox" // We need to check if this exists, usually it's in shadcn. If not I'll use standard input.
// I'll stick to standard input type=checkbox for now to avoid dependency hell if components/ui/checkbox doesn't exist yet.
import { Playbook, PlaybookStep } from "@/lib/incidents"
import { ClipboardList } from "lucide-react"

interface PlaybookCardProps {
    playbook: Playbook;
    onUpdate?: (updatedPlaybook: Playbook) => void;
}

export function PlaybookCard({ playbook, onUpdate }: PlaybookCardProps) {
    const [steps, setSteps] = useState<PlaybookStep[]>(playbook.steps);

    const toggleStep = (id: string) => {
        const newSteps = steps.map(s =>
            s.id === id ? { ...s, completed: !s.completed } : s
        );
        setSteps(newSteps);
        if (onUpdate) {
            onUpdate({ ...playbook, steps: newSteps });
        }
    }

    const progress = Math.round((steps.filter(s => s.completed).length / steps.length) * 100);

    return (
        <Card className="bg-slate-900 border-slate-800">
            <CardHeader className="pb-3 border-b border-slate-800/50">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <ClipboardList className="h-5 w-5 text-cyan-500" />
                        <CardTitle className="text-lg text-slate-100">{playbook.name}</CardTitle>
                    </div>
                    <span className="text-xs font-mono text-cyan-400">{progress}% Complete</span>
                </div>
                {/* Progress Bar */}
                <div className="w-full bg-slate-800 h-1 mt-2 rounded-full overflow-hidden">
                    <div className="bg-cyan-500 h-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                </div>
            </CardHeader>
            <CardContent className="pt-4">
                <div className="space-y-3">
                    {steps.map(step => (
                        <div key={step.id} className="flex items-start gap-3">
                            <input
                                type="checkbox"
                                checked={step.completed}
                                onChange={() => toggleStep(step.id)}
                                className="mt-1 h-4 w-4 rounded border-slate-600 bg-slate-800 text-cyan-500 focus:ring-cyan-500 focus:ring-offset-slate-900"
                            />
                            <label
                                className={`text-sm ${step.completed ? 'text-slate-500 line-through' : 'text-slate-300'}`}
                            >
                                {step.label}
                            </label>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
