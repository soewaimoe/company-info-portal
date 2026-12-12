import { useCallback, useEffect, useRef, useState } from 'react'
import { getPortalData, watchPortalData } from '../services/portalService'
import { useAuth } from '../auth/useAuth'
import { PortalDataContext } from './PortalDataContext'

export function PortalDataProvider({ children }) {
  const { user, profile } = useAuth()
  const [data, setData] = useState({
    company: null,
    departments: [],
    employees: [],
    announcements: [],
    contacts: [],
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [realtimeError, setRealtimeError] = useState('')
  const requestId = useRef(0)
  const userId = user?.uid

  const refresh = useCallback(async (showLoading = false) => {
    const currentRequest = ++requestId.current
    if (showLoading) setLoading(true)
    try {
      const nextData = await getPortalData(profile)
      if (currentRequest !== requestId.current) return
      setData(nextData)
      setError('')
    } catch (loadError) {
      if (currentRequest !== requestId.current) return
      setError(loadError.message || 'Unable to load company information.')
    } finally {
      if (currentRequest === requestId.current) setLoading(false)
    }
  }, [profile])

  useEffect(() => {
    if (!userId) return undefined

    let active = true
    const unsubscribe = watchPortalData(profile, (nextData) => {
      if (!active) return
      setData(nextData)
      setError('')
      setRealtimeError('')
      setLoading(false)
    }, (realtimeFailure) => {
      if (!active) return
      setRealtimeError(realtimeFailure.message || 'Live updates are temporarily unavailable.')
    })

    return () => {
      active = false
      requestId.current += 1
      unsubscribe()
    }
  }, [refresh, userId, profile])

  const value = {
    data,
    loading,
    error,
    realtimeError,
    refresh: () => refresh(true),
  }

  return <PortalDataContext.Provider value={value}>{children}</PortalDataContext.Provider>
}
