"use client"

import type { ReactNode } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"

interface MetricCardProps {
  title: string
  value: string
  subtitle?: string
  subValue?: string // Added subValue prop for additional value display
  icon: ReactNode | string
  bgColor?: string
  iconColor?: string
  iconBg?: string // Keep for backward compatibility
  href?: string
}

export default function MetricCard({
  title,
  value,
  subtitle,
  subValue, // Added subValue parameter
  icon,
  bgColor,
  iconColor,
  iconBg,
  href,
}: MetricCardProps) {
  const cardBgColor = bgColor || iconBg || "bg-muted"
  const router = useRouter()

  const handleClick = () => {
    if (href) {
      router.push(href)
    }
  }

  return (
    <Card
      className={`shadow-sm transition-all duration-200 ${href ? "cursor-pointer hover:shadow-md" : ""}`}
      onClick={handleClick}
    >
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <div className={`p-3 rounded-xl ${cardBgColor} flex items-center justify-center shrink-0`}>
            {typeof icon === "string" ? <span className={`text-xl ${iconColor || "text-white"}`}>{icon}</span> : icon}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">{title}</h3>
            <div className="space-y-1">
              <p className="text-2xl font-bold text-foreground leading-none">{value}</p>
              {subValue && (
                <p className="text-sm font-medium text-primary">
                  {subValue} <span className="text-muted-foreground">↑</span>
                </p>
              )}
            </div>
            {subtitle && (
              <p
                className="text-sm text-muted-foreground mt-2 cursor-pointer hover:text-primary transition-colors"
                onClick={(e) => {
                  e.stopPropagation()
                  router.push("/budget-center/expected-income")
                }}
              >
                {subtitle}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
