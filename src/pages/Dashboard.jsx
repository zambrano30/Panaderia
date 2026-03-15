import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export default function Dashboard() {
  const { rol, perfil } = useAuth()
  const [stats, setStats] = useState({})

  useEffect(() => { fetchStats() }, [rol])

  async function fetchStats() {
    const [{ count: productos }, { count: clientes }, { count: ventas }, { count: usuarios }] =
      await Promise.all([
        supabase.from('productos').select('*', { count: 'exact', head: true }),
        supabase.from('clientes').select('*', { count: 'exact', head: true }),
        supabase.from('ventas').select('*', { count: 'exact', head: true }),
        supabase.from('usuarios').select('*', { count: 'exact', head: true }),
      ])
    setStats({ productos, clientes, ventas, usuarios })
  }

  const tarjetasPorRol = {
    administrador: [
      { label: 'Usuarios', value: stats.usuarios, icon: '👥', color: 'bg-purple-100 text-purple-700' },
      { label: 'Productos', value: stats.productos, icon: '🥖', color: 'bg-amber-100 text-amber-700' },
      { label: 'Clientes', value: stats.clientes, icon: '👤', color: 'bg-blue-100 text-blue-700' },
      { label: 'Ventas', value: stats.ventas, icon: '🛒', color: 'bg-green-100 text-green-700' },
    ],
    vendedor: [
      { label: 'Productos', value: stats.productos, icon: '🥖', color: 'bg-amber-100 text-amber-700' },
      { label: 'Clientes', value: stats.clientes, icon: '👤', color: 'bg-blue-100 text-blue-700' },
      { label: 'Ventas', value: stats.ventas, icon: '🛒', color: 'bg-green-100 text-green-700' },
    ],
    panadero: [
      { label: 'Productos', value: stats.productos, icon: '🥖', color: 'bg-amber-100 text-amber-700' },
    ],
  }

  const tarjetas = tarjetasPorRol[rol] || []

  return (
    <Layout>
      <h2 className="text-2xl font-bold text-amber-900 mb-2">Bienvenido, {perfil?.nombre} 👋</h2>
      <p className="text-gray-500 text-sm mb-6 capitalize">Rol: {rol}</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {tarjetas.map(t => (
          <div key={t.label} className={`rounded-xl p-5 ${t.color} shadow-sm`}>
            <div className="text-3xl mb-2">{t.icon}</div>
            <div className="text-2xl font-bold">{t.value ?? '...'}</div>
            <div className="text-sm font-medium">{t.label}</div>
          </div>
        ))}
      </div>
    </Layout>
  )
}