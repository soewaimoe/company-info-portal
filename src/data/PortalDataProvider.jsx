import { useCallback, useEffect, useRef, useState } from 'react'
import { getPortalData } from '../services/portalService'
import { supabase } from '../lib/supabase'
import { useAuth } from '../auth/useAuth'
import { PortalDataContext } from './PortalDataContext'

const watchedTables = ['companies', 'departments', 'employees', 'announcements', 'contacts']

export function PortalDataProvider({ children }) {
  const { user } = useAuth()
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
  const userId = user?.id

  const refresh = useCallback(async (showLoading = false) => {
    const currentRequest = ++requestId.current
    if (showLoading) setLoading(true)
    try {
      const nextData = await getPortalData()
      if (currentRequest !== requestId.current) return
      setData(nextData)
      setError('')
    } catch (loadError) {
      if (currentRequest !== requestId.current) return
      setError(loadError.message || 'Unable to load company information.')
    } finally {
      if (currentRequest === requestId.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!userId) return undefined
    let active = true
    const load = async (showLoading = false) => {
      const currentRequest = ++requestId.current
      if (showLoading) setLoading(true)
      try {
        const nextData = await getPortalData()
        if (!active || currentRequest !== requestId.current) return
        setData(nextData)
        setError('')
      } catch (loadError) {
        if (!active || currentRequest !== requestId.current) return
        setError(loadError.message || 'Unable to load company information.')
      } finally {
        if (active && currentRequest === requestId.current) setLoading(false)
      }
    }

    load(true)
    const channel = supabase.channel(`portal-data-${userId}`)
    watchedTables.forEach((table) => {
      channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => load())
    })
    channel.subscribe((status) => {
      if (!active) return
      if (status === 'SUBSCRIBED') setRealtimeError('')
      if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        setRealtimeError('Live updates are temporarily unavailable. The information can still be refreshed manually.')
      }
    })

    return () => {
      active = false
      requestId.current += 1
      supabase.removeChannel(channel)
    }
  }, [userId])

  const value = { data, loading, error, realtimeError, refresh: () => refresh(true) }
  return <PortalDataContext.Provider value={value}>{children}</PortalDataContext.Provider>
}
