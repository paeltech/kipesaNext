"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ResponsivePie } from "@nivo/pie"
import { ResponsiveBar } from "@nivo/bar"

interface TransactionChartsProps {
  summary: {
    total_income: number
    total_expenses: number
    total_transfers: number
    budgeted_expenses: number
    non_budgeted_expenses: number
    category_breakdown: Record<string, number>
    budget_breakdown: Record<string, number>
  }
}

export default function TransactionCharts({ summary }: TransactionChartsProps) {
  // Prepare data for budget breakdown pie chart
  const budgetBreakdownData = [
    {
      id: "Budgeted Expenses",
      label: "Budgeted Expenses",
      value: summary.budgeted_expenses,
      color: "#10b981"
    },
    {
      id: "Non-Budgeted Expenses",
      label: "Non-Budgeted Expenses",
      value: summary.non_budgeted_expenses,
      color: "#f59e0b"
    }
  ].filter(item => item.value > 0)

  // Prepare data for category breakdown bar chart
  const categoryBreakdownData = Object.entries(summary.category_breakdown)
    .map(([category, amount]) => ({
      category,
      amount
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 8) // Show top 8 categories

  // Prepare data for transaction type breakdown
  const transactionTypeData = [
    {
      type: "Income",
      amount: summary.total_income,
      color: "#10b981"
    },
    {
      type: "Expenses",
      amount: summary.total_expenses,
      color: "#ef4444"
    },
    {
      type: "Transfers",
      amount: summary.total_transfers,
      color: "#3b82f6"
    }
  ].filter(item => item.amount > 0)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {/* Budget vs Non-Budget Expenses */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Budget vs Non-Budget Expenses</CardTitle>
          <CardDescription>
            Breakdown of expenses by budget allocation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            {budgetBreakdownData.length > 0 ? (
              <ResponsivePie
                data={budgetBreakdownData}
                margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
                innerRadius={0.5}
                padAngle={0.7}
                cornerRadius={3}
                activeOuterRadiusOffset={8}
                colors={{ scheme: 'nivo' }}
                borderWidth={1}
                borderColor={{ from: 'color', modifiers: [['darker', 0.2]] }}
                arcLinkLabelsSkipAngle={10}
                arcLinkLabelsTextColor="#333333"
                arcLinkLabelsThickness={2}
                arcLinkLabelsColor={{ from: 'color' }}
                arcLabelsSkipAngle={10}
                arcLabelsTextColor={{ from: 'color', modifiers: [['darker', 2]] }}
                legends={[
                  {
                    anchor: 'bottom',
                    direction: 'row',
                    justify: false,
                    translateX: 0,
                    translateY: 56,
                    itemsSpacing: 0,
                    itemWidth: 100,
                    itemHeight: 18,
                    itemTextColor: '#999',
                    itemDirection: 'left-to-right',
                    itemOpacity: 1,
                    symbolSize: 18,
                    symbolShape: 'circle'
                  }
                ]}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                No budget data available
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Category Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Expense Categories</CardTitle>
          <CardDescription>
            Top expense categories by amount
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            {categoryBreakdownData.length > 0 ? (
              <ResponsiveBar
                data={categoryBreakdownData}
                keys={['amount']}
                indexBy="category"
                margin={{ top: 20, right: 20, bottom: 50, left: 60 }}
                padding={0.3}
                valueScale={{ type: 'linear' }}
                colors={{ scheme: 'nivo' }}
                borderColor={{ from: 'color', modifiers: [['darker', 1.6]] }}
                axisTop={null}
                axisRight={null}
                axisBottom={{
                  tickSize: 5,
                  tickPadding: 5,
                  tickRotation: -45,
                  legend: 'Category',
                  legendPosition: 'middle',
                  legendOffset: 40
                }}
                axisLeft={{
                  tickSize: 5,
                  tickPadding: 5,
                  tickRotation: 0,
                  legend: 'Amount',
                  legendPosition: 'middle',
                  legendOffset: -40
                }}
                labelSkipWidth={12}
                labelSkipHeight={12}
                labelTextColor={{ from: 'color', modifiers: [['darker', 1.6]] }}
                legends={[
                  {
                    dataFrom: 'keys',
                    anchor: 'top',
                    direction: 'row',
                    justify: false,
                    translateX: 0,
                    translateY: -20,
                    itemsSpacing: 2,
                    itemWidth: 100,
                    itemHeight: 20,
                    itemDirection: 'left-to-right',
                    itemOpacity: 0.85,
                    symbolSize: 20
                  }
                ]}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                No category data available
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Transaction Type Overview */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-lg">Transaction Overview</CardTitle>
          <CardDescription>
            Summary of all transaction types
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {transactionTypeData.map((item) => (
              <div
                key={item.type}
                className="p-4 rounded-lg border"
                style={{ borderLeftColor: item.color, borderLeftWidth: '4px' }}
              >
                <div className="text-sm font-medium text-gray-600">{item.type}</div>
                <div className="text-2xl font-bold" style={{ color: item.color }}>
                  ${item.amount.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
          
          {/* Additional metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-sm font-medium text-gray-600">Budget Coverage</div>
              <div className="text-xl font-bold text-green-600">
                {summary.total_expenses > 0 
                  ? `${((summary.budgeted_expenses / summary.total_expenses) * 100).toFixed(1)}%`
                  : '0%'
                }
              </div>
              <div className="text-sm text-gray-500">
                {summary.budgeted_expenses.toLocaleString()} of {summary.total_expenses.toLocaleString()} expenses
              </div>
            </div>
            
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-sm font-medium text-gray-600">Net Flow</div>
              <div className={`text-xl font-bold ${
                summary.total_income > summary.total_expenses ? 'text-green-600' : 'text-red-600'
              }`}>
                ${(summary.total_income - summary.total_expenses).toLocaleString()}
              </div>
              <div className="text-sm text-gray-500">
                Income: ${summary.total_income.toLocaleString()} | Expenses: ${summary.total_expenses.toLocaleString()}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
