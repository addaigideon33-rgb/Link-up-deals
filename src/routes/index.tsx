import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect, useCallback } from 'react'

export const Route = createFileRoute('/')({
  component: LinkUpDeals,
})

// ─── Data ──────────────────────────────────────────────────────────────────

type Network = 'MTN' | 'AirtelTigo' | 'Telecel'

interface DataPackage {
  id: string
  data: string
  price: number
  validity: string
  popular?: boolean
}

interface Order {
  id: string
  recipientPhone: string
  momoNumber: string
  whatsappNumber?: string
  network: Network
  package: DataPackage
  timestamp: number
  delivered: boolean
}

const PACKAGES: DataPackage[] = [
  { id: 'p1', data: '500MB', price: 3.00, validity: '1 Day' },
  { id: 'p2', data: '1GB', price: 5.00, validity: '1 Day', popular: true },
  { id: 'p3', data: '2GB', price: 10.00, validity: '3 Days' },
  { id: 'p4', data: '5GB', price: 21.00, validity: '7 Days' },
  { id: 'p5', data: '10GB', price: 39.00, validity: '30 Days' },
  { id: 'p6', data: '20GB', price: 73.00, validity: '30 Days' },
]

const NETWORKS: { id: Network; color: string; bgColor: string; logo: string }[] = [
  { id: 'MTN', color: '#ffcc00', bgColor: '#fffbeb', logo: '🟡' },
  { id: 'AirtelTigo', color: '#e63946', bgColor: '#fff1f2', logo: '🔴' },
  { id: 'Telecel', color: '#0a8f4f', bgColor: '#f0fdf7', logo: '🟢' },
]

const MOMO_NUMBER = '0554097854'
const ADMIN_PIN = '9090'
const STORAGE_KEY = 'linkup_orders'

// ─── Helpers ───────────────────────────────────────────────────────────────

function generateOrderId(): string {
  return 'LU-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase()
}

function getOrders(): Order[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

function saveOrders(orders: Order[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
}

function formatGHC(amount: number): string {
  return `GHC ${amount.toFixed(2)}`
}

function whatsappLink(phone: string, message: string): string {
  const clean = phone.replace(/\D/g, '')
  const intl = clean.startsWith('0') ? '233' + clean.slice(1) : clean
  return `https://wa.me/${intl}?text=${encodeURIComponent(message)}`
}

function buildPaymentPrompt(pkg: DataPackage, network: Network, recipientPhone: string): string {
  return `Hi! Please send ${formatGHC(pkg.price)} to MoMo number ${MOMO_NUMBER} for a ${pkg.data} (${pkg.validity}) ${network} data bundle to ${recipientPhone}. Reply here once payment is done. Thank you! 🙏`
}

// ─── Navbar ────────────────────────────────────────────────────────────────

function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <nav
      className={`sticky top-0 z-50 bg-white transition-shadow duration-300 ${scrolled ? 'navbar-shadow' : ''}`}
    >
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-syne font-bold text-lg"
            style={{ background: 'linear-gradient(135deg, #065f35, #0a8f4f)' }}
          >
            L
          </div>
          <span className="font-syne font-bold text-xl" style={{ color: '#0a8f4f' }}>
            Link-up Deals
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full text-white"
            style={{ background: 'linear-gradient(135deg, #0a8f4f, #0fba68)' }}
          >
            <span>⚡</span> Fast Delivery
          </span>
        </div>
      </div>
    </nav>
  )
}

// ─── Hero ──────────────────────────────────────────────────────────────────

