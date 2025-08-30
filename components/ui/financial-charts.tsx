import React from 'react'
import { ResponsivePie } from '@nivo/pie'
import { ResponsiveBar } from '@nivo/bar'
import { ResponsiveLine } from '@nivo/line'
import { cn } from '@/lib/utils'

// Unified chart theme for consistency
const chartTheme = {
  axis: {
    domain: {
      line: {
        stroke: '#e2e8f0',
        strokeWidth: 1
      }
    },
    ticks: {
      line: {
        stroke: '#e2e8f0',
        strokeWidth: 1
      },
      text: {
        fill: '#64748b',
        fontSize: 12
      }
    },
    legend: {
      text: {
        fill: '#64748b',
        fontSize: 12
      }
    }
  },
  grid: {
    line: {
      stroke: '#f1f5f9',
      strokeWidth: 1
    }
  },
  tooltip: {
    container: {
      background: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: '8px',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
      padding: '12px'
    }
  }
}

// Color schemes for different chart types
const colorSchemes = {
  category: ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'],
  sequential: ['#dbeafe', '#93c5fd', '#3b82f6', '#1d4ed8', '#1e3a8a'],
  diverging: ['#ef4444', '#f97316', '#f59e0b', '#10b981', '#3b82f6']
}

interface ChartContainerProps {
  title: string
  subtitle?: string
  children: React.ReactNode
  className?: string
  height?: number
  actions?: React.ReactNode
}

export function ChartContainer({ 
  title, 
  subtitle, 
  children, 
  className, 
  height = 400,
  actions 
}: ChartContainerProps) {
  return (
    <div className={cn('bg-white rounded-lg border shadow-sm p-6', className)}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
        {actions && (
          <div className="flex items-center gap-2">
            {actions}
          </div>
        )}
      </div>
      
      <div style={{ height }} className="w-full">
        {children}
      </div>
    </div>
  )
}

interface PieChartProps {
  data: Array<{
    id: string
    label: string
    value: number
    color?: string
  }>
  title?: string
  subtitle?: string
  height?: number
  className?: string
  showLegend?: boolean
  showLabels?: boolean
  innerRadius?: number
  padAngle?: number
}

export function PieChart({ 
  data, 
  title, 
  subtitle, 
  height = 300, 
  className,
  showLegend = true,
  showLabels = false,
  innerRadius = 0.5,
  padAngle = 0.02
}: PieChartProps) {
  const chartData = data.map((item, index) => ({
    ...item,
    color: item.color || colorSchemes.category[index % colorSchemes.category.length]
  }))

  return (
    <ChartContainer 
      title={title || 'Distribution'} 
      subtitle={subtitle}
      height={height}
      className={className}
    >
      <ResponsivePie
        data={chartData}
        margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
        innerRadius={innerRadius}
        padAngle={padAngle}
        cornerRadius={3}
        activeOuterRadiusOffset={8}
        colors={{ datum: 'data.color' }}
        borderWidth={1}
        borderColor={{ from: 'color', modifiers: [['darker', 0.2]] }}
        arcLinkLabelsSkipAngle={10}
        arcLinkLabelsTextColor="#64748b"
        arcLinkLabelsThickness={2}
        arcLinkLabelsColor={{ from: 'color' }}
        arcLabelsSkipAngle={10}
        arcLabelsTextColor={showLabels ? '#ffffff' : 'transparent'}
        arcLabelsRadiusOffset={0.5}
        arcLabelsThickness={2}
        arcLabelsTextOffset={6}
        arcLabelsComponent={({ datum, style }) => (
          <text
            x={style.x}
            y={style.y}
            textAnchor="middle"
            dominantBaseline="central"
            style={{
              fontSize: 12,
              fontWeight: 600,
              fill: style.textColor
            }}
          >
            {showLabels ? `${((datum.value / data.reduce((sum, d) => sum + d.value, 0)) * 100).toFixed(1)}%` : ''}
          </text>
        )}
        legends={showLegend ? [
          {
            anchor: 'bottom',
            direction: 'row',
            justify: false,
            translateX: 0,
            translateY: 56,
            itemsSpacing: 0,
            itemWidth: 100,
            itemHeight: 18,
            itemTextColor: '#64748b',
            itemDirection: 'left-to-right',
            itemOpacity: 1,
            symbolSize: 18,
            symbolShape: 'circle'
          }
        ] : []}
        theme={chartTheme}
      />
    </ChartContainer>
  )
}

