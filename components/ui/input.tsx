import * as React from "react"

import { cn } from "@/src/presentation/utils/cn"
import type { InputHTMLAttributes } from "react";


function Input({ className, type, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "w-full px-3 py-2 bg-slate-800 text-cyan-100 rounded-md focus:outline-none focus:ring-2 focus:ring-cyan-500",
        className
      )}
      {...props}
    />
  )
}

export { Input }
