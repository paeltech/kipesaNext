export function CurrencyTicker() {
  const currencies = [
    { code: "USD", buy: "2469", sell: "2494" },
    { code: "EUR", buy: "2583", sell: "2610" },
    { code: "GBP", buy: "2980", sell: "3010" },
    { code: "AED", buy: "672.33", sell: "679.02" },
    { code: "KES", buy: "16.64", sell: "16.78" },
    { code: "UGX", buy: "0.63", sell: "0.66" },
    { code: "CNY", buy: "0.63", sell: "0.66" },
    { code: "INR", buy: "29.72", sell: "30.12" },
  ]

  return (
    <div className="bg-gray-100 py-2 overflow-hidden">
      <div className="animate-scroll whitespace-nowrap">
        <div className="inline-flex space-x-8 text-sm text-gray-600">
          {[...currencies, ...currencies].map((currency, index) => (
            <span key={index} className="flex-shrink-0">
              <strong>{currency.code}:</strong> Buy {currency.buy} - Sell {currency.sell}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