interface BarChartProps {
  data: Array<{
    id: string
    label: string
    value: number
    color?: string
  }>
  title?: string
  subtitle?: string
  height?: number
  className?: string
  orientation?: 'horizontal' | 'vertical'
  showGrid?: boolean
  showAxis?: boolean
}

export function BarChart({ 
  data, 
  title, 
  subtitle, 
  height = 300, 
  className,
  orientation = 'vertical',
  showGrid = true,
  showAxis = true
}: BarChartProps) {
  const chartData = data.map((item, index) => ({
    ...item,
    color: item.color || colorSchemes.category[index % colorSchemes.category.length]
  }))

  return (
    <ChartContainer 
      title={title || 'Comparison'} 
      subtitle={subtitle}
      height={height}
      className={className}
    >
      <ResponsiveBar
        data={chartData}
        keys={['value']}
        indexBy="label"
        margin={{ top: 20, right: 20, bottom: 60, left: 60 }}
        padding={0.3}
        layout={orientation}
        valueScale={{ type: 'linear' }}
        indexScale={{ type: 'band', round: true }}
        colors={{ datum: 'data.color' }}
        borderColor={{ from: 'color', modifiers: [['darker', 1.6]] }}
        axisTop={null}
        axisRight={null}
        axisBottom={showAxis ? {
          tickSize: 5,
          tickPadding: 5,
          tickRotation: orientation === 'vertical' ? -45 : 0,
          legend: orientation === 'vertical' ? 'Categories' : 'Values',
          legendPosition: 'middle',
          legendOffset: orientation === 'vertical' ? 50 : 0
        } : null}
        axisLeft={showAxis ? {
          tickSize: 5,
          tickPadding: 5,
          tickRotation: 0,
          legend: orientation === 'vertical' ? 'Values' : 'Categories',
          legendPosition: 'middle',
          legendOffset: orientation === 'vertical' ? -50 : 0
        } : null}
        gridYValues={showGrid ? 5 : []}
        gridXValues={showGrid ? data.length : []}
        labelSkipWidth={12}
        labelSkipHeight={12}
        labelTextColor={{ from: 'color', modifiers: [['darker', 1.6]] }}
        animate={true}
        motionStiffness={90}
        motionDamping={15}
        theme={chartTheme}
      />
    </ChartContainer>
  )
}

interface LineChartProps {
  data: Array<{
    id: string
    data: Array<{
      x: string | number
      y: number
    }>
    color?: string
  }>
  title?: string
  subtitle?: string
  height?: number
  className?: string
  showGrid?: boolean
  showAxis?: boolean
  showPoints?: boolean
  curve?: 'linear' | 'cardinal' | 'basis' | 'monotoneX' | 'monotoneY'
}

