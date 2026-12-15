import { useEffect, useMemo, useRef, useState } from 'react'
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { AuthContext } from './AuthContext'
import { auth, db, initializeAuthPersistence, isFirebaseConfigured } from '../firebase'

const firebaseConfigurationError = 'Firebase is not configured. Please check the application environment variables.'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(isFirebaseConfigured)
  const [profileLoading, setProfileLoading] = useState(false)
  const [error, setError] = useState('')
  const currentUserId = useRef(null)

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return undefined

    let active = true
    const updateSession = (nextUser) => {
      const nextUserId = nextUser?.uid ?? null
      if (currentUserId.current !== nextUserId) {
        currentUserId.current = nextUserId
        setProfile(null)
        setProfileLoading(Boolean(nextUserId))
        setError('')
      }
      setSession(nextUser ? { user: nextUser } : null)
      setLoading(false)
    }

    let unsubscribe
    initializeAuthPersistence()
      .then(() => {
        if (!active) return
        unsubscribe = onAuthStateChanged(auth, (nextUser) => {
          if (active) updateSession(nextUser)
        }, (authError) => {
          if (!active) return
          setError(authError.message || 'Unable to restore your session.')
          setLoading(false)
        })
      })
      .catch((authError) => {
        if (!active) return
        setError(authError.message || 'Unable to initialize session-only authentication. Please refresh the page and try again.')
        setLoading(false)
      })

    return () => {
      active = false
      unsubscribe?.()
    }
  }, [])

  const userId = session?.user?.uid

  useEffect(() => {
    if (!userId) return undefined
    if (!isFirebaseConfigured || !db) return undefined

    let active = true
    getDoc(doc(db, 'users', userId))
      .then((profileSnapshot) => {
        if (!active) return
        if (!profileSnapshot.exists()) throw new Error('Your account profile is missing. Ask an administrator to check the Firebase users collection.')
        const data = { id: profileSnapshot.id, ...profileSnapshot.data() }
        if (data.active === false) throw new Error('Your account is disabled.')
        setProfile({
          id: data.id,
          full_name: data.fullName,
          role: String(data.role || 'EMPLOYEE').toUpperCase(),
          department_id: data.departmentId || null,
          employee_id: data.employeeId || null,
        })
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
    configured: isFirebaseConfigured,
    async signIn(email, password) {
      if (!isFirebaseConfigured || !auth) throw new Error(firebaseConfigurationError)
      await initializeAuthPersistence()
      await signInWithEmailAndPassword(auth, email, password)
    },
    async signOut() {
      if (!isFirebaseConfigured || !auth) throw new Error(firebaseConfigurationError)
      await firebaseSignOut(auth)
    },
    async resetPassword(email) {
      if (!isFirebaseConfigured || !auth) throw new Error(firebaseConfigurationError)
      await sendPasswordResetEmail(auth, email)
    },
    async retryProfile() {
      if (!userId) return
      setProfileLoading(true)
      setError('')
      try {
        if (!isFirebaseConfigured || !db) throw new Error(firebaseConfigurationError)
        const profileSnapshot = await getDoc(doc(db, 'users', userId))
        if (!profileSnapshot.exists()) throw new Error('Your account profile is missing. Ask an administrator to check the Firebase users collection.')
        const data = { id: profileSnapshot.id, ...profileSnapshot.data() }
        if (data.active === false) throw new Error('Your account is disabled.')
        setProfile({
          id: data.id,
          full_name: data.fullName,
          role: String(data.role || 'EMPLOYEE').toUpperCase(),
          department_id: data.departmentId || null,
          employee_id: data.employeeId || null,
        })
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
