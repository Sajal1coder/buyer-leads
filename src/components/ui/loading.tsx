import * as React from "react"
import { cn } from "@/lib/utils"
import { Spinner } from "./spinner"

interface LoadingProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg"
  text?: string
  fullScreen?: boolean
}

const Loading = React.forwardRef<HTMLDivElement, LoadingProps>(
  ({ className, size = "md", text = "Loading...", fullScreen = false, ...props }, ref) => {
    const containerClasses = fullScreen 
      ? "fixed inset-0 bg-white bg-opacity-90 flex items-center justify-center z-50"
      : "flex items-center justify-center p-8"

    return (
      <div
        ref={ref}
        className={cn(containerClasses, className)}
        {...props}
      >
        <div className="flex flex-col items-center space-y-3">
          <Spinner size={size} />
          {text && (
            <p className="text-sm text-gray-600 font-medium animate-pulse">
              {text}
            </p>
          )}
        </div>
      </div>
    )
  }
)
Loading.displayName = "Loading"

export { Loading }
