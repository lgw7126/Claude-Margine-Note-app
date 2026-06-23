import { useState } from 'react'

const DEFAULT_MENU = { name: '', price: '', cost: '' }

export default function SettingsTab({ settings, onSave }) {
  const [fixedCosts, setFixedCosts] = useState({
    rent: settings.fixedCosts?.rent ?? '',
    labor: settings.fixedCosts?.labor ?? '',
    utilities: settings.fixedCosts?.utilities ?? '',
  })
  const [menus, setMenus] = useState(
    settings.menus?.length
      ? settings.menus.map(m => ({ ...m }))
      : [{ ...DEFAULT_MENU }]
  )
  const [saved, setSaved] = useState(false)

  const dailyFixed =
    ((Number(fixedCosts.rent) || 0) +
      (Number(fixedCosts.labor) || 0) +
      (Number(fixedCosts.utilities) || 0)) /
    30

  function handleFixedChange(field, val) {
    setFixedCosts(prev => ({ ...prev, [field]: val }))
    setSaved(false)
  }

  function handleMenuChange(idx, field, val) {
    setMenus(prev => {
      const next = [...prev]
      next[idx] = { ...next[idx], [field]: val }
      return next
    })
    setSaved(false)
  }

  function addMenu() {
    if (menus.length < 5) setMenus(prev => [...prev, { ...DEFAULT_MENU }])
  }

  function removeMenu(idx) {
    setMenus(prev => prev.filter((_, i) => i !== idx))
    setSaved(false)
  }

  function handleSave() {
    const validMenus = menus.filter(m => m.name.trim())
    onSave({ fixedCosts, menus: validMenus })
    setSaved(true)
  }

  return (
    <div className="p-4 pb-28 space-y-6">
      {/* 매장 고정비 */}
      <section className="bg-white rounded-2xl shadow-sm p-5">
        <h2 className="text-xl font-bold text-gray-800 mb-4">매장 고정비 (월)</h2>
        <div className="space-y-4">
          <InputField
            label="월 임대료"
            value={fixedCosts.rent}
            onChange={v => handleFixedChange('rent', v)}
            suffix="원"
          />
          <InputField
            label="월 인건비"
            value={fixedCosts.labor}
            onChange={v => handleFixedChange('labor', v)}
            suffix="원"
          />
          <InputField
            label="공과금 (월)"
            value={fixedCosts.utilities}
            onChange={v => handleFixedChange('utilities', v)}
            suffix="원"
          />
        </div>

        <div className="mt-5 bg-blue-50 rounded-xl p-4 flex items-center justify-between">
          <span className="text-base font-semibold text-blue-700">일일 고정비</span>
          <span className="text-2xl font-bold text-blue-700">
            {dailyFixed > 0 ? `${Math.round(dailyFixed).toLocaleString()}원` : '—'}
          </span>
        </div>
      </section>

      {/* 집중 관리 메뉴 Top 5 */}
      <section className="bg-white rounded-2xl shadow-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800">집중 관리 메뉴 Top 5</h2>
          {menus.length < 5 && (
            <button
              onClick={addMenu}
              className="flex items-center gap-1 bg-blue-600 text-white text-sm font-semibold px-3 py-2 rounded-xl active:scale-95 transition-transform"
            >
              <span className="text-lg leading-none">+</span> 메뉴 추가
            </button>
          )}
        </div>

        <div className="space-y-5">
          {menus.map((menu, idx) => (
            <div key={idx} className="border border-gray-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-gray-700">메뉴 {idx + 1}</span>
                {menus.length > 1 && (
                  <button
                    onClick={() => removeMenu(idx)}
                    className="text-red-500 text-sm font-semibold px-2 py-1 rounded-lg active:scale-95 transition-transform"
                  >
                    삭제
                  </button>
                )}
              </div>
              <input
                type="text"
                placeholder="메뉴 이름"
                value={menu.name}
                onChange={e => handleMenuChange(idx, 'name', e.target.value)}
                className="w-full border-2 border-gray-300 rounded-xl px-4 py-3 text-base focus:border-blue-500 focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <InputField
                  label="판매가"
                  value={menu.price}
                  onChange={v => handleMenuChange(idx, 'price', v)}
                  suffix="원"
                  compact
                />
                <InputField
                  label="재료비"
                  value={menu.cost}
                  onChange={v => handleMenuChange(idx, 'cost', v)}
                  suffix="원"
                  compact
                />
              </div>
              {menu.price && menu.cost && (
                <div className="bg-gray-50 rounded-lg p-3 flex justify-between text-sm">
                  <span className="text-gray-600">마진율</span>
                  <span className={`font-bold ${
                    ((Number(menu.price) - Number(menu.cost)) / Number(menu.price)) * 100 < 20
                      ? 'text-red-500' : 'text-green-600'
                  }`}>
                    {(((Number(menu.price) - Number(menu.cost)) / Number(menu.price)) * 100).toFixed(1)}%
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <button
        onClick={handleSave}
        className={`w-full py-5 rounded-2xl text-xl font-bold transition-all active:scale-95 ${
          saved
            ? 'bg-green-500 text-white'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        }`}
      >
        {saved ? '✓ 저장 완료!' : '설정 저장하기'}
      </button>
    </div>
  )
}

function InputField({ label, value, onChange, suffix, compact }) {
  return (
    <div className="space-y-1">
      <label className={`block font-semibold text-gray-700 ${compact ? 'text-sm' : 'text-base'}`}>
        {label}
      </label>
      <div className="relative">
        <input
          type="number"
          inputMode="numeric"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="0"
          className={`w-full border-2 border-gray-300 rounded-xl px-4 ${
            compact ? 'py-3 text-base pr-8' : 'py-4 text-lg pr-10'
          } focus:border-blue-500 focus:outline-none`}
        />
        <span className={`absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 ${compact ? 'text-sm' : 'text-base'}`}>
          {suffix}
        </span>
      </div>
    </div>
  )
}
