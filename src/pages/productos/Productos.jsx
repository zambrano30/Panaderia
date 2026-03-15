import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'

export default function Productos() {
  const { rol } = useAuth()
  const [productos, setProductos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ nombre: '', descripcion: '', precio: '', categoria_id: '' })
  const [editId, setEditId] = useState(null)
  const canEdit = ['administrador', 'panadero'].includes(rol)

  useEffect(() => { fetchAll() }, [])

  async function fetchAll() {
    const [{ data: p }, { data: c }] = await Promise.all([
      supabase.from('productos').select('*, categorias(nombre)').eq('activo', true).order('nombre'),
      supabase.from('categorias').select('*').order('nombre'),
    ])
    setProductos(p || [])
    setCategorias(c || [])
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const data = { ...form, categoria_id: form.categoria_id || null }
    
    if (editId) {
      const { error } = await supabase.from('productos').update(data).eq('id', editId)
      if (error) { alert('Error al actualizar: ' + error.message); return }
    } else {
      const { error } = await supabase.from('productos').insert(data)
      if (error) { alert('Error al crear: ' + error.message); return }
    }
    setModal(false); setForm({ nombre: '', descripcion: '', precio: '', categoria_id: '' }); setEditId(null)
    fetchAll()
  }

  async function handleDelete(id) {
    if (!confirm('¿Eliminar producto?')) return
    await supabase.from('productos').update({ activo: false }).eq('id', id)
    fetchAll()
  }

  function openEdit(p) {
    setForm({ nombre: p.nombre, descripcion: p.descripcion || '', precio: p.precio, categoria_id: p.categoria_id || '' })
    setEditId(p.id); setModal(true)
  }

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-amber-900">🥖 Productos</h2>
        {canEdit && (
          <button onClick={() => setModal(true)}
            className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition">
            + Nuevo
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-amber-50 text-amber-800">
            <tr>
              <th className="px-4 py-3 text-left">Nombre</th>
              <th className="px-4 py-3 text-left">Categoría</th>
              <th className="px-4 py-3 text-right">Precio</th>
              {canEdit && <th className="px-4 py-3 text-center">Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {productos.map(p => (
              <tr key={p.id} className="border-t hover:bg-amber-50 transition">
                <td className="px-4 py-3 font-medium">{p.nombre}</td>
                <td className="px-4 py-3 text-gray-500">{p.categorias?.nombre || '—'}</td>
                <td className="px-4 py-3 text-right">${parseFloat(p.precio).toFixed(2)}</td>
                {canEdit && (
                  <td className="px-4 py-3 text-center space-x-2">
                    <button onClick={() => openEdit(p)} className="text-blue-600 hover:underline">Editar</button>
                    <button onClick={() => handleDelete(p.id)} className="text-red-500 hover:underline">Eliminar</button>
                  </td>
                )}
              </tr>
            ))}
            {productos.length === 0 && (
              <tr><td colSpan="4" className="text-center py-8 text-gray-400">Sin productos</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-amber-800 mb-4">{editId ? 'Editar' : 'Nuevo'} Producto</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input required placeholder="Nombre" value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })}
                className="w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
              <textarea placeholder="Descripción" value={form.descripcion} onChange={e => setForm({ ...form, descripcion: e.target.value })}
                className="w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none" rows={2} />
              <input required type="number" step="0.01" min="0" placeholder="Precio" value={form.precio} onChange={e => setForm({ ...form, precio: e.target.value })}
                className="w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
              <select value={form.categoria_id} onChange={e => setForm({ ...form, categoria_id: e.target.value })}
                className="w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400">
                <option value="">Sin categoría</option>
                {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setModal(false); setEditId(null) }}
                  className="flex-1 border border-gray-300 py-2 rounded-lg text-sm hover:bg-gray-50 transition">Cancelar</button>
                <button type="submit" className="flex-1 bg-amber-600 hover:bg-amber-700 text-white py-2 rounded-lg text-sm font-semibold transition">
                  {editId ? 'Guardar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}