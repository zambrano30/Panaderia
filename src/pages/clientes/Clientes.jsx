import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { supabase } from '../../lib/supabase'

export default function Clientes() {
  const [clientes, setClientes] = useState([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ nombre: '', telefono: '', email: '', direccion: '' })
  const [editId, setEditId] = useState(null)

  useEffect(() => { fetchClientes() }, [])

  async function fetchClientes() {
    const { data } = await supabase.from('clientes').select('*').eq('activo', true).order('nombre')
    setClientes(data || [])
  }

  async function handleSubmit(e) {
    e.preventDefault()
    let result
    if (editId) {
      result = await supabase.from('clientes').update(form).eq('id', editId)
    } else {
      result = await supabase.from('clientes').insert(form)
    }
    if (result.error) {
      alert('Error: ' + result.error.message)
      console.error('Error de Supabase:', result.error)
      return
    }
    setModal(false); setForm({ nombre: '', telefono: '', email: '', direccion: '' }); setEditId(null)
    fetchClientes()
  }

  function openEdit(c) {
    setForm({ nombre: c.nombre, telefono: c.telefono || '', email: c.email || '', direccion: c.direccion || '' })
    setEditId(c.id); setModal(true)
  }

  async function handleDelete(id) {
    if (!confirm('¿Eliminar cliente?')) return
    await supabase.from('clientes').update({ activo: false }).eq('id', id)
    fetchClientes()
  }

  return (
    <Layout>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-amber-900">👤 Clientes</h2>
        <button onClick={() => setModal(true)}
          className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition">
          + Nuevo
        </button>
      </div>
      <div className="grid gap-3">
        {clientes.map(c => (
          <div key={c.id} className="bg-white rounded-xl shadow-sm p-4 flex justify-between items-center hover:shadow transition">
            <div>
              <p className="font-semibold text-gray-800">{c.nombre}</p>
              <p className="text-sm text-gray-500">{c.telefono} {c.email && `· ${c.email}`}</p>
              {c.direccion && <p className="text-xs text-gray-400">{c.direccion}</p>}
            </div>
            <div className="flex gap-2">
              <button onClick={() => openEdit(c)} className="text-blue-600 hover:underline text-sm">Editar</button>
              <button onClick={() => handleDelete(c.id)} className="text-red-500 hover:underline text-sm">Eliminar</button>
            </div>
          </div>
        ))}
        {clientes.length === 0 && <p className="text-center py-12 text-gray-400">Sin clientes registrados</p>}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-amber-800 mb-4">{editId ? 'Editar' : 'Nuevo'} Cliente</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input required placeholder="Nombre completo" value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })}
                className="w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
              <input placeholder="Teléfono" value={form.telefono} onChange={e => setForm({ ...form, telefono: e.target.value })}
                className="w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
              <input type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
              <input placeholder="Dirección" value={form.direccion} onChange={e => setForm({ ...form, direccion: e.target.value })}
                className="w-full border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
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