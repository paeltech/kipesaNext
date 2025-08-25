import { MoreVertical } from "lucide-react"

interface AccountItemProps {
  logo: string
  name: string
  amount: string
  bgColor?: string
}

export default function AccountItem({ logo, name, amount, bgColor = "bg-gray-100" }: AccountItemProps) {
  return (
    <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200">
      <div className="flex items-center gap-3">
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${bgColor}`}>
          <img src={logo || "/placeholder.svg"} alt={name} className="w-8 h-8" />
        </div>
        <div>
          <div className="font-medium text-gray-900">{name}</div>
          <div className="text-2xl font-semibold text-gray-900">{amount}</div>
        </div>
      </div>
      <button className="p-2 hover:bg-gray-100 rounded-lg">
        <MoreVertical className="w-5 h-5 text-gray-400" />
      </button>
    </div>
  )
}
