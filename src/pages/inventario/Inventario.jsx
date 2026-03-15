import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { supabase } from '../../lib/supabase'

export default function Inventario() {
  const [items, setItems] = useState([])
  const [editId, setEditId] = useState(null)
  const [stockVal, setStockVal] = useState('')

  useEffect(() => { fetchInventario() }, [])

  async function fetchInventario() {
    const { data } = await supabase
      .from('inventario')
      .select('*, productos(nombre)')
      .order('updated_at', { ascending: false })
    setItems(data || [])
  }

  async function updateStock(id) {
    await supabase.from('inventario').update({ stock_actual: parseInt(stockVal) }).eq('id', id)
    setEditId(null); setStockVal('')
    fetchInventario()
  }

  return (
    <Layout>
      <h2 className="text-2xl font-bold text-amber-900 mb-6">📦 Inventario</h2>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-amber-50 text-amber-800">
            <tr>
              <th className="px-4 py-3 text-left">Producto</th>
              <th className="px-4 py-3 text-center">Stock</th>
              <th className="px-4 py-3 text-center">Mínimo</th>
              <th className="px-4 py-3 text-center">Estado</th>
              <th className="px-4 py-3 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {items.map(i => (
              <tr key={i.id} className="border-t hover:bg-amber-50 transition">
                <td className="px-4 py-3 font-medium">{i.productos?.nombre}</td>
                <td className="px-4 py-3 text-center">
                  {editId === i.id ? (
                    <input type="number" min="0" value={stockVal} onChange={e => setStockVal(e.target.value)}
                      className="w-20 border rounded px-2 py-1 text-center text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
                  ) : i.stock_actual}
                </td>
                <td className="px-4 py-3 text-center text-gray-500">{i.stock_minimo}</td>
                <td className="px-4 py-3 text-center">
                  {i.stock_actual <= i.stock_minimo
                    ? <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded-full text-xs font-semibold">⚠ Bajo</span>
                    : <span className="bg-green-100 text-green-600 px-2 py-0.5 rounded-full text-xs font-semibold">✓ OK</span>}
                </td>
                <td className="px-4 py-3 text-center space-x-2">
                  {editId === i.id ? (
                    <>
                      <button onClick={() => updateStock(i.id)} className="text-green-600 hover:underline text-xs">Guardar</button>
                      <button onClick={() => setEditId(null)} className="text-gray-400 hover:underline text-xs">Cancelar</button>
                    </>
                  ) : (
                    <button onClick={() => { setEditId(i.id); setStockVal(i.stock_actual) }}
                      className="text-blue-600 hover:underline text-xs">Actualizar</button>
                  )}
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan="5" className="text-center py-8 text-gray-400">Sin registros en inventario</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </Layout>
  )
}