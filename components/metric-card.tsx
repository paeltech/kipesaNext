"use client"

import type { ReactNode } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"

interface MetricCardProps {
  title: string
  value: string
  subtitle?: string
  icon: ReactNode | string
  bgColor?: string
  iconColor?: string
  iconBg?: string // Keep for backward compatibility
  href?: string // Added optional href prop for navigation
}

export default function MetricCard({
  title,
  value,
  subtitle,
  icon,
  bgColor,
  iconColor,
  iconBg, // Legacy prop
  href, // Added href parameter
}: MetricCardProps) {
  const cardBgColor = bgColor || iconBg || "bg-gray-100"
  const router = useRouter() // Added router for navigation

  const handleClick = () => {
    if (href) {
      router.push(href)
    }
  }

  return (
    <Card
      className={`border-0 shadow-sm ${href ? "cursor-pointer hover:shadow-md transition-shadow" : ""}`}
      onClick={handleClick} // Added click handler
    >
      <CardContent className="p-6">
        <div className="flex items-center space-x-4">
          <div className={`p-3 rounded-2xl ${cardBgColor} flex items-center justify-center`}>
            {typeof icon === "string" ? <span className={`text-2xl ${iconColor || ""}`}>{icon}</span> : icon}
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-medium text-gray-600 mb-1">{title}</h3>
            <p className="text-2xl font-bold text-gray-900 mb-1">{value}</p>
            {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