function Hero({ onOrder }: { onOrder: () => void }) {
  return (
    <section className="hero-gradient text-white py-14 px-4 relative overflow-hidden">
      {/* Decorative circles */}
      <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full opacity-10" style={{ background: 'white' }} />
      <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full opacity-10" style={{ background: 'white' }} />

      <div className="max-w-5xl mx-auto relative z-10 text-center animate-fade-in-up">
        <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-1.5 text-sm font-medium mb-5">
          <span>🇬🇭</span> Ghana's #1 Data Bundle Service
        </div>
        <h1 className="font-syne font-extrabold text-4xl md:text-5xl mb-4 leading-tight">
          Buy Data Bundles<br />
          <span className="text-green-200">Instantly</span>
        </h1>
        <p className="text-green-100 text-lg mb-8 max-w-md mx-auto font-dm">
          MTN, AirtelTigo & Telecel bundles delivered to your phone in 5–15 minutes via Mobile Money.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
          {[
            { icon: '📱', text: 'All Networks' },
            { icon: '💸', text: 'Affordable Prices' },
            { icon: '⚡', text: '5-15 Min Delivery' },
          ].map(item => (
            <div key={item.text} className="flex items-center gap-2 bg-white/15 rounded-lg px-4 py-2 text-sm font-medium">
              <span>{item.icon}</span> {item.text}
            </div>
          ))}
        </div>
        <button
          onClick={onOrder}
          className="font-syne font-bold px-8 py-3.5 rounded-2xl text-base bg-white transition-all duration-200 hover:scale-105 active:scale-95 pulse-green"
          style={{ color: '#0a8f4f' }}
        >
          Order Now →
        </button>
      </div>
    </section>
  )
}

// ─── Network Tabs ──────────────────────────────────────────────────────────

