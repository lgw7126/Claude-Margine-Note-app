import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ResponsiveContainer,
} from 'recharts'

export default function DashboardTab({ settings, today }) {
  const menus = settings.menus || []
  const fixedCosts = settings.fixedCosts || {}
  const dailyFixed =
    ((Number(fixedCosts.rent) || 0) +
      (Number(fixedCosts.labor) || 0) +
      (Number(fixedCosts.utilities) || 0)) /
    30

  const totalSales = Number(today?.totalSales) || 0
  const deliverySales = Number(today?.deliverySales) || 0
  const ingredientCost = Number(today?.ingredientCost) || 0
  const deliveryFee = deliverySales * 0.25

  const netProfit = totalSales - ingredientCost - dailyFixed - deliveryFee

  const deliveryRatio = totalSales > 0 ? (deliverySales / totalSales) * 100 : 0
  const isDeliveryHigh = deliveryRatio > 50
  const isLoss = netProfit < 0

  const hasData = totalSales > 0

  // Top5 메뉴별 마진 데이터
  const chartData = menus
    .map((menu, idx) => {
      const qty = Number(today?.menuQty?.[idx]) || 0
      const price = Number(menu.price) || 0
      const cost = Number(menu.cost) || 0
      const marginPerUnit = price - cost
      const totalMargin = marginPerUnit * qty
      const marginRate = price > 0 ? (marginPerUnit / price) * 100 : 0
      return {
        name: menu.name || `메뉴${idx + 1}`,
        totalMargin,
        marginRate,
        qty,
      }
    })
    .filter(d => d.qty > 0)

  return (
    <div className="p-4 pb-28 space-y-5">
      {/* 경고 배지 */}
      {hasData && (isDeliveryHigh || isLoss) && (
        <div className="space-y-2">
          {isLoss && (
            <AlertBadge
              icon="⚠️"
              text={`오늘 적자입니다! 순수익 ${Math.abs(Math.round(netProfit)).toLocaleString()}원 손실`}
            />
          )}
          {isDeliveryHigh && (
            <AlertBadge
              icon="🛵"
              text={`배달 매출 비중 ${deliveryRatio.toFixed(0)}% — 수수료 부담 과다`}
            />
          )}
        </div>
      )}

      {/* 오늘 요약 */}
      <section className="bg-white rounded-2xl shadow-sm p-5">
        <h2 className="text-xl font-bold text-gray-800 mb-4">
          오늘 요약{' '}
          <span className="text-sm font-normal text-gray-400">
            {today?.date || ''}
          </span>
        </h2>

        {!hasData ? (
          <p className="text-center text-gray-400 py-6 text-base">
            일일정산 탭에서 오늘 매출을 입력해 주세요.
          </p>
        ) : (
          <div className="space-y-3">
            <SummaryRow label="총매출" value={totalSales} color="text-gray-800" large />
            <div className="border-t border-gray-100 pt-3 space-y-2">
              <SummaryRow label="재료비" value={-ingredientCost} color="text-red-500" />
              <SummaryRow label="일일 고정비" value={-Math.round(dailyFixed)} color="text-orange-500" />
              <SummaryRow
                label={`배달 수수료 (${deliveryRatio.toFixed(0)}%)`}
                value={-Math.round(deliveryFee)}
                color="text-orange-500"
              />
            </div>
            <div className="border-t-2 border-gray-800 pt-3">
              <SummaryRow
                label="오늘의 순수익"
                value={Math.round(netProfit)}
                color={isLoss ? 'text-red-600' : 'text-blue-700'}
                large
                bold
              />
            </div>
          </div>
        )}
      </section>

      {/* 고정비 정보 */}
      {dailyFixed > 0 && (
        <section className="bg-blue-50 rounded-2xl p-4">
          <p className="text-sm text-blue-600 font-semibold">
            일일 고정비 {Math.round(dailyFixed).toLocaleString()}원 (월 고정비 ÷ 30)
          </p>
        </section>
      )}

      {/* Top5 수익 기여도 */}
      {chartData.length > 0 && (
        <section className="bg-white rounded-2xl shadow-sm p-5">
          <h2 className="text-xl font-bold text-gray-800 mb-1">Top 5 수익 기여도</h2>
          <p className="text-sm text-gray-500 mb-4">
            빨간색 = 마진율 20% 미만 메뉴
          </p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={chartData}
              margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
              barSize={36}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={v => `${(v / 1000).toFixed(0)}천`}
                tick={{ fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={40}
              />
              <Tooltip
                formatter={(value, name, props) => {
                  const d = props.payload
                  return [
                    `${value.toLocaleString()}원 (마진율 ${d.marginRate.toFixed(1)}%)`,
                    '총 마진',
                  ]
                }}
                labelStyle={{ fontWeight: 700 }}
              />
              <Bar dataKey="totalMargin" radius={[8, 8, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={entry.marginRate < 20 ? '#ef4444' : '#2563eb'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {/* 메뉴별 상세 */}
          <div className="mt-4 space-y-2">
            {chartData.map((d, i) => (
              <div
                key={i}
                className={`flex items-center justify-between rounded-xl px-4 py-3 ${
                  d.marginRate < 20 ? 'bg-red-50' : 'bg-gray-50'
                }`}
              >
                <div>
                  <span className={`font-semibold text-base ${d.marginRate < 20 ? 'text-red-600' : 'text-gray-800'}`}>
                    {d.name}
                  </span>
                  <span className="text-sm text-gray-500 ml-2">{d.qty}개 판매</span>
                </div>
                <div className="text-right">
                  <p className={`font-bold text-base ${d.marginRate < 20 ? 'text-red-600' : 'text-blue-700'}`}>
                    {d.totalMargin.toLocaleString()}원
                  </p>
                  <p className={`text-sm font-semibold ${d.marginRate < 20 ? 'text-red-500' : 'text-gray-500'}`}>
                    마진율 {d.marginRate.toFixed(1)}%
                    {d.marginRate < 20 && ' ⚠️'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {!hasData && chartData.length === 0 && (
        <div className="text-center py-10 text-gray-400">
          <p className="text-5xl mb-3">📊</p>
          <p className="text-lg font-semibold">데이터가 없습니다</p>
          <p className="text-sm mt-1">일일정산 탭에서 오늘 매출을 입력하세요</p>
        </div>
      )}
    </div>
  )
}

function AlertBadge({ icon, text }) {
  return (
    <div className="bg-red-100 border-2 border-red-400 rounded-xl px-4 py-3 flex items-center gap-2">
      <span className="text-xl">{icon}</span>
      <span className="text-red-700 font-bold text-sm leading-tight">{text}</span>
    </div>
  )
}

function SummaryRow({ label, value, color, large, bold }) {
  const absValue = Math.abs(value)
  const sign = value < 0 ? '−' : ''
  return (
    <div className="flex items-center justify-between">
      <span className={`text-gray-600 ${large ? 'text-base font-semibold' : 'text-sm'}`}>{label}</span>
      <span className={`${color} ${large ? 'text-2xl' : 'text-lg'} ${bold ? 'font-extrabold' : 'font-bold'}`}>
        {sign}{absValue.toLocaleString()}원
      </span>
    </div>
  )
}
