import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [rol, setRol] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) fetchUserRol(session.user)
      else setLoading(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
      if (session) fetchUserRol(session.user)
      else { setUser(null); setRol(null); setPerfil(null); setLoading(false) }
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  async function fetchUserRol(authUser) {
    const { data } = await supabase
      .from('usuarios')
      .select('*, roles(nombre)')
      .eq('id', authUser.id)
      .single()
    setUser(authUser)
    setRol(data?.roles?.nombre || null)
    setPerfil(data)
    setLoading(false)
  }

  const login = (email, password) =>
    supabase.auth.signInWithPassword({ email, password }).then(({ error }) => error)

  const logout = () => supabase.auth.signOut()

  return (
    <AuthContext.Provider value={{ user, rol, perfil, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)