export function LineChart({ 
  data, 
  title, 
  subtitle, 
  height = 300, 
  className,
  showGrid = true,
  showAxis = true,
  showPoints = true,
  curve = 'monotoneX'
}: LineChartProps) {
  const chartData = data.map((series, index) => ({
    ...series,
    color: series.color || colorSchemes.category[index % colorSchemes.category.length]
  }))

  return (
    <ChartContainer 
      title={title || 'Trend'} 
      subtitle={subtitle}
      height={height}
      className={className}
    >
      <ResponsiveLine
        data={chartData}
        margin={{ top: 20, right: 20, bottom: 60, left: 60 }}
        xScale={{ type: 'point' }}
        yScale={{ type: 'linear', min: 'auto', max: 'auto', stacked: false }}
        curve={curve}
        axisTop={null}
        axisRight={null}
        axisBottom={showAxis ? {
          tickSize: 5,
          tickPadding: 5,
          tickRotation: -45,
          legend: 'Time',
          legendPosition: 'middle',
          legendOffset: 50
        } : null}
        axisLeft={showAxis ? {
          tickSize: 5,
          tickPadding: 5,
          tickRotation: 0,
          legend: 'Value',
          legendPosition: 'middle',
          legendOffset: -50
        } : null}
        gridYValues={showGrid ? 5 : []}
        gridXValues={showGrid ? data[0]?.data.length : []}
        pointSize={showPoints ? 6 : 0}
        pointColor={{ theme: 'background' }}
        pointBorderWidth={2}
        pointBorderColor={{ from: 'serieColor' }}
        pointLabelYOffset={-12}
        useMesh={true}
        legends={[
          {
            anchor: 'top',
            direction: 'row',
            justify: false,
            translateX: 0,
            translateY: -20,
            itemsSpacing: 0,
            itemDirection: 'left-to-right',
            itemWidth: 80,
            itemHeight: 20,
            itemOpacity: 0.75,
            symbolSize: 12,
            symbolShape: 'circle',
            symbolBorderColor: 'rgba(0, 0, 0, .5)',
            effects: [
              {
                on: 'hover',
                style: {
                  itemBackground: 'rgba(0, 0, 0, .03)',
                  itemOpacity: 1
                }
              }
            ]
          }
        ]}
        theme={chartTheme}
      />
    </ChartContainer>
  )
}

// Specialized financial chart components
export function BudgetUtilizationChart({ 
  data, 
  title = 'Budget Utilization', 
  subtitle = 'Current month budget vs actual spending',
  ...props 
}: Omit<PieChartProps, 'data'> & { 
  data: Array<{ budget: string; budgeted: number; spent: number }> 
}) {
  const chartData = data.map(item => ({
    id: item.budget,
    label: item.budget,
    value: item.spent,
    color: (item.spent / item.budgeted) > 0.9 ? '#ef4444' : 
           (item.spent / item.budgeted) > 0.75 ? '#f59e0b' : '#10b981'
  }))

  return (
    <PieChart 
      data={chartData} 
      title={title} 
      subtitle={subtitle}
      showLabels={true}
      innerRadius={0.6}
      {...props}
    />
  )
}

export function SpendingTrendChart({ 
  data, 
  title = 'Spending Trends', 
  subtitle = 'Monthly spending patterns over time',
  ...props 
}: Omit<LineChartProps, 'data'> & { 
  data: Array<{ month: string; income: number; expenses: number }> 
}) {
  const chartData = [
    {
      id: 'Income',
      data: data.map(item => ({ x: item.month, y: item.income })),
      color: '#10b981'
    },
    {
      id: 'Expenses',
      data: data.map(item => ({ x: item.month, y: item.expenses })),
      color: '#ef4444'
    }
  ]

  return (
    <LineChart 
      data={chartData} 
      title={title} 
      subtitle={subtitle}
      showPoints={true}
      {...props}
    />
  )
}

export function CategoryComparisonChart({ 
  data, 
  title = 'Category Comparison', 
  subtitle = 'Spending by category',
  ...props 
}: Omit<BarChartProps, 'data'> & { 
  data: Array<{ category: string; amount: number; type: 'income' | 'expense' }> 
}) {
  const chartData = data.map(item => ({
    id: item.category,
    label: item.category,
    value: item.amount,
    color: item.type === 'income' ? '#10b981' : '#ef4444'
  }))

  return (
    <BarChart 
      data={chartData} 
      title={title} 
      subtitle={subtitle}
      orientation="horizontal"
      {...props}
    />
  )
}
