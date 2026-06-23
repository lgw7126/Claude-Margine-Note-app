import { useState } from 'react'

export default function MarginCalculatorTab() {
  const [menuName, setMenuName] = useState('')
  const [price, setPrice] = useState('')
  const [cost, setCost] = useState('')

  const p = Number(price) || 0
  const c = Number(cost) || 0

  // 매장 판매
  const storeMargin = p - c
  const storeRate = p > 0 ? (storeMargin / p) * 100 : 0

  // 배달 판매 (수수료 25%)
  const deliveryFee = p * 0.25
  const deliveryMargin = p - c - deliveryFee
  const deliveryRate = p > 0 ? (deliveryMargin / p) * 100 : 0

  const hasResult = p > 0 && c >= 0

  const storeColor =
    !hasResult ? 'bg-gray-100'
    : storeRate >= 30 ? 'bg-green-50 border-green-400'
    : storeRate >= 20 ? 'bg-yellow-50 border-yellow-400'
    : 'bg-red-50 border-red-400'

  const deliveryColor =
    !hasResult ? 'bg-gray-100'
    : deliveryRate >= 30 ? 'bg-green-50 border-green-400'
    : deliveryRate >= 20 ? 'bg-yellow-50 border-yellow-400'
    : 'bg-red-50 border-red-400'

  const storeTextColor =
    !hasResult ? 'text-gray-400'
    : storeRate >= 30 ? 'text-green-700'
    : storeRate >= 20 ? 'text-yellow-700'
    : 'text-red-600'

  const deliveryTextColor =
    !hasResult ? 'text-gray-400'
    : deliveryRate >= 30 ? 'text-green-700'
    : deliveryRate >= 20 ? 'text-yellow-700'
    : 'text-red-600'

  function handleReset() {
    setMenuName('')
    setPrice('')
    setCost('')
  }

  // 가격 인상 제안 (배달 마진율 20% 확보)
  const suggestedPrice =
    p > 0 && c > 0 && deliveryRate < 20
      ? Math.ceil(c / (1 - 0.25 - 0.20) / 100) * 100
      : null

  return (
    <div className="p-4 pb-28 space-y-5">
      <section className="bg-white rounded-2xl shadow-sm p-5">
        <h2 className="text-xl font-bold text-gray-800 mb-4">메뉴 수익성 계산기</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-base font-bold text-gray-700 mb-1">메뉴 이름</label>
            <input
              type="text"
              value={menuName}
              onChange={e => setMenuName(e.target.value)}
              placeholder="예: 된장찌개"
              className="w-full border-2 border-gray-300 rounded-xl px-4 py-4 text-lg focus:border-blue-500 focus:outline-none"
            />
          </div>
          <BigInput label="판매가" value={price} onChange={setPrice} />
          <BigInput label="재료비" value={cost} onChange={setCost} />
        </div>
      </section>

      {/* 결과 비교 */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-gray-700 px-1">판매 방식별 마진 비교</h2>

        <div className="grid grid-cols-2 gap-3">
          {/* 매장 판매 */}
          <div className={`rounded-2xl border-2 p-4 ${storeColor}`}>
            <div className="flex items-center gap-1 mb-3">
              <span className="text-xl">🏪</span>
              <span className="text-sm font-bold text-gray-700">매장 판매</span>
            </div>
            <p className={`text-3xl font-extrabold ${storeTextColor} leading-none`}>
              {hasResult ? `${storeRate.toFixed(1)}%` : '—'}
            </p>
            <p className="text-xs text-gray-500 mt-1">마진율</p>
            <p className={`text-lg font-bold mt-2 ${storeTextColor}`}>
              {hasResult ? `${storeMargin.toLocaleString()}원` : '—'}
            </p>
            <p className="text-xs text-gray-500">1개당 마진</p>
          </div>

          {/* 배달 판매 */}
          <div className={`rounded-2xl border-2 p-4 ${deliveryColor}`}>
            <div className="flex items-center gap-1 mb-3">
              <span className="text-xl">🛵</span>
              <span className="text-sm font-bold text-gray-700">배달 판매</span>
            </div>
            <p className={`text-3xl font-extrabold ${deliveryTextColor} leading-none`}>
              {hasResult ? `${deliveryRate.toFixed(1)}%` : '—'}
            </p>
            <p className="text-xs text-gray-500 mt-1">마진율 (수수료 25%)</p>
            <p className={`text-lg font-bold mt-2 ${deliveryTextColor}`}>
              {hasResult ? `${deliveryMargin.toLocaleString()}원` : '—'}
            </p>
            <p className="text-xs text-gray-500">1개당 마진</p>
          </div>
        </div>
      </section>

      {/* 시각적 마진율 비교 바 */}
      {hasResult && (
        <section className="bg-white rounded-2xl shadow-sm p-5 space-y-4">
          <h3 className="text-base font-bold text-gray-700">마진율 시각 비교</h3>

          <MarginBar label="🏪 매장" rate={storeRate} />
          <MarginBar label="🛵 배달" rate={deliveryRate} />

          {/* 기준선 설명 */}
          <div className="flex gap-4 text-xs text-gray-500 pt-1">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-red-400 inline-block"></span>20% 미만 위험</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-yellow-400 inline-block"></span>20~30% 주의</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-green-500 inline-block"></span>30%+ 양호</span>
          </div>

          {/* 세부 계산 내역 */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
            <p className="font-bold text-gray-700 mb-2">계산 내역</p>
            <CalcRow label="판매가" value={p} />
            <CalcRow label="재료비" value={c} negative />
            {hasResult && (
              <CalcRow label="배달 수수료 (25%)" value={Math.round(deliveryFee)} negative info="배달 전용" />
            )}
            <div className="border-t border-gray-200 pt-2 mt-2">
              <CalcRow label="매장 마진" value={storeMargin} highlight />
              <CalcRow label="배달 마진" value={Math.round(deliveryMargin)} highlight />
            </div>
          </div>
        </section>
      )}

      {/* 가격 인상 제안 */}
      {suggestedPrice && (
        <div className="bg-orange-50 border-2 border-orange-300 rounded-2xl p-4">
          <p className="text-orange-700 font-bold text-base mb-1">💡 가격 인상 제안</p>
          <p className="text-orange-600 text-sm">
            배달 마진율 20% 확보를 위해{' '}
            <span className="font-extrabold text-orange-700 text-base">
              {suggestedPrice.toLocaleString()}원
            </span>{' '}
            이상으로 가격 책정을 검토해 보세요.
          </p>
        </div>
      )}

      <button
        onClick={handleReset}
        className="w-full py-4 rounded-2xl text-base font-bold border-2 border-gray-300 text-gray-600 active:scale-95 transition-transform"
      >
        초기화
      </button>
    </div>
  )
}

function BigInput({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-base font-bold text-gray-700 mb-1">{label}</label>
      <div className="relative">
        <input
          type="number"
          inputMode="numeric"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="0"
          className="w-full border-2 border-gray-300 rounded-xl px-4 py-4 text-xl font-semibold focus:border-blue-500 focus:outline-none pr-12"
        />
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">원</span>
      </div>
    </div>
  )
}

function MarginBar({ label, rate }) {
  const clamped = Math.max(0, Math.min(100, rate))
  const barColor =
    rate < 20 ? 'bg-red-400'
    : rate < 30 ? 'bg-yellow-400'
    : 'bg-green-500'

  return (
    <div>
      <div className="flex justify-between mb-1">
        <span className="text-sm font-semibold text-gray-700">{label}</span>
        <span className={`text-sm font-bold ${rate < 20 ? 'text-red-600' : rate < 30 ? 'text-yellow-600' : 'text-green-600'}`}>
          {rate.toFixed(1)}%
        </span>
      </div>
      <div className="h-7 bg-gray-200 rounded-full overflow-hidden relative">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${clamped}%` }}
        />
        {/* 20% 기준선 */}
        <div className="absolute top-0 bottom-0 w-0.5 bg-gray-500 opacity-50" style={{ left: '20%' }} />
        {/* 30% 기준선 */}
        <div className="absolute top-0 bottom-0 w-0.5 bg-gray-500 opacity-30" style={{ left: '30%' }} />
      </div>
    </div>
  )
}

function CalcRow({ label, value, negative, info, highlight }) {
  return (
    <div className="flex justify-between items-center">
      <span className={`${highlight ? 'font-bold text-gray-800' : 'text-gray-600'}`}>
        {label}
        {info && <span className="text-xs text-gray-400 ml-1">({info})</span>}
      </span>
      <span className={`font-bold ${negative ? 'text-red-500' : highlight ? 'text-blue-700' : 'text-gray-700'}`}>
        {negative ? '−' : ''}{Math.abs(value).toLocaleString()}원
      </span>
    </div>
  )
}
