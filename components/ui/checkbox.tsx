"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Check } from "lucide-react"

const Checkbox = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
    ({ className, ...props }, ref) => {
        return (
            <div className="relative flex items-center">
                <input
                    type="checkbox"
                    className="peer h-4 w-4 shrink-0 rounded-sm border border-slate-200 border-slate-900 ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 appearance-none bg-slate-950 checked:bg-cyan-600 checked:text-slate-50 dark:border-slate-800 dark:border-slate-50 dark:ring-offset-slate-950 dark:focus-visible:ring-slate-300 dark:checked:bg-cyan-600 dark:checked:text-slate-900"
                    ref={ref}
                    {...props}
                />
                <Check className="absolute top-0 left-0 h-4 w-4 hidden peer-checked:block text-slate-100 pointer-events-none" />
            </div>
        )
    }
)
Checkbox.displayName = "Checkbox"

export { Checkbox }