function NetworkTabs({
  active,
  onChange,
}: {
  active: Network
  onChange: (n: Network) => void
}) {
  return (
    <div className="max-w-5xl mx-auto px-4 mt-8">
      <h2 className="font-syne font-bold text-2xl text-center mb-5" style={{ color: '#1a2e1f' }}>
        Choose Your Network
      </h2>
      <div className="flex rounded-2xl bg-white p-1.5 gap-1 shadow-sm border border-gray-100 max-w-sm mx-auto">
        {NETWORKS.map(n => (
          <button
            key={n.id}
            onClick={() => onChange(n.id)}
            className={`flex-1 py-2.5 px-3 rounded-xl text-sm font-semibold font-dm transition-all duration-200 ${
              active === n.id ? 'text-white shadow-md' : 'text-gray-500 hover:text-gray-700'
            }`}
            style={
              active === n.id
                ? { background: 'linear-gradient(135deg, #0a8f4f, #0fba68)' }
                : {}
            }
          >
            {n.logo} {n.id}
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── Package Grid ──────────────────────────────────────────────────────────

function PackageGrid({
  network,
  selected,
  onSelect,
}: {
  network: Network
  selected: DataPackage | null
  onSelect: (pkg: DataPackage) => void
}) {
  return (
    <div className="max-w-5xl mx-auto px-4 mt-6">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {PACKAGES.map((pkg, i) => {
          const isSelected = selected?.id === pkg.id
          return (
            <div
              key={pkg.id}
              onClick={() => onSelect(pkg)}
              className={`package-card relative bg-white rounded-2xl p-4 border-2 animate-fade-in-up ${
                isSelected ? 'selected' : 'border-gray-100'
              }`}
              style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'both' }}
            >
              {pkg.popular && (
                <span
                  className="absolute -top-2.5 left-1/2 -translate-x-1/2 text-xs font-bold text-white px-3 py-0.5 rounded-full whitespace-nowrap"
                  style={{ background: 'linear-gradient(135deg, #0a8f4f, #0fba68)' }}
                >
                  ⭐ Popular
                </span>
              )}
              <div
                className="text-2xl font-extrabold font-syne mb-0.5"
                style={{ color: isSelected ? '#0a8f4f' : '#1a2e1f' }}
              >
                {pkg.data}
              </div>
              <div className="text-xs text-gray-400 mb-3 font-dm">{pkg.validity}</div>
              <div
                className="text-lg font-bold font-syne"
                style={{ color: '#0a8f4f' }}
              >
                {formatGHC(pkg.price)}
              </div>
              {isSelected && (
                <div
                  className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs"
                  style={{ background: '#0a8f4f' }}
                >
                  ✓
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Order Form ────────────────────────────────────────────────────────────

interface OrderFormData {
  recipientPhone: string
  momoNumber: string
  notifyNumber: string
}

function OrderForm({
  network,
  selectedPackage,
  onSubmit,
  formData,
  onChange,
}: {
  network: Network
  selectedPackage: DataPackage | null
  onSubmit: (data: OrderFormData) => void
  formData: OrderFormData
  onChange: (data: OrderFormData) => void
}) {
  const [errors, setErrors] = useState<Partial<OrderFormData>>({})
  const [submitting, setSubmitting] = useState(false)

  const validate = (): boolean => {
    const e: Partial<OrderFormData> = {}
    if (!formData.recipientPhone.match(/^0[2-9]\d{8}$/)) {
      e.recipientPhone = 'Enter a valid Ghanaian phone number (e.g. 0241234567)'
    }
    if (!formData.momoNumber.match(/^0[2-9]\d{8}$/)) {
      e.momoNumber = 'Enter a valid MoMo number (e.g. 0551234567)'
    }
    if (formData.notifyNumber && !formData.notifyNumber.match(/^0[2-9]\d{8}$/)) {
      e.notifyNumber = 'Enter a valid phone number'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPackage) return
    if (!validate()) return
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 800))
    setSubmitting(false)
    onSubmit(formData)
  }

  // WhatsApp deep link when MoMo number is complete
  const showWhatsApp =
    selectedPackage &&
    formData.momoNumber.match(/^0[2-9]\d{8}$/) &&
    formData.recipientPhone.match(/^0[2-9]\d{8}$/)

  const waLink = showWhatsApp
    ? whatsappLink(
        formData.momoNumber,
        buildPaymentPrompt(selectedPackage!, network, formData.recipientPhone)
      )
    : null

  return (
    <div className="max-w-5xl mx-auto px-4 mt-8" id="order-form">
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-syne font-bold text-xl mb-5" style={{ color: '#1a2e1f' }}>
          📋 Order Details
        </h2>
        {!selectedPackage && (
          <div
            className="mb-4 flex items-center gap-2 text-sm px-4 py-3 rounded-xl font-dm"
            style={{ background: '#fff9e6', color: '#b45309' }}
          >
            ⚠️ Please select a data package above first
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Recipient Phone */}
          <div>
            <label className="block text-sm font-semibold mb-1.5 font-dm" style={{ color: '#374151' }}>
              Recipient Phone Number *
            </label>
            <input
              type="tel"
              placeholder="0241234567"
              value={formData.recipientPhone}
              onChange={e => onChange({ ...formData, recipientPhone: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-dm transition-all"
              maxLength={10}
            />
            {errors.recipientPhone && (
              <p className="text-xs mt-1 font-dm" style={{ color: '#e63946' }}>{errors.recipientPhone}</p>
            )}
            <p className="text-xs text-gray-400 mt-1 font-dm">The number that will receive the data bundle</p>
          </div>

          {/* MoMo Payment Number */}
          <div>
            <label className="block text-sm font-semibold mb-1.5 font-dm" style={{ color: '#374151' }}>
              MoMo Payment Number *
            </label>
            <input
              type="tel"
              placeholder="0551234567"
              value={formData.momoNumber}
              onChange={e => onChange({ ...formData, momoNumber: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-dm transition-all"
              maxLength={10}
            />
            {errors.momoNumber && (
              <p className="text-xs mt-1 font-dm" style={{ color: '#e63946' }}>{errors.momoNumber}</p>
            )}
            <p className="text-xs text-gray-400 mt-1 font-dm">The number you'll pay from via Mobile Money</p>
          </div>

          {/* WhatsApp prompt */}
          {waLink && (
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-white animate-slide-down"
              style={{ background: '#25d366' }}
            >
              <span className="text-xl">💬</span>
              <div>
                <div className="font-dm">Send Payment Prompt via WhatsApp</div>
                <div className="text-xs font-normal opacity-80 font-dm">Tap to open WhatsApp with payment message</div>
              </div>
              <span className="ml-auto">→</span>
            </a>
          )}

          {/* WhatsApp/SMS notify number */}
          <div>
            <label className="block text-sm font-semibold mb-1.5 font-dm" style={{ color: '#374151' }}>
              WhatsApp/SMS Notification Number <span className="font-normal text-gray-400">(optional)</span>
            </label>
            <input
              type="tel"
              placeholder="0241234567"
              value={formData.notifyNumber}
              onChange={e => onChange({ ...formData, notifyNumber: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-dm transition-all"
              maxLength={10}
            />
            {errors.notifyNumber && (
              <p className="text-xs mt-1 font-dm" style={{ color: '#e63946' }}>{errors.notifyNumber}</p>
            )}
            <p className="text-xs text-gray-400 mt-1 font-dm">Get delivery confirmation via WhatsApp or SMS</p>
          </div>

          {/* Order Summary in form */}
          {selectedPackage && (
            <div
              className="rounded-2xl p-4 space-y-2 border font-dm"
              style={{ background: '#f0fdf7', borderColor: '#bbf7d0' }}
            >
              <div className="font-syne font-bold text-sm mb-2" style={{ color: '#065f35' }}>Order Summary</div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Network</span>
                <span className="font-semibold">{network}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Data Bundle</span>
                <span className="font-semibold">{selectedPackage.data}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Validity</span>
                <span className="font-semibold">{selectedPackage.validity}</span>
              </div>
              <div className="border-t pt-2 mt-2 flex justify-between" style={{ borderColor: '#bbf7d0' }}>
                <span className="font-bold" style={{ color: '#065f35' }}>Total</span>
                <span className="font-bold text-lg" style={{ color: '#0a8f4f' }}>{formatGHC(selectedPackage.price)}</span>
              </div>
            </div>
          )}

          {/* Payment instructions */}
          <div
            className="rounded-2xl p-4 border font-dm"
            style={{ background: '#fffbeb', borderColor: '#fde68a' }}
          >
            <div className="font-syne font-bold text-sm mb-2" style={{ color: '#92400e' }}>
              💳 Payment Instructions
            </div>
            <p className="text-sm text-gray-700 leading-relaxed">
              Send <strong>{selectedPackage ? formatGHC(selectedPackage.price) : 'the amount'}</strong> via Mobile Money to:
            </p>
            <div
              className="mt-2 text-center py-2 px-4 rounded-xl font-bold text-2xl tracking-widest"
              style={{ background: 'white', color: '#0a8f4f', border: '1.5px dashed #0a8f4f' }}
            >
              {MOMO_NUMBER}
            </div>
            <p className="text-xs text-gray-500 mt-2 text-center">
              After payment, click <strong>Place Order</strong> below. Delivery in 5–15 minutes.
            </p>
          </div>

          <button
            type="submit"
            disabled={!selectedPackage || submitting}
            className="w-full py-4 rounded-2xl font-syne font-bold text-base text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 active:scale-98 flex items-center justify-center gap-2"
            style={{ background: 'linear-gradient(135deg, #0a8f4f, #0fba68)' }}
          >
            {submitting ? (
              <>
                <span className="spinner" /> Processing…
              </>
            ) : (
              <>✅ Place Order — {selectedPackage ? formatGHC(selectedPackage.price) : 'Select Package'}</>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

// ─── Success Screen ─────────────────────────────────────────────────────────

function SuccessScreen({
  order,
  onNewOrder,
}: {
  order: Order
  onNewOrder: () => void
}) {
  const waNotify =
    order.whatsappNumber
      ? whatsappLink(
          order.whatsappNumber,
          `✅ Your ${order.package.data} ${order.network} bundle has been ordered! Order ID: ${order.id}. Delivery in 5-15 minutes. Ref: Link-up Deals`
        )
      : null

  return (
    <div className="max-w-md mx-auto px-4 py-12 text-center animate-success-pop">
      <div className="checkmark-circle">
        <span className="text-white text-4xl">✓</span>
      </div>
      <h2 className="font-syne font-extrabold text-2xl mb-2" style={{ color: '#1a2e1f' }}>
        Order Placed! 🎉
      </h2>
      <p className="text-gray-500 font-dm mb-6">
        Your data bundle order has been received. We'll deliver within <strong>5–15 minutes</strong>.
      </p>

      <div
        className="rounded-2xl p-5 mb-5 text-left space-y-3 font-dm border"
        style={{ background: '#f0fdf7', borderColor: '#bbf7d0' }}
      >
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Order ID</span>
          <span className="font-bold text-xs" style={{ color: '#0a8f4f' }}>{order.id}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Network</span>
          <span className="font-semibold">{order.network}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Bundle</span>
          <span className="font-semibold">{order.package.data}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Recipient</span>
          <span className="font-semibold">{order.recipientPhone}</span>
        </div>
        <div className="flex justify-between text-sm border-t pt-3" style={{ borderColor: '#bbf7d0' }}>
          <span className="text-gray-500">Payment Sent From</span>
          <span className="font-bold" style={{ color: '#0a8f4f' }}>{order.momoNumber}</span>
        </div>
      </div>

      <div
        className="rounded-2xl p-4 mb-5 border font-dm"
        style={{ background: '#fffbeb', borderColor: '#fde68a' }}
      >
        <p className="text-sm text-gray-700">
          💳 Please ensure you've sent <strong style={{ color: '#0a8f4f' }}>{formatGHC(order.package.price)}</strong> to MoMo number <strong>{MOMO_NUMBER}</strong> from <strong>{order.momoNumber}</strong>.
        </p>
      </div>

      {waNotify && (
        <a
          href={waNotify}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl font-semibold text-white mb-3 font-dm"
          style={{ background: '#25d366' }}
        >
          💬 Get WhatsApp Confirmation
        </a>
      )}

      <button
        onClick={onNewOrder}
        className="w-full py-3.5 rounded-2xl font-syne font-bold text-white transition-all hover:opacity-90"
        style={{ background: 'linear-gradient(135deg, #0a8f4f, #0fba68)' }}
      >
        Place Another Order
      </button>
    </div>
  )
}

// ─── Admin Panel ────────────────────────────────────────────────────────────

function AdminPanel({ onClose }: { onClose: () => void }) {
  const [orders, setOrders] = useState<Order[]>([])
  const [filter, setFilter] = useState<'all' | 'pending' | 'delivered'>('all')

  useEffect(() => {
    setOrders(getOrders().sort((a, b) => b.timestamp - a.timestamp))
  }, [])

  const markDelivered = (orderId: string) => {
    const updated = getOrders().map(o =>
      o.id === orderId ? { ...o, delivered: true } : o
    )
    saveOrders(updated)
    setOrders(updated.sort((a, b) => b.timestamp - a.timestamp))
  }

  const filtered = orders.filter(o =>
    filter === 'all' ? true : filter === 'pending' ? !o.delivered : o.delivered
  )

  const pending = orders.filter(o => !o.delivered).length

  return (
    <div className="fixed inset-0 z-50 admin-overlay flex items-end md:items-center justify-center p-0 md:p-4">
      <div className="bg-white w-full max-w-2xl rounded-t-3xl md:rounded-3xl max-h-[90vh] flex flex-col shadow-2xl animate-slide-down">
        {/* Header */}
        <div
          className="flex items-center justify-between p-5 border-b"
          style={{ borderColor: '#e5e7eb' }}
        >
          <div>
            <h2 className="font-syne font-bold text-lg" style={{ color: '#1a2e1f' }}>
              🔐 Admin Panel
            </h2>
            <p className="text-xs text-gray-400 font-dm">{pending} pending orders</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 transition"
          >
            ✕
          </button>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 p-4 pb-0">
          {(['all', 'pending', 'delivered'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-dm capitalize transition ${
                filter === f ? 'text-white' : 'text-gray-500 bg-gray-100'
              }`}
              style={filter === f ? { background: '#0a8f4f' } : {}}
            >
              {f} {f === 'all' ? `(${orders.length})` : f === 'pending' ? `(${orders.filter(o => !o.delivered).length})` : `(${orders.filter(o => o.delivered).length})`}
            </button>
          ))}
        </div>

        {/* Orders list */}
        <div className="overflow-y-auto flex-1 p-4 space-y-3">
          {filtered.length === 0 ? (
            <div className="text-center py-10 text-gray-400 font-dm text-sm">
              No orders found
            </div>
          ) : (
            filtered.map(order => {
              const waLink = (order.whatsappNumber || order.recipientPhone)
                ? whatsappLink(
                    order.whatsappNumber || order.recipientPhone,
                    `✅ Hi! Your ${order.package.data} ${order.network} data bundle has been delivered to ${order.recipientPhone}. Thank you for using Link-up Deals! 🎉`
                  )
                : null

              return (
                <div
                  key={order.id}
                  className="bg-gray-50 rounded-2xl p-4 border font-dm"
                  style={{ borderColor: order.delivered ? '#bbf7d0' : '#e5e7eb' }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span className="font-syne font-bold text-sm" style={{ color: '#0a8f4f' }}>{order.id}</span>
                      <span
                        className={`ml-2 text-xs px-2 py-0.5 rounded-full font-semibold ${
                          order.delivered ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-600'
                        }`}
                      >
                        {order.delivered ? '✓ Delivered' : '⏳ Pending'}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400">
                      {new Date(order.timestamp).toLocaleTimeString('en-GH', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs mb-3">
                    <div><span className="text-gray-400">Network:</span> <strong>{order.network}</strong></div>
                    <div><span className="text-gray-400">Bundle:</span> <strong>{order.package.data}</strong></div>
                    <div><span className="text-gray-400">Recipient:</span> <strong>{order.recipientPhone}</strong></div>
                    <div><span className="text-gray-400">MoMo:</span> <strong>{order.momoNumber}</strong></div>
                    <div><span className="text-gray-400">Amount:</span> <strong style={{ color: '#0a8f4f' }}>{formatGHC(order.package.price)}</strong></div>
                    {order.whatsappNumber && (
                      <div><span className="text-gray-400">Notify:</span> <strong>{order.whatsappNumber}</strong></div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {!order.delivered && (
                      <button
                        onClick={() => markDelivered(order.id)}
                        className="flex-1 py-2 rounded-xl text-xs font-bold text-white transition hover:opacity-90"
                        style={{ background: '#0a8f4f' }}
                      >
                        ✓ Mark Delivered
                      </button>
                    )}
                    {waLink && (
                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-2 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1 transition hover:opacity-90"
                        style={{ background: '#25d366' }}
                      >
                        💬 WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t text-center" style={{ borderColor: '#e5e7eb' }}>
          <button
            onClick={() => {
              if (confirm('Clear all delivered orders?')) {
                const active = getOrders().filter(o => !o.delivered)
                saveOrders(active)
                setOrders(active)
              }
            }}
            className="text-xs text-gray-400 hover:text-red-500 transition font-dm"
          >
            Clear delivered orders
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Admin PIN Modal ────────────────────────────────────────────────────────

function AdminPinModal({
  onSuccess,
  onClose,
}: {
  onSuccess: () => void
  onClose: () => void
}) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (pin === ADMIN_PIN) {
      onSuccess()
    } else {
      setError(true)
      setPin('')
      setTimeout(() => setError(false), 2000)
    }
  }

  return (
    <div className="fixed inset-0 z-50 admin-overlay flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-8 w-full max-w-xs shadow-2xl animate-success-pop text-center">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4"
          style={{ background: '#f0fdf7' }}
        >
          🔐
        </div>
        <h3 className="font-syne font-bold text-lg mb-1" style={{ color: '#1a2e1f' }}>Admin Access</h3>
        <p className="text-sm text-gray-400 font-dm mb-5">Enter your PIN to continue</p>
        <form onSubmit={handleSubmit}>
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pin}
            onChange={e => setPin(e.target.value)}
            placeholder="••••"
            autoFocus
            className={`w-full text-center text-2xl tracking-widest py-3 px-4 rounded-xl border-2 font-syne mb-4 transition-all ${
              error ? 'border-red-400 bg-red-50' : 'border-gray-200'
            }`}
          />
          {error && <p className="text-xs text-red-500 font-dm mb-3">Incorrect PIN. Try again.</p>}
          <button
            type="submit"
            className="w-full py-3 rounded-xl font-syne font-bold text-white"
            style={{ background: 'linear-gradient(135deg, #0a8f4f, #0fba68)' }}
          >
            Unlock
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 mt-2 text-sm text-gray-400 font-dm"
          >
            Cancel
          </button>
        </form>
      </div>
    </div>
  )
}

// ─── Footer ─────────────────────────────────────────────────────────────────

function Footer({ onAdminClick }: { onAdminClick: () => void }) {
  return (
    <footer className="mt-16 border-t py-8 px-4 text-center" style={{ borderColor: '#e5e7eb' }}>
      <p className="font-syne font-bold mb-1" style={{ color: '#0a8f4f' }}>Link-up Deals</p>
      <p className="text-xs text-gray-400 font-dm mb-4">Ghana's fastest data bundle service 🇬🇭</p>
      <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-gray-400 font-dm mb-4">
        <span>MTN • AirtelTigo • Telecel</span>
        <span>•</span>
        <span>5–15 min delivery</span>
        <span>•</span>
        <span>MoMo payments</span>
      </div>
      <button
        onClick={onAdminClick}
        className="text-xs text-gray-200 hover:text-gray-400 transition font-dm select-none"
      >
        · · ·
      </button>
    </footer>
  )
}

// ─── Main Component ─────────────────────────────────────────────────────────

function LinkUpDeals() {
  const [activeNetwork, setActiveNetwork] = useState<Network>('MTN')
  const [selectedPackage, setSelectedPackage] = useState<DataPackage | null>(null)
  const [formData, setFormData] = useState<OrderFormData>({
    recipientPhone: '',
    momoNumber: '',
    notifyNumber: '',
  })
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null)
  const [showAdminPin, setShowAdminPin] = useState(false)
  const [showAdmin, setShowAdmin] = useState(false)

  const scrollToForm = useCallback(() => {
    setTimeout(() => {
      document.getElementById('order-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 100)
  }, [])

  const handleNetworkChange = (network: Network) => {
    setActiveNetwork(network)
    setSelectedPackage(null)
  }

  const handlePackageSelect = (pkg: DataPackage) => {
    setSelectedPackage(pkg)
    scrollToForm()
  }

  const handleOrderSubmit = (data: OrderFormData) => {
    if (!selectedPackage) return
    const order: Order = {
      id: generateOrderId(),
      recipientPhone: data.recipientPhone,
      momoNumber: data.momoNumber,
      whatsappNumber: data.notifyNumber || undefined,
      network: activeNetwork,
      package: selectedPackage,
      timestamp: Date.now(),
      delivered: false,
    }
    const orders = getOrders()
    orders.push(order)
    saveOrders(orders)
    setCompletedOrder(order)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleNewOrder = () => {
    setCompletedOrder(null)
    setSelectedPackage(null)
    setFormData({ recipientPhone: '', momoNumber: '', notifyNumber: '' })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen" style={{ background: '#f8fafc' }}>
      <Navbar />

      {completedOrder ? (
        <SuccessScreen order={completedOrder} onNewOrder={handleNewOrder} />
      ) : (
        <>
          <Hero onOrder={scrollToForm} />
          <NetworkTabs active={activeNetwork} onChange={handleNetworkChange} />
          <PackageGrid
            network={activeNetwork}
            selected={selectedPackage}
            onSelect={handlePackageSelect}
          />
          <OrderForm
            network={activeNetwork}
            selectedPackage={selectedPackage}
            onSubmit={handleOrderSubmit}
            formData={formData}
            onChange={setFormData}
          />
        </>
      )}

      <Footer onAdminClick={() => setShowAdminPin(true)} />

      {showAdminPin && (
        <AdminPinModal
          onSuccess={() => { setShowAdminPin(false); setShowAdmin(true) }}
          onClose={() => setShowAdminPin(false)}
        />
      )}

      {showAdmin && <AdminPanel onClose={() => setShowAdmin(false)} />}
    </div>
  )
}
