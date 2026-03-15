import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import PrivateRoute from './context/PrivateRoute'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Productos from './pages/productos/Productos'
import Inventario from './pages/inventario/Inventario'
import Clientes from './pages/clientes/Clientes'
import Ventas from './pages/ventas/Ventas'
import Usuarios from './pages/admin/Usuarios'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/productos" element={<PrivateRoute roles={['administrador','vendedor','panadero']}><Productos /></PrivateRoute>} />
          <Route path="/inventario" element={<PrivateRoute roles={['administrador','panadero']}><Inventario /></PrivateRoute>} />
          <Route path="/clientes" element={<PrivateRoute roles={['administrador','vendedor']}><Clientes /></PrivateRoute>} />
          <Route path="/ventas" element={<PrivateRoute roles={['administrador','vendedor']}><Ventas /></PrivateRoute>} />
          <Route path="/usuarios" element={<PrivateRoute roles={['administrador']}><Usuarios /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}