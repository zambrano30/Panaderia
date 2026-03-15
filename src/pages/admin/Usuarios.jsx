import { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { supabase } from '../../lib/supabase'

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([])
  const [roles, setRoles] = useState([])

  useEffect(() => { fetchAll() }, [])

  async function fetchAll() {
    const [{ data: u }, { data: r }] = await Promise.all([
      supabase.from('usuarios').select('*, roles(nombre)').eq('activo', true).order('nombre'),
      supabase.from('roles').select('*'),
    ])
    setUsuarios(u || []); setRoles(r || [])
  }

  async function cambiarRol(id, rol_id) {
    const { error } = await supabase.from('usuarios').update({ rol_id }).eq('id', id)
    if (error) {
      alert('Error al cambiar rol: ' + error.message)
      console.error('Error de Supabase:', error)
      return
    }
    fetchAll()
  }

  async function desactivar(id) {
    if (!confirm('¿Desactivar usuario?')) return
    const { error } = await supabase.from('usuarios').update({ activo: false }).eq('id', id)
    if (error) {
      alert('Error al desactivar: ' + error.message)
      console.error('Error de Supabase:', error)
      return
    }
    fetchAll()
  }

  const rolColor = { administrador: 'bg-purple-100 text-purple-700', vendedor: 'bg-blue-100 text-blue-700', panadero: 'bg-green-100 text-green-700' }

  return (
    <Layout>
      <h2 className="text-2xl font-bold text-amber-900 mb-6">👥 Usuarios</h2>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-amber-50 text-amber-800">
            <tr>
              <th className="px-4 py-3 text-left">Nombre</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-center">Rol</th>
              <th className="px-4 py-3 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map(u => (
              <tr key={u.id} className="border-t hover:bg-amber-50 transition">
                <td className="px-4 py-3 font-medium">{u.nombre}</td>
                <td className="px-4 py-3 text-gray-500">{u.email}</td>
                <td className="px-4 py-3 text-center">
                  <select value={u.rol_id} onChange={e => cambiarRol(u.id, e.target.value)}
                    className={`text-xs font-semibold px-2 py-1 rounded-full border-0 cursor-pointer ${rolColor[u.roles?.nombre]}`}>
                    {roles.map(r => <option key={r.id} value={r.id}>{r.nombre}</option>)}
                  </select>
                </td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => desactivar(u.id)} className="text-red-500 hover:underline text-xs">Desactivar</button>
                </td>
              </tr>
            ))}
            {usuarios.length === 0 && (
              <tr><td colSpan="4" className="text-center py-8 text-gray-400">Sin usuarios</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </Layout>
  )
}