import { useState } from 'react'

export default function DailySettlementTab({ settings, today, onSave }) {
  const [totalSales, setTotalSales] = useState(today?.totalSales ?? '')
  const [deliverySales, setDeliverySales] = useState(today?.deliverySales ?? '')
  const [ingredientCost, setIngredientCost] = useState(today?.ingredientCost ?? '')
  const [menuQty, setMenuQty] = useState(() => {
    const init = {}
    ;(settings.menus || []).forEach((m, i) => {
      init[i] = today?.menuQty?.[i] ?? 0
    })
    return init
  })
  const [saved, setSaved] = useState(false)

  const menus = settings.menus || []

  function adjustQty(idx, delta) {
    setMenuQty(prev => ({
      ...prev,
      [idx]: Math.max(0, (prev[idx] ?? 0) + delta),
    }))
    setSaved(false)
  }

  function handleQtyInput(idx, val) {
    const n = parseInt(val, 10)
    setMenuQty(prev => ({ ...prev, [idx]: isNaN(n) ? 0 : Math.max(0, n) }))
    setSaved(false)
  }

  function handleSave() {
    onSave({
      totalSales: Number(totalSales) || 0,
      deliverySales: Number(deliverySales) || 0,
      ingredientCost: Number(ingredientCost) || 0,
      menuQty,
      date: new Date().toLocaleDateString('ko-KR'),
    })
    setSaved(true)
  }

  return (
    <div className="p-4 pb-28 space-y-5">
      <div className="bg-white rounded-2xl shadow-sm p-5">
        <h2 className="text-xl font-bold text-gray-800 mb-4">오늘 매출 입력</h2>
        <div className="space-y-4">
          <BigInputField
            label="오늘 총매출"
            value={totalSales}
            onChange={v => { setTotalSales(v); setSaved(false) }}
            suffix="원"
          />
          <BigInputField
            label="배달 매출"
            value={deliverySales}
            onChange={v => { setDeliverySales(v); setSaved(false) }}
            suffix="원"
            hint="총매출에 포함된 배달 금액"
          />
          <BigInputField
            label="오늘 전체 재료비"
            value={ingredientCost}
            onChange={v => { setIngredientCost(v); setSaved(false) }}
            suffix="원"
          />
        </div>
      </div>

      {menus.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Top 5 메뉴 판매량</h2>
          <div className="space-y-4">
            {menus.map((menu, idx) => (
              <div key={idx} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                <div className="flex-1 mr-3">
                  <p className="text-base font-semibold text-gray-800 leading-tight">{menu.name || `메뉴 ${idx + 1}`}</p>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {Number(menu.price).toLocaleString()}원
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => adjustQty(idx, -1)}
                    className="w-11 h-11 rounded-xl bg-gray-200 text-gray-700 text-2xl font-bold flex items-center justify-center active:scale-90 transition-transform select-none"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={menuQty[idx] ?? 0}
                    onChange={e => handleQtyInput(idx, e.target.value)}
                    className="w-14 h-11 text-center text-xl font-bold border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    onClick={() => adjustQty(idx, 1)}
                    className="w-11 h-11 rounded-xl bg-blue-600 text-white text-2xl font-bold flex items-center justify-center active:scale-90 transition-transform select-none"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {menus.length === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-5 text-center">
          <p className="text-yellow-700 font-semibold text-base">
            설정 탭에서 집중 관리 메뉴를 먼저 등록해 주세요.
          </p>
        </div>
      )}

      <button
        onClick={handleSave}
        className={`w-full py-5 rounded-2xl text-xl font-bold transition-all active:scale-95 ${
          saved
            ? 'bg-green-500 text-white'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        }`}
      >
        {saved ? '✓ 정산 완료!' : '정산 완료'}
      </button>
    </div>
  )
}

function BigInputField({ label, value, onChange, suffix, hint }) {
  return (
    <div className="space-y-1">
      <label className="block text-base font-bold text-gray-700">{label}</label>
      {hint && <p className="text-sm text-gray-500">{hint}</p>}
      <div className="relative">
        <input
          type="number"
          inputMode="numeric"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="0"
          className="w-full border-2 border-gray-300 rounded-xl px-4 py-4 text-xl font-semibold focus:border-blue-500 focus:outline-none pr-12"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 text-base font-medium">
          {suffix}
        </span>
      </div>
    </div>
  )
}
