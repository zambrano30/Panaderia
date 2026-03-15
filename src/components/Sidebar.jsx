import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const menusPorRol = {
  administrador: [
    { label: 'Dashboard', path: '/dashboard', icon: '🏠' },
    { label: 'Usuarios', path: '/usuarios', icon: '👥' },
    { label: 'Productos', path: '/productos', icon: '🥖' },
    { label: 'Inventario', path: '/inventario', icon: '📦' },
    { label: 'Clientes', path: '/clientes', icon: '👤' },
    { label: 'Ventas', path: '/ventas', icon: '🛒' },
  ],
  vendedor: [
    { label: 'Dashboard', path: '/dashboard', icon: '🏠' },
    { label: 'Ventas', path: '/ventas', icon: '🛒' },
    { label: 'Clientes', path: '/clientes', icon: '👤' },
    { label: 'Productos', path: '/productos', icon: '🥖' },
  ],
  panadero: [
    { label: 'Dashboard', path: '/dashboard', icon: '🏠' },
    { label: 'Inventario', path: '/inventario', icon: '📦' },
    { label: 'Productos', path: '/productos', icon: '🥖' },
  ],
}

export default function Sidebar({ onClose }) {
  const { rol, perfil, logout } = useAuth()
  const menus = menusPorRol[rol] || []

  return (
    <div className="flex flex-col h-full bg-amber-800 text-white w-64">
      <div className="p-6 border-b border-amber-700">
        <div className="text-3xl mb-1">🥐</div>
        <h1 className="font-bold text-lg">El Buen Pan</h1>
        <p className="text-amber-300 text-xs mt-1 capitalize">{rol}</p>
      </div>
      <nav className="flex-1 py-4 overflow-y-auto">
        {menus.map(m => (
          <NavLink
            key={m.path}
            to={m.path}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-6 py-3 text-sm transition hover:bg-amber-700 ${isActive ? 'bg-amber-700 font-semibold' : ''}`
            }
          >
            <span>{m.icon}</span> {m.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-amber-700">
        <p className="text-xs text-amber-300 mb-2 truncate">{perfil?.nombre}</p>
        <button
          onClick={logout}
          className="w-full text-sm bg-amber-900 hover:bg-red-700 py-2 rounded-lg transition"
        >
          Cerrar sesión
        </button>
      </div>
    </div>
  )
}