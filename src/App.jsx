import { useState } from 'react'
import { useLocalStorage } from './hooks/useLocalStorage'
import SettingsTab from './components/SettingsTab'
import DailySettlementTab from './components/DailySettlementTab'
import DashboardTab from './components/DashboardTab'
import MarginCalculatorTab from './components/MarginCalculatorTab'

const TABS = [
  { id: 'daily', label: '일일정산', icon: '📝' },
  { id: 'dashboard', label: '대시보드', icon: '📊' },
  { id: 'calculator', label: '마진계산기', icon: '🧮' },
  { id: 'settings', label: '설정', icon: '⚙️' },
]

const DEFAULT_SETTINGS = {
  fixedCosts: { rent: '', labor: '', utilities: '' },
  menus: [],
}

const DEFAULT_TODAY = {
  totalSales: '',
  deliverySales: '',
  ingredientCost: '',
  menuQty: {},
  date: '',
}

export default function App() {
  const [activeTab, setActiveTab] = useState('daily')
  const [settings, setSettings] = useLocalStorage('mjn_settings', DEFAULT_SETTINGS)
  const [today, setToday] = useLocalStorage('mjn_today', DEFAULT_TODAY)

  function handleSaveSettings(newSettings) {
    setSettings(newSettings)
  }

  function handleSaveToday(newToday) {
    setToday(newToday)
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-gray-50 relative">
      {/* 헤더 */}
      <header className="bg-blue-600 text-white px-5 pt-8 pb-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">마진 노트</h1>
            <p className="text-blue-200 text-sm mt-0.5">자영업자 마진 계산기</p>
          </div>
          <div className="text-right">
            <p className="text-blue-100 text-xs">
              {new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })}
            </p>
          </div>
        </div>
      </header>

      {/* 탭 콘텐츠 */}
      <main className="overflow-y-auto">
        {activeTab === 'daily' && (
          <DailySettlementTab
            settings={settings}
            today={today}
            onSave={handleSaveToday}
          />
        )}
        {activeTab === 'dashboard' && (
          <DashboardTab
            settings={settings}
            today={today}
          />
        )}
        {activeTab === 'calculator' && (
          <MarginCalculatorTab />
        )}
        {activeTab === 'settings' && (
          <SettingsTab
            settings={settings}
            onSave={handleSaveSettings}
          />
        )}
      </main>

      {/* 하단 네비게이션 */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-200 z-20">
        <div className="grid grid-cols-4">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center py-3 gap-0.5 transition-colors active:scale-95 ${
                activeTab === tab.id
                  ? 'text-blue-600 border-t-2 border-blue-600'
                  : 'text-gray-500 border-t-2 border-transparent'
              }`}
            >
              <span className="text-2xl leading-none">{tab.icon}</span>
              <span className={`text-xs font-semibold leading-none ${
                activeTab === tab.id ? 'text-blue-600' : 'text-gray-500'
              }`}>
                {tab.label}
              </span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
