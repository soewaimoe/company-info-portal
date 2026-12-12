import { useEffect, useMemo, useRef, useState } from 'react'
import { AuthContext } from './AuthContext'
import { isSupabaseConfigured, supabase } from '../lib/supabase'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [profileLoading, setProfileLoading] = useState(false)
  const [error, setError] = useState('')
  const currentUserId = useRef(null)

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined

    let active = true
    const updateSession = (nextSession) => {
      const nextUserId = nextSession?.user?.id ?? null
      if (currentUserId.current !== nextUserId) {
        currentUserId.current = nextUserId
        setProfile(null)
        setProfileLoading(Boolean(nextUserId))
        setError('')
      }
      setSession(nextSession)
      setLoading(false)
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) updateSession(nextSession)
    })

    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return
      if (sessionError) setError(sessionError.message)
      updateSession(data.session)
    }).catch((sessionError) => {
      if (!active) return
      setError(sessionError.message || 'Unable to restore your session.')
      setLoading(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const userId = session?.user?.id

  useEffect(() => {
    if (!userId) return undefined

    let active = true
    supabase
      .from('profiles')
      .select('id, full_name, role, department_id')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data, error: profileError }) => {
        if (!active) return
        if (profileError) throw profileError
        if (!data) throw new Error('Your account profile is missing. Ask an administrator to check the Supabase profile trigger.')
        setProfile(data)
        setError('')
      })
      .catch((profileError) => {
        if (!active) return
        setError(profileError.message || 'Unable to load your account profile.')
        setProfile(null)
      })
      .finally(() => {
        if (active) setProfileLoading(false)
      })

    return () => {
      active = false
    }
  }, [userId])

  const value = useMemo(() => ({
    session,
    user: session?.user ?? null,
    profile,
    loading: loading || profileLoading,
    error,
    configured: isSupabaseConfigured,
    async signIn(email, password) {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
      if (signInError) throw signInError
    },
    async signOut() {
      const { error: signOutError } = await supabase.auth.signOut()
      if (signOutError) throw signOutError
    },
    async retryProfile() {
      if (!userId) return
      setProfileLoading(true)
      setError('')
      try {
        const { data, error: profileError } = await supabase
          .from('profiles')
          .select('id, full_name, role, department_id')
          .eq('id', userId)
          .maybeSingle()
        if (profileError) throw profileError
        if (!data) throw new Error('Your account profile is missing. Ask an administrator to check the Supabase profile trigger.')
        setProfile(data)
      } catch (profileError) {
        setError(profileError.message || 'Unable to load your account profile.')
        setProfile(null)
      } finally {
        setProfileLoading(false)
      }
    },
  }), [session, profile, loading, profileLoading, error, userId])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
