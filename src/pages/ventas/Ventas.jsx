import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'

export default function Ventas() {
  const { user, rol } = useAuth()
  const [ventas, setVentas] = useState([])
  const [modal, setModal] = useState(false)
  const [clientes, setClientes] = useState([])
  const [productos, setProductos] = useState([])
  const [form, setForm] = useState({ cliente_id: '', notas: '', items: [] })

  useEffect(() => { fetchAll() }, [])

  async function fetchAll() {
    let query = supabase.from('ventas').select('*, clientes(nombre), usuarios(nombre)').order('created_at', { ascending: false })
    if (rol === 'vendedor') query = query.eq('vendedor_id', user.id)
    const [{ data: v }, { data: c }, { data: p }] = await Promise.all([
      query,
      supabase.from('clientes').select('*').eq('activo', true).order('nombre'),
      supabase.from('productos').select('*').eq('activo', true).order('nombre'),
    ])
    setVentas(v || []); setClientes(c || []); setProductos(p || [])
  }

  function addItem() {
    setForm(f => ({ ...f, items: [...f.items, { producto_id: '', cantidad: 1, precio_unitario: 0 }] }))
  }

  function updateItem(idx, field, value) {
    const items = [...form.items]
    items[idx][field] = value
    if (field === 'producto_id') {
      const prod = productos.find(p => p.id === value)
      if (prod) items[idx].precio_unitario = prod.precio
    }
    setForm(f => ({ ...f, items }))
  }

  function removeItem(idx) {
    setForm(f => ({ ...f, items: f.items.filter((_, i) => i !== idx) }))
  }

  const total = form.items.reduce((s, i) => s + (i.cantidad * i.precio_unitario), 0)

  async function handleSubmit(e) {
    e.preventDefault()
    if (form.items.length === 0) return alert('Agrega al menos un producto')
    const { data: venta, error: ventaError } = await supabase.from('ventas').insert({
      cliente_id: form.cliente_id || null,
      vendedor_id: user.id,
      total,
      notas: form.notas,
      estado: 'completado'
    }).select().single()

    if (ventaError) {
      alert('Error al crear venta: ' + ventaError.message)
      console.error('Error de Supabase:', ventaError)
      return
    }

    const { error: detalleError } = await supabase.from('venta_detalle').insert(
      form.items.map(i => ({ venta_id: venta.id, producto_id: i.producto_id, cantidad: i.cantidad, precio_unitario: i.precio_unitario }))
    )

    if (detalleError) {
      alert('Error al guardar detalle: ' + detalleError.message)
      console.error('Error de Supabase:', detalleError)
      return
    }

    setModal(false); setForm({ cliente_id: '', notas: '', items: [] }); fetchAll()
  }

  const estadoColor = { completado: 'bg-green-100 text-green-700', pendiente: 'bg-yellow-100 text-yellow-700', cancelado: 'bg-red-100 text-red-700' }

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-amber-900">🛒 Ventas</h2>
        <button onClick={() => setModal(true)}
          className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition">
          + Nueva venta
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-amber-50 text-amber-800">
            <tr>
              <th className="px-4 py-3 text-left">Fecha</th>
              <th className="px-4 py-3 text-left">Cliente</th>
              <th className="px-4 py-3 text-left">Vendedor</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3 text-center">Estado</th>
            </tr>
          </thead>
          <tbody>
            {ventas.map(v => (
              <tr key={v.id} className="border-t hover:bg-amber-50 transition">
                <td className="px-4 py-3 text-gray-500">{new Date(v.created_at).toLocaleDateString()}</td>
                <td className="px-4 py-3">{v.clientes?.nombre || 'Sin cliente'}</td>
                <td className="px-4 py-3">{v.usuarios?.nombre}</td>
                <td className="px-4 py-3 text-right font-semibold">${parseFloat(v.total).toFixed(2)}</td>
                <td className="px-4 py-3 text-center">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${estadoColor[v.estado]}`}>{v.estado}</span>
                </td>
              </tr>
            ))}
            {ventas.length === 0 && (
              <tr><td colSpan="5" className="text-center py-8 text-gray-400">Sin ventas registradas</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-amber-800 mb-4">Nueva Venta</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <select value={form.cliente_id} onChange={e => setForm({ ...form, cliente_id: e.target.value })}
                className="w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400">
                <option value="">Cliente (opcional)</option>
                {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Productos</span>
                  <button type="button" onClick={addItem}
                    className="text-amber-600 text-sm hover:underline">+ Agregar</button>
                </div>
                {form.items.map((item, idx) => (
                  <div key={idx} className="flex gap-2 mb-2 items-center">
                    <select value={item.producto_id} onChange={e => updateItem(idx, 'producto_id', e.target.value)}
                      className="flex-1 border rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400">
                      <option value="">Seleccionar</option>
                      {productos.map(p => <option key={p.id} value={p.id}>{p.nombre} - ${p.precio}</option>)}
                    </select>
                    <input type="number" min="1" value={item.cantidad} onChange={e => updateItem(idx, 'cantidad', parseInt(e.target.value))}
                      className="w-16 border rounded-lg px-2 py-1.5 text-sm text-center focus:outline-none focus:ring-2 focus:ring-amber-400" />
                    <button type="button" onClick={() => removeItem(idx)} className="text-red-400 hover:text-red-600 text-lg">×</button>
                  </div>
                ))}
              </div>

              <textarea placeholder="Notas (opcional)" value={form.notas} onChange={e => setForm({ ...form, notas: e.target.value })}
                className="w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none" rows={2} />

              <div className="bg-amber-50 rounded-lg px-4 py-3 text-right">
                <span className="text-sm text-gray-600">Total: </span>
                <span className="text-xl font-bold text-amber-800">${total.toFixed(2)}</span>
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setModal(false)}
                  className="flex-1 border border-gray-300 py-2 rounded-lg text-sm hover:bg-gray-50 transition">Cancelar</button>
                <button type="submit" className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2 rounded-lg text-sm font-semibold transition">
                  Registrar venta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}