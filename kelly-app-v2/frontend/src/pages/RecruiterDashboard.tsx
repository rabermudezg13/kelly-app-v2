import React, { useState, useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import {
  getRecruiterStatus,
  updateRecruiterStatus,
  getAssignedSessions,
  startSession,
  completeSession,
  updateSessionDocuments,
  getLiveInfoSessions,
  getInfoSessions,
  deleteInfoSession,
  downloadAnswersPDF,
  getRowTemplates,
  getRowTemplate,
  generateRow,
  getNewHireOrientations,
  getNewHireOrientation,
  updateNewHireOrientation,
  bulkDeleteNewHireOrientations,
  deleteNewHireOrientationDuplicates,
  getFingerprints,
  getBadges,
  getMyVisits,
  notifyTeamVisit,
  getAllRecruiters,
  reassignSession,
  exportInfoSessionExcel,
  getCurrentUser,
  getRecruiterReassignmentPermission,
  getInfoSessionWorkflowProgress,
  updateInfoSessionWorkflowProgress,
} from '../services/api'
import type { AssignedSession, Recruiter, NewHireOrientation, NewHireOrientationWithSteps } from '../types'
import type { RowTemplate } from '../services/api'
import { formatMiamiTime, getMiamiDateKey, formatMiamiDateDisplay } from '../utils/dateUtils'
import NhoHistorySearch from '../components/NhoHistorySearch'
import CHRPage from './CHRPage'
import StatisticsDashboard from './StatisticsDashboard'
import EventManagement from '../components/EventManagement'
import PCListCheck from '../components/PCListCheck'
import TextTalentsPanel from '../components/TextTalentsPanel'
import TalentContactPanel from '../components/TalentContactPanel'
import AlfredPanel from '../components/AlfredPanel'
import TrackerFrame from '../components/TrackerFrame'
import * as XLSX from 'xlsx'

type RecruiterTabType = 'sessions' | 'all-info-sessions' | 'new-hire-orientation' | 'fingerprints' | 'badges' | 'my-visits' | 'statistics' | 'chr' | 'event' | 'ksn-tool' | 'pc-check' | 'smart-capture' | 'dashtracker' | 'text-talents' | 'talent-contact' | 'alfred'

function RecruiterDashboard() {
  const { recruiterId } = useParams<{ recruiterId: string }>()
  const [activeTab, setActiveTab] = useState<RecruiterTabType>('sessions')
  const [trackerOpened, setTrackerOpened] = useState(false)
  const [recruiter, setRecruiter] = useState<Recruiter | null>(null)
  const [sessions, setSessions] = useState<AssignedSession[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [exportLoading, setExportLoading] = useState(false)
  const [exportPeriod, setExportPeriod] = useState<'day' | 'week' | 'month' | 'year' | 'all'>('all')
  const [exportYear, setExportYear] = useState(new Date().getFullYear() - 1)
  const [selectedSession, setSelectedSession] = useState<AssignedSession | null>(null)
  const selectedSessionRef = useRef<AssignedSession | null>(null)
  const backgroundRefreshInFlightRef = useRef(false)
  const [documentStatus, setDocumentStatus] = useState({
    ob365_sent: false,
    i9_sent: false,
    existing_i9: false,
    ineligible: false,
    rejected: false,
    drug_screen: false,
    questions: false,
  })
  const [workflowStatus, setWorkflowStatus] = useState<Record<string, boolean>>({
    ob_sent: false,
    ob_completed: false,
    i9_sent: false,
    i9_completed: false,
    existing_i9: false,
    needs_schedule_fp: false,
    existing_fp: false,
    pending_drug_screening: false,
    drug_screening_complete: false,
    trainings_sent: false,
    nho_scheduled: false,
  })
  const [templates, setTemplates] = useState<RowTemplate[]>([])
  const [templatesLoadFailed, setTemplatesLoadFailed] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<RowTemplate | null>(null)
  const [sessionRowData, setSessionRowData] = useState<Record<string, any>>({})
  const [sessionGeneratedRow, setSessionGeneratedRow] = useState<string>('')
  const [sessionRowCopied, setSessionRowCopied] = useState(false)
  const [newHireOrientations, setNewHireOrientations] = useState<NewHireOrientation[]>([])
  const [selectedOrientation, setSelectedOrientation] = useState<NewHireOrientationWithSteps | null>(null)
  const [selectedNhoIds, setSelectedNhoIds] = useState<Set<number>>(new Set())
  const [fingerprints, setFingerprints] = useState<any[]>([])
  const [badges, setBadges] = useState<any[]>([])
  const [myVisits, setMyVisits] = useState<any[]>([])
  const [allInfoSessions, setAllInfoSessions] = useState<any[]>([])
  const [allRecruiters, setAllRecruiters] = useState<Recruiter[]>([])
  const [sessionsDaysBack, setSessionsDaysBack] = useState<number>(7)
  const [showReassignModal, setShowReassignModal] = useState(false)
  const [selectedNewRecruiter, setSelectedNewRecruiter] = useState<number | null>(null)
  const [canReassignTalents, setCanReassignTalents] = useState(false)
  const [reassignmentBlockedForRecruiter, setReassignmentBlockedForRecruiter] = useState(false)
  // Keep ref in sync with state so interval callbacks always read the latest value
  selectedSessionRef.current = selectedSession

  useEffect(() => {
    if (recruiterId) {
      loadData()
    }
  }, [recruiterId])

  useEffect(() => {
    if (!recruiterId) return
    Promise.all([getCurrentUser(), getRecruiterReassignmentPermission(parseInt(recruiterId))])
      .then(([user, permission]) => {
        const isAlwaysAllowed = user.role === 'admin' || user.role === 'management'
        const isAllowedRecruiter = user.role === 'recruiter' && permission.allow_reassignments
        setCanReassignTalents(isAlwaysAllowed || isAllowedRecruiter)
        setReassignmentBlockedForRecruiter(user.role === 'recruiter' && !permission.allow_reassignments)
      })
      .catch(() => {
        setCanReassignTalents(false)
        setReassignmentBlockedForRecruiter(false)
      })
  }, [recruiterId])

  // Persist selected session across page refreshes
  useEffect(() => {
    if (selectedSession) {
      localStorage.setItem(`selectedSessionId_${recruiterId}`, String(selectedSession.id))
    }
  }, [selectedSession?.id, recruiterId])

  const convertSessions = (rawSessions: any[]): AssignedSession[] => {
    const converted = rawSessions.map(session => ({
      id: session.id,
      first_name: session.first_name,
      last_name: session.last_name,
      email: session.email,
      phone: session.phone,
      zip_code: session.zip_code,
      session_type: session.session_type,
      time_slot: session.time_slot,
      status: session.status,
      is_in_exclusion_list: session.is_in_exclusion_list || false,
      exclusion_warning_shown: session.exclusion_warning_shown || false,
      ob365_sent: session.ob365_sent || false,
      i9_sent: session.i9_sent || false,
      existing_i9: session.existing_i9 || false,
      ineligible: session.ineligible || false,
      rejected: session.rejected || false,
      drug_screen: session.drug_screen || false,
      questions: session.questions || false,
      started_at: session.started_at || null,
      completed_at: session.completed_at || null,
      duration_minutes: session.duration_minutes || null,
      created_at: session.created_at,
      assigned_recruiter_id: session.assigned_recruiter_id,
      assigned_recruiter_name: session.assigned_recruiter_name,
      generated_row: session.generated_row || null,
      is_duplicate: session.is_duplicate || false,
      duplicate_count: session.duplicate_count || 1,
    }))
    converted.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    return converted
  }

  const loadData = async () => {
    if (!recruiterId) return
    try {
      setLoading(true)
      // Load critical data for the sessions tab in parallel (including recruiters for reassign modal)
      const [recruiterResult, sessionsResult, templatesResult, recruitersResult] = await Promise.allSettled([
        getRecruiterStatus(parseInt(recruiterId)),
        getAssignedSessions(parseInt(recruiterId)),
        getRowTemplates(true),
        getAllRecruiters(),
      ])

      if (recruiterResult.status === 'fulfilled') {
        setRecruiter(recruiterResult.value as Recruiter)
      } else if ((recruiterResult.reason as any)?.response?.status === 401) {
        localStorage.removeItem('token')
        window.location.href = '/staff/login'
        return
      }

      let rawSessions: any[] = []
      if (sessionsResult.status === 'fulfilled') {
        const val = sessionsResult.value
        rawSessions = val?.sessions && Array.isArray(val.sessions) ? val.sessions : Array.isArray(val) ? val : []
      }

      const convertedSessions = convertSessions(rawSessions)
      setSessions(convertedSessions)

      if (sessionsResult.status === 'fulfilled') {
        const updatedSelected = convertedSessions.find(s => s.id === selectedSession?.id)
        if (updatedSelected) {
          setSelectedSession(updatedSelected)
        } else {
          // Restore previously selected session from localStorage after a page refresh
          const savedId = localStorage.getItem(`selectedSessionId_${recruiterId}`)
          if (savedId) {
            const restored = convertedSessions.find(s => s.id === parseInt(savedId))
            if (restored) setSelectedSession(restored)
          }
        }
      }

      if (templatesResult.status === 'fulfilled' && Array.isArray(templatesResult.value)) {
        const templatesData: RowTemplate[] = templatesResult.value
        setTemplates(templatesData)
        setTemplatesLoadFailed(false)
        if (templatesData.length > 0 && !selectedTemplate) setSelectedTemplate(templatesData[0])
      } else {
        // A network/auth error is not the same as having no configured template.
        // Preserve any template already loaded so a transient request cannot break the session UI.
        console.error('Error loading row templates:', templatesResult.status === 'rejected' ? templatesResult.reason : 'Invalid response')
        setTemplatesLoadFailed(true)
      }

      if (recruitersResult.status === 'fulfilled') {
        setAllRecruiters(recruitersResult.value || [])
      }

      return convertedSessions
    } catch (error: any) {
      if (error?.response?.status === 401) {
        localStorage.removeItem('token')
        window.location.href = '/staff/login'
      }
    } finally {
      setLoading(false)
    }
  }

  // Load tab-specific data lazily when tab changes
  const loadTabData = async (tab: RecruiterTabType) => {
    if (!recruiterId) return
    try {
      switch (tab) {
        case 'new-hire-orientation': {
          const data = await getNewHireOrientations(7, true)
          setNewHireOrientations(data || [])
          break
        }
        case 'fingerprints': {
          const data = await getFingerprints()
          setFingerprints(data || [])
          break
        }
        case 'badges': {
          const data = await getBadges()
          setBadges(data || [])
          break
        }
        case 'my-visits': {
          const data = await getMyVisits()
          setMyVisits(data || [])
          break
        }
        case 'all-info-sessions': {
          const [sessions, recruiters] = await Promise.allSettled([
            getInfoSessions(sessionsDaysBack),
            getAllRecruiters(),
          ])
          if (sessions.status === 'fulfilled') setAllInfoSessions(sessions.value || [])
          if (recruiters.status === 'fulfilled') setAllRecruiters(recruiters.value || [])
          break
        }
      }
    } catch (error) {
      console.error('Error loading tab data:', error)
    }
  }

  const refreshDataInBackground = async () => {
    if (!recruiterId || backgroundRefreshInFlightRef.current) return
    backgroundRefreshInFlightRef.current = true
    try {
      // Only refresh recruiter status + assigned sessions (2 lightweight calls)
      const [recruiterResult, sessionsResult] = await Promise.allSettled([
        getRecruiterStatus(parseInt(recruiterId)),
        getAssignedSessions(parseInt(recruiterId)),
      ])

      if (recruiterResult.status === 'fulfilled') {
        setRecruiter(recruiterResult.value as Recruiter)
      } else if ((recruiterResult.reason as any)?.response?.status === 401) {
        localStorage.removeItem('token')
        window.location.href = '/staff/login'
        return
      }

      if (sessionsResult.status === 'fulfilled') {
        const val = sessionsResult.value
        const raw = val?.sessions && Array.isArray(val.sessions) ? val.sessions : Array.isArray(val) ? val : []
        const converted = convertSessions(raw)
        setSessions(converted)
        // Use ref to always read the current selected session, avoiding stale closure issues
        const current = selectedSessionRef.current
        if (current) {
          const updated = converted.find(s => s.id === current.id)
          if (updated) setSelectedSession(updated)
        }
      }
    } catch (error: any) {
      if (error?.response?.status === 401) {
        localStorage.removeItem('token')
        window.location.href = '/staff/login'
      }
    } finally {
      backgroundRefreshInFlightRef.current = false
    }
  }

  // Load tab data lazily when tab changes
  useEffect(() => {
    loadTabData(activeTab)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab])

  // Background refresh only for sessions tab — every 30 seconds
  useEffect(() => {
    if (!recruiterId) return
    const intervalId = setInterval(() => {
      if (activeTab === 'sessions' && document.visibilityState === 'visible') {
        refreshDataInBackground()
      }
    }, 30000)
    return () => clearInterval(intervalId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recruiterId, activeTab])

  const handleStatusToggle = async () => {
    if (!recruiter || !recruiterId) return
    const newStatus = recruiter.status === 'available' ? 'busy' : 'available'
    try {
      await updateRecruiterStatus(parseInt(recruiterId), newStatus)
      setRecruiter({ ...recruiter, status: newStatus })
    } catch (error) {
      console.error('Error updating status:', error)
      alert('Error updating status')
    }
  }

  const handleStartSession = async (sessionId: number) => {
    if (!recruiterId) return
    try {
      const result = await startSession(parseInt(recruiterId), sessionId)
      await loadData()
      
      // If row was generated, load it for editing
      if (result.generated_row) {
        // Reload sessions to get updated data
        const allSessionsData = await getInfoSessions(sessionsDaysBack)
        const updatedSessionData = allSessionsData.find(s => s.id === sessionId)
        if (updatedSessionData) {
          // Convert to AssignedSession format
          const updatedSession: AssignedSession = {
            id: updatedSessionData.id,
            first_name: updatedSessionData.first_name,
            last_name: updatedSessionData.last_name,
            email: updatedSessionData.email,
            phone: updatedSessionData.phone,
            zip_code: updatedSessionData.zip_code,
            session_type: updatedSessionData.session_type,
            time_slot: updatedSessionData.time_slot,
            status: updatedSessionData.status,
            ob365_sent: updatedSessionData.ob365_sent || false,
            i9_sent: updatedSessionData.i9_sent || false,
            existing_i9: updatedSessionData.existing_i9 || false,
            ineligible: updatedSessionData.ineligible || false,
            rejected: updatedSessionData.rejected || false,
            drug_screen: updatedSessionData.drug_screen || false,
            questions: updatedSessionData.questions || false,
            started_at: updatedSessionData.started_at || null,
            completed_at: updatedSessionData.completed_at || null,
            duration_minutes: updatedSessionData.duration_minutes || null,
            created_at: updatedSessionData.created_at,
            assigned_recruiter_id: updatedSessionData.assigned_recruiter_id,
            assigned_recruiter_name: updatedSessionData.assigned_recruiter_name,
            generated_row: result.generated_row,
          }
          setSelectedSession(updatedSession)
        }
      }
      
      alert('Session started! Row generated.')
    } catch (error) {
      console.error('Error starting session:', error)
      alert('Error starting session')
    }
  }


  const handleCompleteSession = async () => {
    if (!selectedSession || !recruiterId) return
    try {
      // Only send fields that are explicitly set (not false by default)
      // Filter out false values to avoid sending unnecessary data
      const cleanDocumentStatus: {
        ob365_sent?: boolean
        i9_sent?: boolean
        existing_i9?: boolean
        ineligible?: boolean
        rejected?: boolean
        drug_screen?: boolean
        questions?: boolean
      } = {}
      
      // Only include fields that are true (explicitly checked)
      if (documentStatus.ob365_sent) cleanDocumentStatus.ob365_sent = true
      if (documentStatus.i9_sent) cleanDocumentStatus.i9_sent = true
      if (documentStatus.existing_i9) cleanDocumentStatus.existing_i9 = true
      if (documentStatus.ineligible) cleanDocumentStatus.ineligible = true
      if (documentStatus.rejected) cleanDocumentStatus.rejected = true
      if (documentStatus.drug_screen) cleanDocumentStatus.drug_screen = true
      if (documentStatus.questions) cleanDocumentStatus.questions = true
      
      console.log('📤 Completing session:', {
        sessionId: selectedSession.id,
        recruiterId: parseInt(recruiterId),
        documentStatus: cleanDocumentStatus
      })
      
      // Optimistically update the local state immediately
      setSessions(prevSessions => 
        prevSessions.map(session => 
          session.id === selectedSession.id 
            ? { ...session, status: 'completed' as const }
            : session
        )
      )
      
      const result = await completeSession(parseInt(recruiterId), selectedSession.id, cleanDocumentStatus)
      console.log('✅ Session completed, result:', result)
      
      // Close the modal immediately
      setSelectedSession(null)
      setDocumentStatus({
        ob365_sent: false,
        i9_sent: false,
        existing_i9: false,
        ineligible: false,
        rejected: false,
        drug_screen: false,
        questions: false,
      })
      
      // Force refresh all data to get updated status from server
      await loadData()
      
      alert('Session completed! Status updated to "completed".')
    } catch (error: any) {
      console.error('❌ Error completing session:', error)
      console.error('Error type:', typeof error)
      console.error('Error constructor:', error?.constructor?.name)
      console.error('Error response:', error.response)
      console.error('Error originalError:', error.originalError)
      console.error('Error details:', error.response?.data || error.message)
      console.error('Error status:', error.response?.status)
      console.error('Error message:', error.message)
      console.error('Full error object:', JSON.stringify(error, null, 2))
      
      // Revert optimistic update on error
      setSessions(prevSessions => 
        prevSessions.map(session => 
          session.id === selectedSession.id 
            ? { ...session, status: selectedSession.status }
            : session
        )
      )
      
      // Extract error message from various possible locations
      let errorMessage = 'Unknown error'
      if (error.message && error.message !== 'Unknown error') {
        errorMessage = error.message
      } else if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message
      } else if (error.originalError?.message) {
        errorMessage = error.originalError.message
      } else if (typeof error === 'string') {
        errorMessage = error
      }
      
      alert(`Error completing session: ${errorMessage}`)
    }
  }

  const handleUpdateDocuments = async () => {
    if (!selectedSession || !recruiterId) return
    try {
      await updateSessionDocuments(parseInt(recruiterId), selectedSession.id, documentStatus)

      // Reload data - loadData() now preserves sessionRowData and sessionGeneratedRow automatically
      await loadData()

      alert('Documents updated!')
    } catch (error) {
      console.error('Error updating documents:', error)
      alert('Error updating documents')
    }
  }

  const handleReassignSession = async () => {
    if (!selectedSession || !recruiterId || !selectedNewRecruiter) return
    try {
      await reassignSession(parseInt(recruiterId), selectedSession.id, selectedNewRecruiter)
      await loadData()
      setShowReassignModal(false)
      setSelectedSession(null)
      alert('Session reassigned successfully!')
    } catch (error) {
      console.error('Error reassigning session:', error)
      alert('Error reassigning session')
    }
  }

  const handleOpenOrientationDetails = async (orientation: NewHireOrientation) => {
    try {
      const fullOrientation = await getNewHireOrientation(orientation.id)
      setSelectedOrientation(fullOrientation)
    } catch (error) {
      console.error('Error loading orientation details:', error)
      alert('Error loading orientation details')
    }
  }

  const handleSaveOrientationDetails = async () => {
    if (!selectedOrientation) return
    
    try {
      await updateNewHireOrientation(selectedOrientation.id, {
        process_status: selectedOrientation.process_status,
        badge_status: selectedOrientation.badge_status,
        missing_steps: selectedOrientation.missing_steps,
        status: selectedOrientation.status
      })
      await loadData()
      setSelectedOrientation(null)
      alert('Orientation details updated successfully')
    } catch (error) {
      console.error('Error saving orientation details:', error)
      alert('Error saving orientation details')
    }
  }

  const renderAllInfoSessions = () => {
    if (loading) return <p className="text-center py-8">Loading...</p>
    
    // Group sessions by date and time slot
    const groupedSessions: { [key: string]: any[] } = {}
    allInfoSessions.forEach((session) => {
      const dateKey = getMiamiDateKey(session.created_at)
      const groupKey = `${dateKey}_${session.time_slot}`
      if (!groupedSessions[groupKey]) {
        groupedSessions[groupKey] = []
      }
      groupedSessions[groupKey].push(session)
    })
    
    // Sort group keys (most recent first, then by time slot)
    const sortedGroupKeys = Object.keys(groupedSessions).sort((a, b) => {
      const parts_a = a.split('_')
      const parts_b = b.split('_')
      const dateA = parts_a[0]
      const dateB = parts_b[0]
      // Get everything after the first underscore as the time slot
      const timeA = parts_a.slice(1).join('_')
      const timeB = parts_b.slice(1).join('_')

      console.log(`🔍 Key A: "${a}" -> date: "${dateA}", time: "${timeA}"`)
      console.log(`🔍 Key B: "${b}" -> date: "${dateB}", time: "${timeB}"`)

      if (dateA !== dateB) {
        return dateB.localeCompare(dateA) // Most recent first
      }
      // Same date, sort by time slot chronologically (earliest first)
      const parseTime = (timeStr: string) => {
        if (!timeStr) return 0
        const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i)
        if (!match) {
          console.log('⚠️ Failed to parse time:', timeStr)
          return 0
        }
        let hours = parseInt(match[1])
        const minutes = parseInt(match[2])
        const period = match[3].toUpperCase()
        if (period === 'PM' && hours !== 12) hours += 12
        if (period === 'AM' && hours === 12) hours = 0
        const totalMinutes = hours * 60 + minutes
        console.log(`🕐 Parsed time "${timeStr}": ${hours}:${minutes} ${period} = ${totalMinutes} minutes`)
        return totalMinutes
      }
      const timeAMinutes = parseTime(timeA)
      const timeBMinutes = parseTime(timeB)
      const comparison = timeBMinutes - timeAMinutes // Inverted: latest time first (1:30 PM, 10:00 AM, 8:30 AM)
      console.log(`📊 Final comparison: "${timeA}" (${timeAMinutes} min) vs "${timeB}" (${timeBMinutes} min) = ${comparison}`)
      return comparison
    })
    
    return (
      <div className="dashboard-data-surface bg-white rounded-lg shadow-lg p-6 space-y-4">
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4 flex flex-wrap justify-between items-center gap-3">
          <p className="text-blue-800 font-bold">📋 All Info Sessions</p>
          <div className="flex items-center gap-2">
            <select
              value={sessionsDaysBack}
              onChange={async (e) => {
                const val = parseInt(e.target.value)
                setSessionsDaysBack(val)
                try {
                  setLoading(true)
                  const allSessions = await getInfoSessions(val)
                  setAllInfoSessions(allSessions || [])
                } catch (error) {
                  console.error('Error loading sessions:', error)
                } finally {
                  setLoading(false)
                }
              }}
              className="px-3 py-2 border border-blue-300 rounded text-sm bg-white"
            >
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
              <option value={180}>Last 6 months</option>
              <option value={365}>Last year</option>
              <option value={0}>All time</option>
            </select>
            <button
              onClick={async () => {
                try {
                  setLoading(true)
                  const allSessions = await getInfoSessions(sessionsDaysBack)
                  setAllInfoSessions(allSessions || [])
                } catch (error) {
                  console.error('Error refreshing:', error)
                } finally {
                  setLoading(false)
                }
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-semibold"
            >
            🔄 Refresh
            </button>
          </div>
        </div>
        {allInfoSessions.length === 0 ? (
          <p className="text-center py-8 text-gray-500">No info sessions found</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto">
              <thead>
                <tr className="bg-gray-200">
                  <th className="px-4 py-2 text-left">#</th>
                  <th className="px-4 py-2 text-left">Name</th>
                  <th className="px-4 py-2 text-left">Email</th>
                  <th className="px-4 py-2 text-left">Phone</th>
                  <th className="px-4 py-2 text-left">ZIP Code</th>
                  <th className="px-4 py-2 text-left">Time Slot</th>
                  <th className="px-4 py-2 text-left">Registered At</th>
                  <th className="px-4 py-2 text-left">Assigned Recruiter</th>
                  <th className="px-4 py-2 text-left">Status</th>
                  <th className="px-4 py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedGroupKeys.map((groupKey, groupIndex) => {
                  const sessionsForGroup = groupedSessions[groupKey]
                  const [dateKey, timeSlot] = groupKey.split('_')
                  const firstSession = sessionsForGroup[0]
                  const isMorning = timeSlot === '8:30 AM'

                  // Check if this is a new date (different from previous group)
                  const isNewDate = groupIndex === 0 ||
                    dateKey !== sortedGroupKeys[groupIndex - 1].split('_')[0]

                  return (
                    <React.Fragment key={groupKey}>
                      {/* Date Separator Row - Show when starting a new date */}
                      {isNewDate && (
                        <tr>
                          <td colSpan={10} className="px-0 py-0">
                            <div
                              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3"
                              style={{
                                fontSize: '1.25rem',
                                fontWeight: 'bold',
                                textAlign: 'center',
                                borderTop: groupIndex > 0 ? '4px solid #e5e7eb' : 'none',
                                marginTop: groupIndex > 0 ? '1rem' : '0'
                              }}
                            >
                              📅 {formatMiamiDateDisplay(firstSession.created_at)}
                            </div>
                          </td>
                        </tr>
                      )}
                      {/* Group Header - Time Slot and Session Type */}
                      <tr>
                        <td colSpan={10} className={`px-4 py-4 ${isMorning ? 'bg-blue-200' : 'bg-green-200'} border-t-2 ${isMorning ? 'border-blue-400' : 'border-green-400'} border-b-2`}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <span className={`px-3 py-1 rounded-lg font-bold text-lg ${isMorning ? 'bg-blue-600 text-white' : 'bg-green-600 text-white'}`}>
                                ⏰ {timeSlot}
                              </span>
                              <span className="text-gray-600 font-semibold">
                                {firstSession.session_type === 'paraprofessional' ? '🎓 Paraprofessional' : firstSession.session_type === 'new-hire' ? '📋 New Hire' : '🔄 Reactivation'}
                              </span>
                            </div>
                            <span className="text-gray-700 font-semibold">
                              {sessionsForGroup.length} {sessionsForGroup.length === 1 ? 'session' : 'sessions'}
                            </span>
                          </div>
                        </td>
                      </tr>
                      {sessionsForGroup.map((session, sessionIndex) => {
                        // Color based on status first, then time slot
                        const isCompleted = session.status === 'completed'
                        const isMorning = session.time_slot === '8:30 AM'
                        const rowBgColor = isCompleted 
                          ? 'bg-green-100 hover:bg-green-200 border-green-300' 
                          : isMorning 
                            ? 'bg-blue-50 hover:bg-blue-100' 
                            : 'bg-green-50 hover:bg-green-100'

                        return (
                        <tr key={session.id} className={`border-b ${rowBgColor}`}>
                          <td className="px-4 py-2 font-semibold text-gray-600">
                            {sessionIndex + 1}
                          </td>
                          <td className="px-4 py-2 font-semibold">
                            <div className="flex items-center gap-2">
                              <span>{session.first_name} {session.last_name}</span>
                              {(session as any).is_duplicate && (
                                <span className="px-2 py-1 bg-orange-500 text-white text-xs font-bold rounded" title={`⚠️ DUPLICATE - Registered ${(session as any).duplicate_count} times`}>
                                  ⚠️ DUPLICATE ({(session as any).duplicate_count}x)
                                </span>
                              )}
                              {session.is_in_exclusion_list && (
                                <span className="px-2 py-1 bg-red-600 text-white text-xs font-bold rounded" title="⚠️ IN PC/RR EXCLUSION LIST">
                                  ⚠️ PC/RR
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-2">{session.email}</td>
                          <td className="px-4 py-2">{session.phone}</td>
                          <td className="px-4 py-2">{session.zip_code}</td>
                          <td className="px-4 py-2">
                            <span className={`px-2 py-1 rounded text-sm font-semibold ${
                              session.time_slot === '8:30 AM' ? 'bg-blue-200 text-blue-900' : 'bg-green-200 text-green-900'
                            }`}>
                              {session.time_slot}
                            </span>
                          </td>
                          <td className="px-4 py-2">
                            <span className="text-gray-700 text-sm">
                              {formatMiamiTime(session.created_at)}
                            </span>
                          </td>
                          <td className="px-4 py-2">
                            {session.assigned_recruiter_name ? (
                              <a
                                href={`/recruiter/${session.assigned_recruiter_id}/dashboard`}
                                className={`px-2 py-1 rounded text-sm ${
                                  session.assigned_recruiter_id === parseInt(recruiterId || '0')
                                    ? 'bg-blue-600 text-white hover:bg-blue-700 font-semibold'
                                    : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                                }`}
                              >
                                {session.assigned_recruiter_name}
                                {session.assigned_recruiter_id === parseInt(recruiterId || '0') && ' (You)'}
                              </a>
                            ) : (
                              <span className="text-gray-400">Not assigned</span>
                            )}
                          </td>
                          <td className="px-4 py-2">
                            <span className={`px-2 py-1 rounded text-sm font-semibold ${
                              session.status === 'completed'
                                ? 'bg-green-500 text-white'
                                : session.status === 'interview_in_progress'
                                ? 'bg-purple-100 text-purple-800'
                                : session.status === 'answers_submitted'
                                ? 'bg-teal-100 text-teal-800'
                                : session.status === 'initiated'
                                ? 'bg-orange-100 text-orange-800'
                                : session.status === 'in-progress'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {session.status === 'completed' ? '✓ Completed' : session.status}
                            </span>
                          </td>
                          <td className="px-4 py-2">
                            <div className="flex gap-1">
                              <button
                                onClick={async (e) => {
                                  e.stopPropagation()
                                  const link = `${window.location.origin}/info-session/${session.id}/questions`
                                  try {
                                    await navigator.clipboard.writeText(link)
                                    alert('Link copied! Send it to the aspirant so they can answer or edit their questions.')
                                  } catch {
                                    const textArea = document.createElement('textarea')
                                    textArea.value = link
                                    document.body.appendChild(textArea)
                                    textArea.select()
                                    document.execCommand('copy')
                                    document.body.removeChild(textArea)
                                    alert('Link copied! Send it to the aspirant so they can answer or edit their questions.')
                                  }
                                }}
                                className="px-3 py-1 bg-teal-600 text-white rounded hover:bg-teal-700 text-sm font-semibold transition-colors"
                                title="Copy questions link for this aspirant"
                              >
                                📋 Questions Link
                              </button>
                              <button
                                onClick={async (e) => {
                                  e.stopPropagation()
                                  const confirmed = window.confirm(
                                    `Are you sure you want to delete the registration for ${session.first_name} ${session.last_name}?\n\nThis action cannot be undone.`
                                  )
                                  if (confirmed) {
                                    try {
                                      await deleteInfoSession(session.id)
                                      alert('Registration deleted successfully')
                                      // Reload data
                                      await loadData()
                                      // Also refresh all info sessions
                                      const allSessions = await getInfoSessions(sessionsDaysBack)
                                      setAllInfoSessions(allSessions || [])
                                    } catch (error: any) {
                                      console.error('Error deleting session:', error)
                                      alert(`Error deleting registration: ${error.response?.data?.detail || error.message || 'Unknown error'}`)
                                    }
                                  }
                                }}
                                className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm font-semibold transition-colors"
                                title="Delete registration"
                              >
                                🗑️ Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                        )
                      })}
                    </React.Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    )
  }

  const renderMyVisits = () => {
    if (loading) return <p className="text-center py-8">Loading...</p>
    
    // Group visits by date
    const groupedVisits: { [key: string]: any[] } = {}
    myVisits.forEach((visit) => {
      const dateKey = getMiamiDateKey(visit.created_at)
      if (!groupedVisits[dateKey]) {
        groupedVisits[dateKey] = []
      }
      groupedVisits[dateKey].push(visit)
    })
    
    // Sort date keys (most recent first)
    const sortedDateKeys = Object.keys(groupedVisits).sort().reverse()
    
    // Count unread/pending visits
    const unreadVisits = myVisits.filter(v => v.status === 'pending')
    
    return (
      <div className="dashboard-data-surface bg-white rounded-lg shadow-lg p-6 space-y-4">
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <p className="text-blue-800 font-bold">👥 My Visits</p>
            {unreadVisits.length > 0 && (
              <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold animate-pulse">
                🔔 {unreadVisits.length} New
              </span>
            )}
          </div>
          <button
            onClick={async () => {
              try {
                await loadData()
                alert('Data refreshed!')
              } catch (error) {
                console.error('Error refreshing:', error)
                alert('Error refreshing data')
              }
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-semibold"
          >
            🔄 Refresh
          </button>
        </div>
        {myVisits.length === 0 ? (
          <div className="text-center py-8">
            <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-4 text-left max-w-2xl mx-auto">
              <p className="text-yellow-800 font-bold mb-2">⚠️ No visits found</p>
              <p className="text-yellow-700 text-sm mb-2">
                If you just created a visit, make sure:
              </p>
              <ul className="text-yellow-700 text-sm list-disc list-inside space-y-1">
                <li>You selected yourself as the staff member to visit</li>
                <li>You are logged in with the correct account</li>
                <li>The visit was created successfully (check for confirmation message)</li>
              </ul>
            </div>
            <p className="text-gray-500 mb-4">No visits assigned to you</p>
            <p className="text-sm text-gray-400 mb-4">
              Visits will appear here when someone registers a team visit and selects you as the staff member to visit.
            </p>
            <button
              onClick={async () => {
                try {
                  setLoading(true)
                  await loadData()
                  alert('Data refreshed! Check the list again.')
                } catch (error) {
                  console.error('Error refreshing:', error)
                  alert('Error refreshing data. Please check the console for details.')
                } finally {
                  setLoading(false)
                }
              }}
              className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 text-sm"
            >
              🔄 Refresh to check for new visits
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto">
              <thead>
                <tr className="bg-gray-200">
                  <th className="px-4 py-2 text-left">#</th>
                  <th className="px-4 py-2 text-left">Visitor Name</th>
                  <th className="px-4 py-2 text-left">Email</th>
                  <th className="px-4 py-2 text-left">Team</th>
                  <th className="px-4 py-2 text-left">Reason</th>
                  <th className="px-4 py-2 text-left">Registered At</th>
                  <th className="px-4 py-2 text-left">Status</th>
                  <th className="px-4 py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedDateKeys.map((dateKey, dateIndex) => {
                  const visitsForDate = groupedVisits[dateKey]
                  return (
                    <React.Fragment key={dateKey}>
                      {dateIndex > 0 && (
                        <tr>
                          <td colSpan={8} className="px-4 py-3 bg-gray-100 border-t-2 border-gray-300">
                            <div className="text-center">
                              <span className="text-gray-700 font-bold text-lg">
                                ─── {formatMiamiDateDisplay(visitsForDate[0].created_at)} ───
                              </span>
                            </div>
                          </td>
                        </tr>
                      )}
                      {visitsForDate.map((visit, visitIndex) => (
                        <tr key={visit.id} className={`border-b hover:bg-gray-50 ${
                          visit.status === 'pending' ? 'bg-yellow-50' : ''
                        }`}>
                          <td className="px-4 py-2 font-semibold text-gray-600">
                            {visitIndex + 1}
                          </td>
                          <td className="px-4 py-2 font-semibold">
                            {visit.visitor_name}
                          </td>
                          <td className="px-4 py-2">{visit.visitor_email || 'N/A'}</td>
                          <td className="px-4 py-2">{visit.team || 'N/A'}</td>
                          <td className="px-4 py-2">
                            <div className="max-w-xs truncate" title={visit.reason}>
                              {visit.reason}
                            </div>
                          </td>
                          <td className="px-4 py-2">
                            <span className="text-gray-700 text-sm">
                              {formatMiamiTime(visit.created_at)}
                            </span>
                          </td>
                          <td className="px-4 py-2">
                            <span className={`px-2 py-1 rounded text-sm ${
                              visit.status === 'completed' 
                                ? 'bg-green-100 text-green-800' 
                                : visit.status === 'notified'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {visit.status}
                            </span>
                          </td>
                          <td className="px-4 py-2">
                            {visit.status === 'pending' && (
                              <button
                                onClick={async () => {
                                  try {
                                    await notifyTeamVisit(visit.id)
                                    await loadData()
                                  } catch (error) {
                                    console.error('Error notifying visit:', error)
                                    alert('Error marking as notified')
                                  }
                                }}
                                className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                              >
                                Mark as Notified
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    )
  }

  const renderBadges = () => {
    if (loading) return <p className="text-center py-8">Loading...</p>
    
    // Group badges by date
    const groupedBadges: { [key: string]: any[] } = {}
    badges.forEach((badge) => {
      const dateKey = getMiamiDateKey(badge.created_at)
      if (!groupedBadges[dateKey]) {
        groupedBadges[dateKey] = []
      }
      groupedBadges[dateKey].push(badge)
    })
    
    // Sort date keys (most recent first)
    const sortedDateKeys = Object.keys(groupedBadges).sort().reverse()
    
    return (
      <div className="dashboard-data-surface bg-white rounded-lg shadow-lg p-6 space-y-4">
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4">
          <p className="text-blue-800 font-bold">🪪 Badges</p>
        </div>
        {badges.length === 0 ? (
          <p className="text-center py-8 text-gray-500">No badges registered</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto">
              <thead>
                <tr className="bg-gray-200">
                  <th className="px-4 py-2 text-left">#</th>
                  <th className="px-4 py-2 text-left">Name</th>
                  <th className="px-4 py-2 text-left">Email</th>
                  <th className="px-4 py-2 text-left">Phone</th>
                  <th className="px-4 py-2 text-left">Registered At</th>
                  <th className="px-4 py-2 text-left">Status</th>
                  <th className="px-4 py-2 text-left">Print Badge</th>
                </tr>
              </thead>
              <tbody>
                {sortedDateKeys.map((dateKey, dateIndex) => {
                  const badgesForDate = groupedBadges[dateKey]
                  return (
                    <React.Fragment key={dateKey}>
                      {dateIndex > 0 && (
                        <tr>
                          <td colSpan={7} className="px-4 py-3 bg-gray-100 border-t-2 border-gray-300">
                            <div className="text-center">
                              <span className="text-gray-700 font-bold text-lg">
                                ─── {formatMiamiDateDisplay(badgesForDate[0].created_at)} ───
                              </span>
                            </div>
                          </td>
                        </tr>
                      )}
                      {badgesForDate.map((badge, badgeIndex) => (
                        <tr key={badge.id} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-2 font-semibold text-gray-600">
                            {badgeIndex + 1}
                          </td>
                          <td className="px-4 py-2 font-semibold">
                            {badge.first_name} {badge.last_name}
                          </td>
                          <td className="px-4 py-2">{badge.email}</td>
                          <td className="px-4 py-2">{badge.phone}</td>
                          <td className="px-4 py-2">
                            <span className="text-gray-700 text-sm">
                              {formatMiamiTime(badge.created_at)}
                            </span>
                          </td>
                          <td className="px-4 py-2">
                            <span className={`px-2 py-1 rounded text-sm ${
                              badge.status === 'completed' 
                                ? 'bg-green-100 text-green-800' 
                                : badge.status === 'in-progress'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {badge.status}
                            </span>
                          </td>
                          <td className="px-4 py-2">
                            <a
                              href="https://kellyeducationsouthflorida.us.trustedauth.com/#/"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-1 px-4 rounded text-sm transition-colors"
                            >
                              🖨️ Print
                            </a>
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    )
  }

  const renderFingerprints = () => {
    if (loading) return <p className="text-center py-8">Loading...</p>
    
    // Group fingerprints by date
    const groupedFingerprints: { [key: string]: any[] } = {}
    fingerprints.forEach((fingerprint) => {
      const dateKey = getMiamiDateKey(fingerprint.created_at)
      if (!groupedFingerprints[dateKey]) {
        groupedFingerprints[dateKey] = []
      }
      groupedFingerprints[dateKey].push(fingerprint)
    })
    
    // Sort date keys (most recent first)
    const sortedDateKeys = Object.keys(groupedFingerprints).sort().reverse()
    
    return (
      <div className="dashboard-data-surface bg-white rounded-lg shadow-lg p-6 space-y-4">
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4">
          <p className="text-blue-800 font-bold">👆 Fingerprints</p>
        </div>
        {fingerprints.length === 0 ? (
          <p className="text-center py-8 text-gray-500">No fingerprint appointments registered</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto">
              <thead>
                <tr className="bg-gray-200">
                  <th className="px-4 py-2 text-left">#</th>
                  <th className="px-4 py-2 text-left">Name</th>
                  <th className="px-4 py-2 text-left">Email</th>
                  <th className="px-4 py-2 text-left">Phone</th>
                  <th className="px-4 py-2 text-left">ZIP Code</th>
                  <th className="px-4 py-2 text-left">Appointment Time</th>
                  <th className="px-4 py-2 text-left">Type</th>
                  <th className="px-4 py-2 text-left">Registered At</th>
                  <th className="px-4 py-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {sortedDateKeys.map((dateKey, dateIndex) => {
                  const fingerprintsForDate = groupedFingerprints[dateKey]
                  return (
                    <React.Fragment key={dateKey}>
                      {dateIndex > 0 && (
                        <tr>
                          <td colSpan={9} className="px-4 py-3 bg-gray-100 border-t-2 border-gray-300">
                            <div className="text-center">
                              <span className="text-gray-700 font-bold text-lg">
                                ─── {formatMiamiDateDisplay(fingerprintsForDate[0].created_at)} ───
                              </span>
                            </div>
                          </td>
                        </tr>
                      )}
                      {fingerprintsForDate.map((fingerprint, fingerprintIndex) => (
                        <tr key={fingerprint.id} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-2 font-semibold text-gray-600">
                            {fingerprintIndex + 1}
                          </td>
                          <td className="px-4 py-2 font-semibold">
                            {fingerprint.first_name} {fingerprint.last_name}
                          </td>
                          <td className="px-4 py-2">{fingerprint.email}</td>
                          <td className="px-4 py-2">{fingerprint.phone}</td>
                          <td className="px-4 py-2">{fingerprint.zip_code || 'N/A'}</td>
                          <td className="px-4 py-2">{fingerprint.appointment_time}</td>
                          <td className="px-4 py-2">
                            <span className={`px-2 py-1 rounded text-sm ${
                              fingerprint.fingerprint_type === 'dcf' 
                                ? 'bg-purple-100 text-purple-800' 
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {fingerprint.fingerprint_type}
                            </span>
                          </td>
                          <td className="px-4 py-2">
                            <span className="text-gray-700 text-sm">
                              {formatMiamiTime(fingerprint.created_at)}
                            </span>
                          </td>
                          <td className="px-4 py-2">
                            <span className={`px-2 py-1 rounded text-sm ${
                              fingerprint.status === 'completed' 
                                ? 'bg-green-100 text-green-800' 
                                : fingerprint.status === 'in-progress'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {fingerprint.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    )
  }

  const renderNewHireOrientations = () => {
    if (loading) return <p className="text-center py-8">Loading...</p>

    // Group orientations by date
    const groupedOrientations: { [key: string]: NewHireOrientation[] } = {}
    newHireOrientations.forEach((orientation) => {
      const dateKey = getMiamiDateKey(orientation.created_at)
      if (!groupedOrientations[dateKey]) {
        groupedOrientations[dateKey] = []
      }
      groupedOrientations[dateKey].push(orientation)
    })

    // Sort date keys (most recent first)
    const sortedDateKeys = Object.keys(groupedOrientations).sort().reverse()

    const allIds = newHireOrientations.map(o => o.id)
    const allSelected = allIds.length > 0 && allIds.every(id => selectedNhoIds.has(id))

    const handleToggleAll = () => {
      if (allSelected) {
        setSelectedNhoIds(new Set())
      } else {
        setSelectedNhoIds(new Set(allIds))
      }
    }

    const handleToggleOne = (id: number) => {
      const next = new Set(selectedNhoIds)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      setSelectedNhoIds(next)
    }

    const handleDeleteSelected = async () => {
      if (selectedNhoIds.size === 0) return
      if (!confirm(`Delete ${selectedNhoIds.size} selected attendee(s)? This cannot be undone.`)) return
      try {
        const result = await bulkDeleteNewHireOrientations(Array.from(selectedNhoIds))
        setSelectedNhoIds(new Set())
        const orientations = await getNewHireOrientations(7, true)
        setNewHireOrientations(orientations)
        alert(`${result.deleted} attendee(s) deleted.`)
      } catch (e) {
        alert('Error deleting attendees.')
      }
    }

    const handleDeleteDuplicates = async () => {
      if (!confirm('Delete all duplicate registrations? Only the first registration per person per session will be kept.')) return
      try {
        const result = await deleteNewHireOrientationDuplicates()
        setSelectedNhoIds(new Set())
        const orientations = await getNewHireOrientations(7, true)
        setNewHireOrientations(orientations)
        alert(`${result.deleted} duplicate(s) deleted.`)
      } catch (e) {
        alert('Error deleting duplicates.')
      }
    }

    const handleExportNhoDate = (dateKey: string) => {
      const rows = (groupedOrientations[dateKey] || [])
        .slice()
        .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())

      if (rows.length === 0) {
        alert('No visitors to export for this date.')
        return
      }

      const titleCase = (value: string) =>
        value
          .trim()
          .toLowerCase()
          .replace(/(^|[\\s'-])([a-z])/g, (_, prefix, letter) => prefix + letter.toUpperCase())

      const excelRows = rows.map((orientation, index) => ({
        N: index + 1,
        NAME: `${titleCase(orientation.first_name || '')} ${titleCase(orientation.last_name || '')}`.trim(),
        EMAIL: orientation.email || '',
      }))

      const worksheet = XLSX.utils.json_to_sheet(excelRows, { header: ['N', 'NAME', 'EMAIL'] })
      worksheet['!cols'] = [
        { wch: 6 },
        { wch: 32 },
        { wch: 40 },
      ]

      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, 'NHO')
      XLSX.writeFile(workbook, `NHO_${dateKey}.xlsx`)
    }

    return (
      <div className="dashboard-data-surface bg-white rounded-lg shadow-lg p-6 space-y-4">
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4 flex flex-wrap justify-between items-center gap-3">
          <p className="text-blue-800 font-bold">🎓 New Hire Orientations</p>
          <div className="flex flex-wrap gap-2 items-center">
            <span className="px-3 py-1.5 border border-blue-300 rounded text-sm bg-white text-blue-800">
              Current week
            </span>
            <NhoHistorySearch />
            {selectedNhoIds.size > 0 && (
              <button
                onClick={handleDeleteSelected}
                className="px-3 py-1.5 bg-red-600 text-white rounded hover:bg-red-700 text-sm font-semibold"
              >
                🗑 Delete Selected ({selectedNhoIds.size})
              </button>
            )}
            <button
              onClick={handleDeleteDuplicates}
              className="px-3 py-1.5 bg-orange-500 text-white rounded hover:bg-orange-600 text-sm font-semibold"
            >
              ⚠️ Delete Duplicates
            </button>
            <button
              onClick={async () => {
                try {
                  setLoading(true)
                  const data = await getNewHireOrientations(7, true)
                  setNewHireOrientations(data || [])
                } catch (error) {
                  alert('Error refreshing data')
                } finally {
                  setLoading(false)
                }
              }}
              className="px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-semibold"
            >
              🔄 Refresh
            </button>
            {sortedDateKeys.length > 0 && (
              <button
                onClick={() => handleExportNhoDate(sortedDateKeys[0])}
                className="px-3 py-1.5 bg-green-600 text-white rounded hover:bg-green-700 text-sm font-semibold"
                title="Export the most recent New Hire Orientation date shown"
              >
                📊 Export Latest Day
              </button>
            )}
          </div>
        </div>
        {newHireOrientations.length === 0 ? (
          <p className="text-center py-8 text-gray-500">No new hire orientations registered</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto">
              <thead>
                <tr className="bg-gray-200">
                  <th className="px-4 py-2">
                    <input type="checkbox" checked={allSelected} onChange={handleToggleAll} />
                  </th>
                  <th className="px-4 py-2 text-left">#</th>
                  <th className="px-4 py-2 text-left">Name</th>
                  <th className="px-4 py-2 text-left">Email</th>
                  <th className="px-4 py-2 text-left">Phone</th>
                  <th className="px-4 py-2 text-left">Time Slot</th>
                  <th className="px-4 py-2 text-left">Registered At</th>
                  <th className="px-4 py-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {sortedDateKeys.map((dateKey, dateIndex) => {
                  const orientationsForDate = groupedOrientations[dateKey]
                  return (
                    <React.Fragment key={dateKey}>
                      {dateIndex > 0 && (
                        <tr>
                          <td colSpan={8} className="px-4 py-3 bg-gray-100 border-t-2 border-gray-300">
                            <div className="text-center">
                              <span className="text-gray-700 font-bold text-lg">
                                ─── {formatMiamiDateDisplay(orientationsForDate[0].created_at)} ───
                              </span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleExportNhoDate(dateKey)
                                }}
                                className="ml-4 rounded bg-green-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-green-700"
                              >
                                📊 Export Excel
                              </button>
                            </div>
                          </td>
                        </tr>
                      )}
                      {orientationsForDate.map((orientation, orientationIndex) => (
                        <tr
                          key={orientation.id}
                          className={`border-b hover:bg-gray-50 cursor-pointer ${selectedNhoIds.has(orientation.id) ? 'bg-red-50' : ''}`}
                          onClick={() => handleOpenOrientationDetails(orientation)}
                        >
                          <td className="px-4 py-2 text-center" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="checkbox"
                              checked={selectedNhoIds.has(orientation.id)}
                              onChange={() => handleToggleOne(orientation.id)}
                            />
                          </td>
                          <td className="px-4 py-2 font-semibold text-gray-600">
                            {orientationIndex + 1}
                          </td>
                          <td className="px-4 py-2 font-semibold">
                            <div className="flex items-center gap-2">
                              <span>{orientation.first_name} {orientation.last_name}</span>
                              {orientation.is_in_pc_list ? (
                                <span className="px-2 py-1 bg-red-600 text-white text-xs font-bold rounded" title="⚠️ IN PC/RR EXCLUSION LIST">
                                  ⚠️ PC/RR
                                </span>
                              ) : null}
                            </div>
                          </td>
                          <td className="px-4 py-2">{orientation.email}</td>
                          <td className="px-4 py-2">{orientation.phone}</td>
                          <td className="px-4 py-2">{orientation.time_slot}</td>
                          <td className="px-4 py-2">
                            <span className="text-gray-700 text-sm">
                              {formatMiamiTime(orientation.created_at)}
                            </span>
                          </td>
                          <td className="px-4 py-2">
                            <span className={`px-2 py-1 rounded text-sm ${
                              orientation.status === 'completed'
                                ? 'bg-green-100 text-green-800'
                                : orientation.status === 'in-progress'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {orientation.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    )
  }

  const handleWorkflowCheckbox = async (
    field: string,
    value: boolean,
    legacyField?: 'ob365_sent' | 'i9_sent' | 'existing_i9' | 'drug_screen'
  ) => {
    if (!selectedSession) return

    const previousWorkflowValue = !!workflowStatus[field]
    setWorkflowStatus(prev => ({ ...prev, [field]: value }))

    if (legacyField) {
      setDocumentStatus(prev => ({ ...prev, [legacyField]: value }))
    }

    try {
      const updated = await updateInfoSessionWorkflowProgress(selectedSession.id, field, value)
      // Use the server response as the source of truth. This also applies precedence
      // rules (completed clears sent/pending) consistently on every device.
      if (updated?.progress) {
        setWorkflowStatus(updated.progress)
      }
    } catch (error: any) {
      console.error('Error syncing workflow progress:', error)

      // One safe retry covers short-lived network/backend wake-up failures without
      // changing or deleting any existing session data.
      try {
        const updated = await updateInfoSessionWorkflowProgress(selectedSession.id, field, value)
        if (updated?.progress) {
          setWorkflowStatus(updated.progress)
        }
        return
      } catch (retryError) {
        console.error('Error syncing workflow progress after retry:', retryError)
      }

      setWorkflowStatus(prev => ({ ...prev, [field]: previousWorkflowValue }))
      if (legacyField) {
        setDocumentStatus(prev => ({ ...prev, [legacyField]: previousWorkflowValue }))
      }
      alert('Could not update the TV progress. Please check your connection and try again.')
    }
  }

  const openSessionDetails = async (session: AssignedSession) => {
    setSelectedSession(session)
    setDocumentStatus({
      ob365_sent: session.ob365_sent,
      i9_sent: session.i9_sent,
      existing_i9: session.existing_i9,
      ineligible: session.ineligible,
      rejected: session.rejected,
      drug_screen: session.drug_screen,
      questions: session.questions,
    })

    try {
      const progressRows = await getInfoSessionWorkflowProgress()
      const progressRow = progressRows.find(row => row.info_session_id === session.id)
      if (progressRow) {
        setWorkflowStatus(progressRow.progress)
      } else {
        setWorkflowStatus({
          ob_sent: session.ob365_sent || false,
          ob_completed: false,
          i9_sent: session.i9_sent || false,
          i9_completed: false,
          existing_i9: session.existing_i9 || false,
          needs_schedule_fp: false,
          existing_fp: false,
          pending_drug_screening: false,
          drug_screening_complete: session.drug_screen || false,
          trainings_sent: false,
          nho_scheduled: false,
        })
      }
    } catch (error) {
      console.error('Error loading workflow progress:', error)
    }
    
    // Ensure template is selected - use first template if none selected
    let templateToUse = selectedTemplate
    if (!templateToUse && templates.length > 0) {
      templateToUse = templates[0]
      setSelectedTemplate(templates[0])
      console.log('✅ Auto-selected first template:', templates[0].name)
    }
    
    // Load row data if session has a generated_row
    if (session.generated_row && templateToUse) {
      setSessionGeneratedRow(session.generated_row)
      loadRowDataFromGeneratedRow(session.generated_row, session)
    } else if ((session.status === 'in-progress' || session.status === 'registered' || session.status === 'completed' || session.status === 'initiated' || session.status === 'interview_in_progress' || session.status === 'answers_submitted') && templateToUse) {
      // If no generated_row exists but session is in-progress, generate initial data
      const initialData: Record<string, any> = {}
      
      // Get recruiter initials
      let recruiterInitials = ''
      if (recruiter) {
        const nameParts = recruiter.name.split(' ')
        if (nameParts.length >= 2) {
          recruiterInitials = nameParts[0][0].toUpperCase() + nameParts[nameParts.length - 1][0].toUpperCase()
        } else if (nameParts.length === 1) {
          recruiterInitials = nameParts[0][0].toUpperCase()
        }
      }
      
      templateToUse.columns.forEach((col) => {
        const colNameLower = col.name.toLowerCase().trim()
        const colNameUpper = col.name.toUpperCase().trim()
        
        // Map Talent Email FIRST (before date/number checks) - exact match or contains both "talent" and "email"
        if (colNameLower === 'talent email' || (colNameLower.includes('talent') && colNameLower.includes('email'))) {
          initialData[col.name] = session.email
          console.log('✅ Mapped Talent Email:', col.name, '→', session.email)
        }
        // Leave FP expiration date blank
        else if (colNameLower.includes('fp') && colNameLower.includes('expiration')) {
          initialData[col.name] = ''  // Leave blank
        } 
        // Map Applicant Name
        else if (colNameLower === 'applicant name' || (colNameLower.includes('applicant') && colNameLower.includes('name'))) {
          initialData[col.name] = `${session.first_name} ${session.last_name}`
        } 
        // Map Talent Type from the session type
        else if (colNameLower === 'talent type') {
          initialData[col.name] = session.session_type === 'reactivation' ? 'Reactivation' : session.session_type === 'new-hire' ? 'New' : (col.default_value || '')
        }
        // Map Talent Phone
        else if (colNameLower === 'talent phone' || (colNameLower.includes('talent') && colNameLower.includes('phone'))) {
          initialData[col.name] = session.phone
        } 
        // Fallback for other phone/numero patterns
        else if (colNameLower.includes('numero') || (colNameLower.includes('phone') && colNameLower.includes('numero'))) {
          initialData[col.name] = session.phone
        } 
        // Fallback for other email patterns - but exclude "Onboarding Introduction Email" and ensure it's not a date/number field
        else if (colNameLower.includes('email') && !colNameLower.includes('talent') && !colNameLower.includes('onboarding introduction') && col.column_type !== 'date' && col.column_type !== 'number') {
          initialData[col.name] = session.email
        } 
        // Map recruiter initials to R and O columns
        else if (colNameUpper === 'R' || colNameUpper === 'O') {
          initialData[col.name] = recruiterInitials
        } 
        // Set date fields to today (only if not already set)
        else if (col.column_type === 'date') {
          initialData[col.name] = new Date().toISOString().split('T')[0]
        } 
        // Use default value for other fields
        else {
          initialData[col.name] = col.default_value || ''
        }
      })
      setSessionRowData(initialData)
      
      // If there's a generated_row, use it; otherwise generate one
      if (session.generated_row) {
        setSessionGeneratedRow(session.generated_row)
        loadRowDataFromGeneratedRow(session.generated_row, session)
      }
    } else {
      // Clear row data if not applicable
      setSessionGeneratedRow('')
      setSessionRowData({})
    }
    
    // Log what was loaded for debugging
    console.log('📊 Session details opened:', {
      sessionId: session.id,
      status: session.status,
      hasGeneratedRow: !!session.generated_row,
      templateToUse: templateToUse?.name || 'none',
      sessionRowDataKeys: Object.keys(sessionRowData).length
    })
  }
  
  // Effect to initialize row data when session or template changes
  useEffect(() => {
    if (!selectedSession || !templates.length) {
      console.log('⚠️ useEffect skip - selectedSession:', !!selectedSession, 'templates.length:', templates.length)
      return
    }
    
    // Ensure template is selected
    const templateToUse = selectedTemplate || templates[0]
    if (!templateToUse) {
      console.log('⚠️ useEffect skip - no template available')
      return
    }
    
    // Only initialize if sessionRowData is empty and session is in valid status
    const shouldHaveRowData = selectedSession.status === 'in-progress' ||
                               selectedSession.status === 'registered' ||
                               selectedSession.status === 'completed' ||
                               selectedSession.status === 'initiated' ||
                               selectedSession.status === 'interview_in_progress' ||
                               selectedSession.status === 'answers_submitted'
    
    const hasRowData = Object.keys(sessionRowData).length > 0
    console.log('🔍 useEffect check:', {
      sessionId: selectedSession.id,
      status: selectedSession.status,
      shouldHaveRowData,
      hasRowData,
      template: templateToUse.name
    })
    
    if (shouldHaveRowData && !hasRowData) {
      console.log('🔄 Initializing row data from useEffect - session:', selectedSession.id, 'template:', templateToUse.name)
      
      // Generate initial data
      const initialData: Record<string, any> = {}
      
      // Get recruiter initials
      let recruiterInitials = ''
      if (recruiter) {
        const nameParts = recruiter.name.split(' ')
        if (nameParts.length >= 2) {
          recruiterInitials = nameParts[0][0].toUpperCase() + nameParts[nameParts.length - 1][0].toUpperCase()
        } else if (nameParts.length === 1) {
          recruiterInitials = nameParts[0][0].toUpperCase()
        }
      }
      
      templateToUse.columns.forEach((col) => {
        const colNameLower = col.name.toLowerCase().trim()
        const colNameUpper = col.name.toUpperCase().trim()
        
        // Map Talent Email FIRST (before date/number checks) - exact match or contains both "talent" and "email"
        if (colNameLower === 'talent email' || (colNameLower.includes('talent') && colNameLower.includes('email'))) {
          initialData[col.name] = selectedSession.email
          console.log('✅ Mapped Talent Email:', col.name, '→', selectedSession.email)
        }
        // Leave FP expiration date blank
        else if (colNameLower.includes('fp') && colNameLower.includes('expiration')) {
          initialData[col.name] = ''
        } 
        // Map Applicant Name
        else if (colNameLower === 'applicant name' || (colNameLower.includes('applicant') && colNameLower.includes('name'))) {
          initialData[col.name] = `${selectedSession.first_name} ${selectedSession.last_name}`
        } 
        // Map Talent Type from the session type
        else if (colNameLower === 'talent type') {
          initialData[col.name] = selectedSession.session_type === 'reactivation' ? 'Reactivation' : selectedSession.session_type === 'new-hire' ? 'New' : (col.default_value || '')
        }
        // Map Talent Phone
        else if (colNameLower === 'talent phone' || (colNameLower.includes('talent') && colNameLower.includes('phone'))) {
          initialData[col.name] = selectedSession.phone
        } 
        // Fallback for other phone/numero patterns
        else if (colNameLower.includes('numero') || (colNameLower.includes('phone') && colNameLower.includes('numero'))) {
          initialData[col.name] = selectedSession.phone
        } 
        // Fallback for other email patterns - but exclude "Onboarding Introduction Email" and ensure it's not a date/number field
        else if (colNameLower.includes('email') && !colNameLower.includes('talent') && !colNameLower.includes('onboarding introduction') && col.column_type !== 'date' && col.column_type !== 'number') {
          initialData[col.name] = selectedSession.email
        } 
        // Map recruiter initials to R and O columns
        else if (colNameUpper === 'R' || colNameUpper === 'O') {
          initialData[col.name] = recruiterInitials
        } 
        // Set date fields to today (only if not already set)
        else if (col.column_type === 'date') {
          initialData[col.name] = new Date().toISOString().split('T')[0]
        } 
        // Use default value for other fields
        else {
          initialData[col.name] = col.default_value || ''
        }
      })
      
      setSessionRowData(initialData)
      
      // Also ensure template is selected
      if (!selectedTemplate) {
        setSelectedTemplate(templateToUse)
      }
      
      console.log('✅ Row data initialized:', Object.keys(initialData).length, 'columns', 'Keys:', Object.keys(initialData).slice(0, 5))
    } else {
      console.log('⏭️ useEffect skip - already has row data or status not valid')
    }
  }, [selectedSession?.id, templates.length, selectedTemplate?.id, recruiter?.id, sessionRowData])

  const loadRowDataFromGeneratedRow = (rowText: string, session: AssignedSession) => {
    if (!selectedTemplate) {
      // If no template selected, try to get the first one
      if (templates.length > 0) {
        setSelectedTemplate(templates[0])
        // Recursively call with the first template
        setTimeout(() => {
          if (templates[0]) {
            const sortedColumns = [...templates[0].columns].sort((a, b) => a.order - b.order)
            const values = rowText.split('\t')
            const newRowData: Record<string, any> = {}
            sortedColumns.forEach((column, index) => {
              if (index < values.length) {
                newRowData[column.name] = values[index]
              } else {
                newRowData[column.name] = column.default_value || ''
              }
            })
            // Ensure Applicant Name, Talent Phone, and Talent Email are set
            ensureSessionDataInRow(newRowData, session, templates[0])
            setSessionRowData(newRowData)
          }
        }, 100)
      }
      return
    }
    
    // Split the row by tabs
    const values = rowText.split('\t')
    
    // Map values to column names
    const sortedColumns = [...selectedTemplate.columns].sort((a, b) => a.order - b.order)
    const newRowData: Record<string, any> = {}
    
    sortedColumns.forEach((column, index) => {
      if (index < values.length) {
        newRowData[column.name] = values[index]
      } else {
        newRowData[column.name] = column.default_value || ''
      }
    })
    
    // Ensure Applicant Name, Talent Phone, and Talent Email are set
    ensureSessionDataInRow(newRowData, session, selectedTemplate)
    
    setSessionRowData(newRowData)
  }

  const ensureSessionDataInRow = (rowData: Record<string, any>, session: AssignedSession, template: RowTemplate) => {
    // Get recruiter initials
    let recruiterInitials = ''
    if (recruiter) {
      const nameParts = recruiter.name.split(' ')
      if (nameParts.length >= 2) {
        recruiterInitials = nameParts[0][0].toUpperCase() + nameParts[nameParts.length - 1][0].toUpperCase()
      } else if (nameParts.length === 1) {
        recruiterInitials = nameParts[0][0].toUpperCase()
      }
    }

    template.columns.forEach((col) => {
      const colNameLower = col.name.toLowerCase().trim()
      const colNameUpper = col.name.toUpperCase().trim()

      // Ensure Applicant Name is set
      if (colNameLower === 'applicant name' || (colNameLower.includes('applicant') && colNameLower.includes('name'))) {
        rowData[col.name] = `${session.first_name} ${session.last_name}`
      }
      // Ensure Talent Type matches the session type
      else if (colNameLower === 'talent type' && (session.session_type === 'reactivation' || session.session_type === 'new-hire')) {
        rowData[col.name] = session.session_type === 'reactivation' ? 'Reactivation' : 'New'
      }
      // Ensure Talent Phone is set
      else if (colNameLower === 'talent phone' || (colNameLower.includes('talent') && colNameLower.includes('phone'))) {
        rowData[col.name] = session.phone
      }
      // Ensure Talent Email is set
      else if (colNameLower === 'talent email' || (colNameLower.includes('talent') && colNameLower.includes('email'))) {
        rowData[col.name] = session.email
      }
      // Ensure recruiter initials are in columns R and O
      else if ((colNameUpper === 'R' || colNameUpper === 'O') && !rowData[col.name]) {
        rowData[col.name] = recruiterInitials
      }
      // Fallback for other phone/numero patterns
      else if ((colNameLower.includes('numero') || (colNameLower.includes('phone') && colNameLower.includes('numero'))) && !rowData[col.name]) {
        rowData[col.name] = session.phone
      }
      // Fallback for other email patterns - but exclude "Onboarding Introduction Email"
      else if (colNameLower.includes('email') && !colNameLower.includes('talent') && !colNameLower.includes('onboarding introduction') && !rowData[col.name]) {
        rowData[col.name] = session.email
      }
    })
  }

  const handleUpdateSessionRow = async () => {
    // Use selectedTemplate or first available template
    const templateToUse = selectedTemplate || (templates.length > 0 ? templates[0] : null)
    if (!templateToUse || !selectedSession || !recruiterId) {
      if (!templateToUse) {
        alert('No row template available. Please contact admin to create a template.')
      }
      return
    }
    
    try {
      // Get recruiter initials
      let recruiterInitials = ''
      if (recruiter) {
        const nameParts = recruiter.name.split(' ')
        if (nameParts.length >= 2) {
          recruiterInitials = nameParts[0][0].toUpperCase() + nameParts[nameParts.length - 1][0].toUpperCase()
        } else if (nameParts.length === 1) {
          recruiterInitials = nameParts[0][0].toUpperCase()
        }
      }
      
      const currentDate = new Date().toISOString().split('T')[0]
      const dataToSend: Record<string, any> = { ...sessionRowData }
      
      templateToUse.columns.forEach((col) => {
        const colNameUpper = col.name.toUpperCase().trim()
        const colNameLower = col.name.toLowerCase().trim()

        // Keep FP expiration date if it already exists in sessionRowData, otherwise leave blank
        if (colNameLower.includes('fp') && colNameLower.includes('expiration')) {
          dataToSend[col.name] = sessionRowData[col.name] || ''  // Preserve if exists, otherwise blank
        }
        // Ensure Applicant Name is always set
        else if (colNameLower === 'applicant name' || (colNameLower.includes('applicant') && colNameLower.includes('name'))) {
          dataToSend[col.name] = `${selectedSession.first_name} ${selectedSession.last_name}`
        }
        // Ensure Talent Type always matches the session type
        else if (colNameLower === 'talent type' && (selectedSession.session_type === 'reactivation' || selectedSession.session_type === 'new-hire')) {
          dataToSend[col.name] = selectedSession.session_type === 'reactivation' ? 'Reactivation' : 'New'
        }
        // Ensure Talent Phone is always set
        else if (colNameLower === 'talent phone' || (colNameLower.includes('talent') && colNameLower.includes('phone'))) {
          dataToSend[col.name] = selectedSession.phone
        }
        // Ensure Talent Email is always set
        else if (colNameLower === 'talent email' || (colNameLower.includes('talent') && colNameLower.includes('email'))) {
          dataToSend[col.name] = selectedSession.email
        }
        // Ensure recruiter initials are in columns R and O
        else if ((colNameUpper === 'R' || colNameUpper === 'O') && !dataToSend[col.name]) {
          dataToSend[col.name] = recruiterInitials
        }
        // Fallback for other phone/numero patterns
        else if ((colNameLower.includes('numero') || (colNameLower.includes('phone') && colNameLower.includes('numero'))) && !dataToSend[col.name]) {
          dataToSend[col.name] = selectedSession.phone
        }
        // Fallback for other email patterns - but exclude "Onboarding Introduction Email"
        else if (colNameLower.includes('email') && !colNameLower.includes('talent') && !colNameLower.includes('onboarding introduction') && !dataToSend[col.name]) {
          dataToSend[col.name] = selectedSession.email
        }
        else if (col.column_type === 'date' && !dataToSend[col.name]) {
          dataToSend[col.name] = currentDate
        }
      })
      
      const result = await generateRow(templateToUse.id, dataToSend)
      setSessionGeneratedRow(result.row_text)
      setSessionRowCopied(false)
      
      // Save the updated row to the session in the database
      await updateSessionDocuments(parseInt(recruiterId), selectedSession.id, {
        ...documentStatus,
        generated_row: result.row_text,
      })
      
      // Reload data to get updated session
      await loadData()
      alert('Row updated successfully!')
    } catch (error: any) {
      alert(error.response?.data?.detail || 'Error generating row')
    }
  }

  const handleCopySessionRow = async () => {
    if (!sessionGeneratedRow) return

    try {
      await navigator.clipboard.writeText(sessionGeneratedRow)
      setSessionRowCopied(true)
      setTimeout(() => setSessionRowCopied(false), 2000)
    } catch (error) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea')
      textArea.value = sessionGeneratedRow
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      setSessionRowCopied(true)
      setTimeout(() => setSessionRowCopied(false), 2000)
    }
  }

  const formatDuration = (minutes: number | null | undefined) => {
    if (!minutes) return 'N/A'
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    if (hours > 0) {
      return `${hours}h ${mins}m`
    }
    return `${mins}m`
  }


  if (loading) {
    return (
      <div className="dashboard-glass dashboard-glass-wide min-h-screen bg-gray-100 py-8">
        <div className="container mx-auto px-4">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <p>Loading...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!recruiter) {
    return (
      <div className="dashboard-glass dashboard-glass-wide min-h-screen bg-gray-100 py-8">
        <div className="container mx-auto px-4">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <p>Recruiter not found</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="dashboard-glass dashboard-glass-wide min-h-screen bg-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header with Status Toggle */}
        <div className="dashboard-header bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div>
                <h1 className="text-3xl font-bold">{recruiter.name}</h1>
                <p className="text-gray-600">{recruiter.email}</p>
              </div>
              {refreshing && (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  <span>Refreshing...</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-4">
              <div className={`px-4 py-2 rounded-lg font-bold ${
                recruiter.status === 'available'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}>
                Status: {recruiter.status === 'available' ? 'Available' : 'Busy'}
              </div>
              <button
                onClick={handleStatusToggle}
                className={`px-6 py-2 rounded-lg font-bold transition-colors ${
                  recruiter.status === 'available'
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
              >
                {recruiter.status === 'available' ? 'Mark as Busy' : 'Mark as Available'}
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="dashboard-panel bg-white rounded-lg shadow-lg mb-6">
          <div className="dashboard-tabs flex flex-wrap border-b" role="group" aria-label="Dashboard sections">
            <button
              aria-pressed={activeTab === 'sessions'}
              onClick={() => setActiveTab('sessions')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'sessions'
                  ? 'bg-blue-600 text-white border-b-2 border-blue-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              📋 My Sessions
            </button>
            <button
              aria-pressed={activeTab === 'all-info-sessions'}
              onClick={() => setActiveTab('all-info-sessions')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'all-info-sessions'
                  ? 'bg-blue-600 text-white border-b-2 border-blue-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              📝 All Info Sessions
            </button>
            <button
              aria-pressed={activeTab === 'new-hire-orientation'}
              onClick={() => setActiveTab('new-hire-orientation')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'new-hire-orientation'
                  ? 'bg-blue-600 text-white border-b-2 border-blue-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              🎓 New Hire Orientation
            </button>
            <button aria-pressed={activeTab === 'smart-capture'} onClick={() => setActiveTab('smart-capture')} className={`px-6 py-3 font-semibold transition-colors ${activeTab === 'smart-capture' ? 'bg-emerald-700 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>✦ Smart Capture</button>
            <button aria-pressed={activeTab === 'dashtracker'} onClick={() => {setTrackerOpened(true);setActiveTab('dashtracker')}} className={`px-6 py-3 font-semibold transition-colors ${activeTab === 'dashtracker' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>📊 Onboarding Tracker</button>
            <button
              aria-pressed={activeTab === 'fingerprints'}
              onClick={() => setActiveTab('fingerprints')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'fingerprints'
                  ? 'bg-blue-600 text-white border-b-2 border-blue-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              👆 Fingerprints
            </button>
            <button
              aria-pressed={activeTab === 'badges'}
              onClick={() => setActiveTab('badges')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'badges'
                  ? 'bg-blue-600 text-white border-b-2 border-blue-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              🪪 Badges
            </button>
            <button
              aria-pressed={activeTab === 'my-visits'}
              onClick={() => setActiveTab('my-visits')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'my-visits'
                  ? 'bg-blue-600 text-white border-b-2 border-blue-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              👥 My Visits
            </button>
            <button
              aria-pressed={activeTab === 'statistics'}
              onClick={() => setActiveTab('statistics')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'statistics'
                  ? 'bg-blue-600 text-white border-b-2 border-blue-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              📊 Statistics
            </button>
            <button
              aria-pressed={activeTab === 'chr'}
              onClick={() => setActiveTab('chr')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'chr'
                  ? 'bg-blue-600 text-white border-b-2 border-blue-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              📝 CHR
            </button>
            <button
              aria-pressed={activeTab === 'event'}
              onClick={() => setActiveTab('event')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'event'
                  ? 'bg-purple-600 text-white border-b-2 border-purple-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              🎟️ Event
            </button>
            <button
              aria-pressed={activeTab === 'ksn-tool'}
              onClick={() => setActiveTab('ksn-tool')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'ksn-tool'
                  ? 'bg-orange-500 text-white border-b-2 border-orange-500'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              🔧 KSN Tool
            </button>
            <button aria-pressed={activeTab === 'text-talents'} onClick={() => setActiveTab('text-talents')} className={`px-6 py-3 font-semibold transition-colors ${activeTab === 'text-talents' ? 'bg-emerald-700 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>💬 Text Talents</button>
            <button aria-pressed={activeTab === 'talent-contact'} onClick={() => setActiveTab('talent-contact')} className={`px-6 py-3 font-semibold transition-colors ${activeTab === 'talent-contact' ? 'bg-emerald-700 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>Talent Contact</button>
            <button aria-pressed={activeTab === 'alfred'} onClick={() => setActiveTab('alfred')} className={`px-6 py-3 font-semibold transition-colors ${activeTab === 'alfred' ? 'bg-emerald-700 text-white' : 'text-gray-600 hover:bg-gray-100'}`}>▦ Alfred</button>
            <button
              aria-pressed={activeTab === 'pc-check'}
              onClick={() => setActiveTab('pc-check')}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === 'pc-check'
                  ? 'bg-red-600 text-white border-b-2 border-red-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              PC List
            </button>
          </div>
        </div>

        {/* Content */}
        <TextTalentsPanel active={activeTab === 'text-talents'} />
        <TalentContactPanel active={activeTab === 'talent-contact'} />
        <AlfredPanel active={activeTab === 'alfred'} />
        {trackerOpened && <div hidden={activeTab !== 'dashtracker'}>
          <TrackerFrame key={recruiterId} src={`/dashtracker/index.html#${encodeURIComponent(JSON.stringify({id:recruiterId,name:recruiter.name,email:recruiter.email}))}`} />
        </div>}
        {activeTab === 'alfred' || activeTab === 'text-talents' || activeTab === 'talent-contact' || activeTab === 'dashtracker' ? null : activeTab === 'smart-capture' ? (
          <iframe title="Kelly Smart Capture" src="/smart-capture.html" allow="clipboard-read" style={{width:'100%',height:'min(1100px, 90vh)',minHeight:700,border:0,borderRadius:18}} />

        ) : activeTab === 'ksn-tool' ? (
          <KsnTool />

        ) : activeTab === 'pc-check' ? (
          <div className="bg-white rounded-lg shadow-lg p-6"><PCListCheck /></div>
        ) : activeTab === 'statistics' ? (
          <StatisticsDashboard />
        ) : activeTab === 'chr' ? (
          <CHRPage />
        ) : activeTab === 'event' ? (
          <EventManagement />
        ) : activeTab === 'all-info-sessions' ? (
          renderAllInfoSessions()
        ) : activeTab === 'new-hire-orientation' ? (
          renderNewHireOrientations()
        ) : activeTab === 'fingerprints' ? (
          renderFingerprints()
        ) : activeTab === 'badges' ? (
          renderBadges()
        ) : activeTab === 'my-visits' ? (
          renderMyVisits()
        ) : (
        <>
        {false ? null : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Sessions List */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold">📋 My Sessions</h2>
                  <div className="flex gap-2 items-center">
                    <select
                      value={exportPeriod}
                      onChange={(e) => setExportPeriod(e.target.value as 'day' | 'week' | 'month' | 'year' | 'all')}
                      className="px-3 py-2 border border-gray-300 rounded text-sm bg-white"
                    >
                      <option value="day">Today</option>
                      <option value="week">Last 7 days</option>
                      <option value="month">Last 30 days</option>
                      <option value="year">Export by Year</option>
                      <option value="all">All time</option>
                    </select>
                    {exportPeriod === 'year' && (
                      <select
                        value={exportYear}
                        onChange={(e) => setExportYear(parseInt(e.target.value))}
                        aria-label="Select export year"
                        className="px-3 py-2 border border-gray-300 rounded text-sm bg-white"
                      >
                        {Array.from({ length: new Date().getFullYear() - 2019 }, (_, index) => new Date().getFullYear() - index).map(year => (
                          <option key={year} value={year}>{year}</option>
                        ))}
                      </select>
                    )}
                    <button
                      onClick={async () => {
                        try {
                          setExportLoading(true)
                          await exportInfoSessionExcel(exportPeriod, exportPeriod === 'year' ? exportYear : undefined)
                        } catch (error) {
                          console.error('Error exporting:', error)
                          alert('Error exporting to Excel')
                        } finally {
                          setExportLoading(false)
                        }
                      }}
                      disabled={exportLoading}
                      className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {exportLoading ? '⏳ Exporting...' : '📥 Export to Excel'}
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          setRefreshing(true)
                          await loadData()
                          alert('Data refreshed!')
                        } catch (error) {
                          console.error('Error refreshing:', error)
                          alert('Error refreshing data')
                        } finally {
                          setRefreshing(false)
                        }
                      }}
                      disabled={refreshing}
                      className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {refreshing ? '🔄 Refreshing...' : '🔄 Refresh'}
                    </button>
                  </div>
                </div>
              <div className="space-y-4">
                {loading ? (
                  <p className="text-gray-500 text-center py-8">Loading sessions...</p>
                ) : sessions.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-4 text-left max-w-2xl mx-auto">
                      <p className="text-yellow-800 font-bold mb-2">⚠️ No sessions found</p>
                      <p className="text-yellow-700 text-sm mb-2">
                        If you just created a session, make sure:
                      </p>
                      <ul className="text-yellow-700 text-sm list-disc list-inside space-y-1">
                        <li>The session was assigned to you (recruiter assignment is automatic)</li>
                        <li>You are logged in with the correct recruiter account</li>
                        <li>The session was created successfully (check for confirmation message)</li>
                      </ul>
                    </div>
                    <p className="text-gray-500 mb-4">No info sessions assigned to you</p>
                    <button
                      onClick={async () => {
                        try {
                          setLoading(true)
                          await loadData()
                          alert('Data refreshed! Check the list again.')
                        } catch (error) {
                          console.error('Error refreshing:', error)
                          alert('Error refreshing data. Please check the console for details.')
                        } finally {
                          setLoading(false)
                        }
                      }}
                      className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 text-sm"
                    >
                      🔄 Refresh to check for new sessions
                    </button>
                  </div>
                ) : (() => {
                  console.log('🔍 Starting to group sessions. Total sessions:', sessions.length)
                  console.log('🔍 Sample session:', sessions[0] ? {
                    id: sessions[0].id,
                    time_slot: sessions[0].time_slot,
                    created_at: sessions[0].created_at,
                    dateKey: getMiamiDateKey(sessions[0].created_at)
                  } : 'No sessions')
                  
                  // Group sessions by date and time slot
                  const groupedSessions: { [key: string]: AssignedSession[] } = {}
                  sessions.forEach((session, index) => {
                    const dateKey = getMiamiDateKey(session.created_at)
                    // Ensure time_slot exists and normalize it
                    let timeSlot = session.time_slot || 'Unknown'
                    // Normalize time slot format (handle variations like "8:30 AM", "8:30AM", etc.)
                    timeSlot = timeSlot.trim()
                    if (timeSlot === '8:30AM' || timeSlot === '8:30 AM') {
                      timeSlot = '8:30 AM'
                    } else if (timeSlot === '1:30PM' || timeSlot === '1:30 PM') {
                      timeSlot = '1:30 PM'
                    }
                    const groupKey = `${dateKey}_${timeSlot}`
                    if (!groupedSessions[groupKey]) {
                      groupedSessions[groupKey] = []
                    }
                    groupedSessions[groupKey].push(session)
                    
                    // Log first few sessions for debugging
                    if (index < 3) {
                      console.log(`🔍 Session ${index + 1}:`, {
                        id: session.id,
                        time_slot: session.time_slot,
                        normalized_time_slot: timeSlot,
                        dateKey,
                        groupKey
                      })
                    }
                  })
                  
                  console.log('🔍 Grouped sessions result:', Object.keys(groupedSessions).length, 'groups')
                  console.log('🔍 Group keys:', Object.keys(groupedSessions))
                  Object.keys(groupedSessions).forEach(key => {
                    const [date, time] = key.split('_')
                    console.log(`  - ${key} (Date: ${date}, Time: ${time}): ${groupedSessions[key].length} sessions`)
                  })
                  
                  // Sort group keys (most recent first, then by time slot)
                  const sortedGroupKeys = Object.keys(groupedSessions).sort((a, b) => {
                    const parts_a = a.split('_')
                    const parts_b = b.split('_')
                    const dateA = parts_a[0]
                    const dateB = parts_b[0]
                    // Get everything after the first underscore as the time slot
                    const timeA = parts_a.slice(1).join('_')
                    const timeB = parts_b.slice(1).join('_')

                    console.log(`🔍 Key A: "${a}" -> date: "${dateA}", time: "${timeA}"`)
                    console.log(`🔍 Key B: "${b}" -> date: "${dateB}", time: "${timeB}"`)

                    if (dateA !== dateB) {
                      return dateB.localeCompare(dateA) // Most recent first
                    }
                    // Same date, sort by time slot chronologically (earliest first)
                    const parseTime = (timeStr: string) => {
                      if (!timeStr) return 0
                      const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i)
                      if (!match) {
                        console.log('⚠️ Failed to parse time:', timeStr)
                        return 0
                      }
                      let hours = parseInt(match[1])
                      const minutes = parseInt(match[2])
                      const period = match[3].toUpperCase()
                      if (period === 'PM' && hours !== 12) hours += 12
                      if (period === 'AM' && hours === 12) hours = 0
                      const totalMinutes = hours * 60 + minutes
                      console.log(`🕐 Parsed time "${timeStr}": ${hours}:${minutes} ${period} = ${totalMinutes} minutes`)
                      return totalMinutes
                    }
                    const timeAMinutes = parseTime(timeA)
                    const timeBMinutes = parseTime(timeB)
                    const comparison = timeBMinutes - timeAMinutes // Inverted: latest time first (1:30 PM, 10:00 AM, 8:30 AM)
                    console.log(`📊 Final comparison: "${timeA}" (${timeAMinutes} min) vs "${timeB}" (${timeBMinutes} min) = ${comparison}`)
                    return comparison
                  })
                  
                  console.log('🔍 Sorted group keys:', sortedGroupKeys)
                  console.log('🔍 About to render', sortedGroupKeys.length, 'groups')
                  
                  return (
                    <>
                      {sortedGroupKeys.map((groupKey, groupIndex) => {
                        const sessionsForGroup = groupedSessions[groupKey]
                        const [dateKey, timeSlot] = groupKey.split('_')
                        const firstSession = sessionsForGroup[0]
                        const isMorning = timeSlot === '8:30 AM'

                        // Check if this is a new date (different from previous group)
                        const isNewDate = groupIndex === 0 ||
                          dateKey !== sortedGroupKeys[groupIndex - 1].split('_')[0]

                        console.log(`🔍 Rendering group ${groupIndex + 1}: ${groupKey} with ${sessionsForGroup.length} sessions`)

                        return (
                          <React.Fragment key={groupKey}>
                            {/* Date Separator - Show when starting a new date */}
                            {isNewDate && (
                              <div
                                className="mb-6 mt-8"
                                style={{
                                  borderTop: groupIndex > 0 ? '4px solid #e5e7eb' : 'none',
                                  paddingTop: groupIndex > 0 ? '2rem' : '0',
                                  marginTop: groupIndex > 0 ? '2rem' : '0'
                                }}
                              >
                                <div
                                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-4 rounded-lg shadow-lg"
                                  style={{
                                    fontSize: '1.5rem',
                                    fontWeight: 'bold',
                                    textAlign: 'center'
                                  }}
                                >
                                  📅 {formatMiamiDateDisplay(firstSession.created_at)}
                                </div>
                              </div>
                            )}

                            <div
                            className="mb-8"
                            style={{
                              marginBottom: '3rem',
                              border: `4px solid ${isMorning ? '#3b82f6' : '#22c55e'}`,
                              borderRadius: '12px',
                              padding: '1.5rem',
                              backgroundColor: isMorning ? '#eff6ff' : '#f0fdf4',
                              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                            }}
                          >
                            {/* Group Header - Time Slot and Session Type - ALWAYS SHOW */}
                            <div
                              className={`mb-4 py-4 px-6 rounded-lg shadow-lg`}
                              style={{
                                backgroundColor: isMorning ? '#2563eb' : '#16a34a',
                                padding: '1.5rem',
                                minHeight: '80px',
                                display: 'flex',
                                alignItems: 'center'
                              }}
                            >
                              <div className="flex items-center justify-between w-full">
                                <div className="flex items-center gap-4 flex-wrap">
                                  <span
                                    className="px-4 py-2 rounded-lg font-bold text-xl shadow-md"
                                    style={{
                                      backgroundColor: 'white',
                                      color: isMorning ? '#2563eb' : '#16a34a',
                                      fontSize: '1.5rem',
                                      fontWeight: 'bold',
                                      border: `3px solid ${isMorning ? '#3b82f6' : '#22c55e'}`
                                    }}
                                  >
                                    ⏰ {timeSlot || 'Unknown'}
                                  </span>
                                  <span
                                    className="font-semibold text-lg px-3 py-1 rounded-lg"
                                    style={{
                                      color: isMorning ? '#2563eb' : '#16a34a',
                                      backgroundColor: 'white',
                                      fontSize: '1.125rem',
                                      fontWeight: '600',
                                      border: `2px solid ${isMorning ? '#3b82f6' : '#22c55e'}`
                                    }}
                                  >
                                    {firstSession.session_type === 'paraprofessional' ? '🎓 Paraprofessional' : firstSession.session_type === 'new-hire' ? '📋 New Hire' : '🔄 Reactivation'}
                                  </span>
                                </div>
                                <span
                                  className="px-4 py-2 rounded-lg font-bold text-lg shadow-md"
                                  style={{
                                    backgroundColor: 'white',
                                    color: isMorning ? '#2563eb' : '#16a34a',
                                    fontSize: '1.25rem',
                                    fontWeight: 'bold',
                                    border: `3px solid ${isMorning ? '#3b82f6' : '#22c55e'}`
                                  }}
                                >
                                  {sessionsForGroup.length} {sessionsForGroup.length === 1 ? 'Applicant' : 'Applicants'}
                                </span>
                              </div>
                            </div>
                            
                            {/* Sessions for this group */}
                            {sessionsForGroup.map((session, sessionIndex) => {
                              // If completed, always use green
                              const isCompleted = session.status === 'completed'
                              
                              // Different color for each session to easily distinguish them
                              // Use a palette of distinct colors that rotate
                              const colorPalette = [
                                { bg: 'bg-blue-50', border: 'border-blue-300', hover: 'hover:bg-blue-100', strong: 'bg-blue-100', strongBorder: 'border-blue-500' },
                                { bg: 'bg-green-50', border: 'border-green-300', hover: 'hover:bg-green-100', strong: 'bg-green-100', strongBorder: 'border-green-500' },
                                { bg: 'bg-purple-50', border: 'border-purple-300', hover: 'hover:bg-purple-100', strong: 'bg-purple-100', strongBorder: 'border-purple-500' },
                                { bg: 'bg-yellow-50', border: 'border-yellow-300', hover: 'hover:bg-yellow-100', strong: 'bg-yellow-100', strongBorder: 'border-yellow-500' },
                                { bg: 'bg-pink-50', border: 'border-pink-300', hover: 'hover:bg-pink-100', strong: 'bg-pink-100', strongBorder: 'border-pink-500' },
                                { bg: 'bg-indigo-50', border: 'border-indigo-300', hover: 'hover:bg-indigo-100', strong: 'bg-indigo-100', strongBorder: 'border-indigo-500' },
                                { bg: 'bg-orange-50', border: 'border-orange-300', hover: 'hover:bg-orange-100', strong: 'bg-orange-100', strongBorder: 'border-orange-500' },
                                { bg: 'bg-teal-50', border: 'border-teal-300', hover: 'hover:bg-teal-100', strong: 'bg-teal-100', strongBorder: 'border-teal-500' },
                              ]
                              
                              // Use session index to cycle through colors
                              const colorIndex = sessionIndex % colorPalette.length
                              const sessionColor = colorPalette[colorIndex]
                              
                              // If completed, use green colors
                              const finalBgColor = isCompleted ? 'bg-green-100' : (session.assigned_recruiter_id === parseInt(recruiterId || '0') ? sessionColor.strong : sessionColor.bg)
                              const finalBorderColor = isCompleted ? 'border-green-500' : (session.assigned_recruiter_id === parseInt(recruiterId || '0') ? sessionColor.strongBorder : sessionColor.border)
                              const finalHover = isCompleted ? 'hover:bg-green-200' : sessionColor.hover
                              
                              return (
                              <div
                                key={session.id}
                                className={`border rounded-lg p-4 ${finalBgColor} ${finalHover} cursor-pointer transition-colors mb-4 ${finalBorderColor}`}
                                onClick={() => openSessionDetails(session)}
                              >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-gray-600 text-lg">
                              #{sessionIndex + 1}
                            </span>
                            <h3 className="font-bold text-lg flex items-center gap-2">
                              <span>{session.first_name} {session.last_name}</span>
                              {(session as any).is_duplicate && (
                                <span className="px-2 py-1 bg-orange-500 text-white text-xs font-bold rounded" title={`⚠️ DUPLICATE - Registered ${(session as any).duplicate_count} times`}>
                                  ⚠️ DUPLICATE ({(session as any).duplicate_count}x)
                                </span>
                              )}
                              {(() => {
                                console.log(`🔍 Rendering ${session.first_name} ${session.last_name}: is_in_exclusion_list=${session.is_in_exclusion_list}, type=${typeof session.is_in_exclusion_list}`)
                                return session.is_in_exclusion_list && (
                                  <span className="px-2 py-1 bg-red-600 text-white text-xs font-bold rounded" title="⚠️ IN PC/RR EXCLUSION LIST">
                                    ⚠️ PC/RR
                                  </span>
                                )
                              })()}
                            </h3>
                            <button
                              onClick={async (e) => {
                                e.stopPropagation()
                                try {
                                  const pdfBlob = await downloadAnswersPDF(session.id)
                                  const url = window.URL.createObjectURL(pdfBlob)
                                  const link = document.createElement('a')
                                  link.href = url
                                  const filename = `${session.first_name}_${session.last_name}_answers.pdf`
                                  link.download = filename.replace(/\s+/g, '_')
                                  document.body.appendChild(link)
                                  link.click()
                                  document.body.removeChild(link)
                                  window.URL.revokeObjectURL(url)
                                } catch (error) {
                                  console.error('Error downloading PDF:', error)
                                  alert('Error downloading PDF. The applicant may not have answered the questions yet.')
                                }
                              }}
                              className="text-blue-600 hover:text-blue-800 transition-colors"
                              title="Download Answers PDF"
                            >
                              📓
                            </button>
                            {session.assigned_recruiter_id === parseInt(recruiterId || '0') && (
                              <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded font-semibold">
                                Assigned to You
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600">{session.email}</p>
                          <p className="text-sm text-gray-500">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              session.time_slot === '8:30 AM' ? 'bg-blue-200 text-blue-900' : 'bg-green-200 text-green-900'
                            }`}>
                              {session.time_slot}
                            </span>
                            {' '}- {session.session_type}
                            {' '}- <span className="text-xs text-gray-400">Session #{sessionIndex + 1}</span>
                          </p>
                          {session.assigned_recruiter_name ? (
                            <p className="text-sm text-gray-600 mt-1">
                              <span className="font-semibold">Assigned to:</span>{' '}
                              <a
                                href={`/recruiter/${session.assigned_recruiter_id}/dashboard`}
                                className="text-blue-600 hover:text-blue-800 underline"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {session.assigned_recruiter_name}
                              </a>
                            </p>
                          ) : (
                            <p className="text-sm text-yellow-600 font-semibold mt-1">
                              ⚠️ Not assigned - will be assigned automatically
                            </p>
                          )}
                          {session.duration_minutes && (
                            <p className="text-sm text-blue-600 mt-1">
                              Duration: {formatDuration(session.duration_minutes)}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <span
                            className={`px-3 py-1 rounded text-sm font-bold ${
                              session.status === 'completed'
                                ? 'bg-green-500 text-white'
                                : session.status === 'in-progress'
                                ? 'bg-yellow-100 text-yellow-800'
                                : session.status === 'initiated'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {session.status === 'completed' ? '✓ Completed' : session.status}
                          </span>
                          {!session.started_at && session.status !== 'completed' && (
                            (session.assigned_recruiter_id === parseInt(recruiterId || '0') || !session.assigned_recruiter_id) ? (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleStartSession(session.id)
                                }}
                                className="mt-2 px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                              >
                                Start
                              </button>
                            ) : (
                              <p className="mt-2 text-xs text-gray-500">
                                Assigned to another recruiter
                              </p>
                            )
                          )}
                          {session.status === 'completed' && (
                            <p className="mt-2 text-xs text-blue-600">
                              Can view and edit
                            </p>
                          )}
                          <button
                            onClick={async (e) => {
                              e.stopPropagation()
                              const confirmed = window.confirm(
                                `Are you sure you want to delete the registration for ${session.first_name} ${session.last_name}?\n\nThis action cannot be undone.`
                              )
                              if (confirmed) {
                                try {
                                  await deleteInfoSession(session.id)
                                  alert('Registration deleted successfully')
                                  await loadData()
                                } catch (error: any) {
                                  console.error('Error deleting session:', error)
                                  alert(`Error deleting registration: ${error.response?.data?.detail || error.message || 'Unknown error'}`)
                                }
                              }
                            }}
                            className="mt-2 px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 font-semibold"
                            title="Delete registration"
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>
                    </div>
                              )
                            })}
                          </div>
                          </React.Fragment>
                        )
                      })}
                    </>
                  )
                })()}
              </div>
            </div>
          </div>

          {/* Session Details Panel */}
          <div className="lg:col-span-1">
            {selectedSession ? (
              <div className="bg-white rounded-lg shadow-lg p-6 sticky top-4">
                <h2 className="text-2xl font-bold mb-4">Session Details</h2>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold">
                        {selectedSession.first_name} {selectedSession.last_name}
                      </p>
                      <button
                        onClick={async () => {
                          try {
                            const pdfBlob = await downloadAnswersPDF(selectedSession.id)
                            const url = window.URL.createObjectURL(pdfBlob)
                            const link = document.createElement('a')
                            link.href = url
                            const filename = `${selectedSession.first_name}_${selectedSession.last_name}_answers.pdf`
                            link.download = filename.replace(/\s+/g, '_')
                            document.body.appendChild(link)
                            link.click()
                            document.body.removeChild(link)
                            window.URL.revokeObjectURL(url)
                          } catch (error) {
                            console.error('Error downloading PDF:', error)
                            alert('Error downloading PDF. The applicant may not have answered the questions yet.')
                          }
                        }}
                        className="text-blue-600 hover:text-blue-800 transition-colors text-xl"
                        title="Download Answers PDF"
                      >
                        📓
                      </button>
                    </div>
                    <p className="text-sm text-gray-600">{selectedSession.email}</p>
                    <p className="text-sm text-gray-600">{selectedSession.phone}</p>
                    {selectedSession.assigned_recruiter_name && (
                      <p className="text-sm text-gray-600 mt-2">
                        <span className="font-semibold">Assigned to:</span> {selectedSession.assigned_recruiter_name}
                      </p>
                    )}
                    {!selectedSession.assigned_recruiter_name && (
                      <p className="text-sm text-gray-400 mt-2">
                        Not assigned yet
                      </p>
                    )}
                  </div>

                  {selectedSession.started_at && (
                    <div className="text-sm">
                      <p>
                        Started: {formatMiamiTime(selectedSession.started_at)}
                      </p>
                      {selectedSession.completed_at && (
                        <p>
                          Completed: {formatMiamiTime(selectedSession.completed_at)}
                        </p>
                      )}
                      {selectedSession.duration_minutes && (
                        <p className="font-bold text-blue-600">
                          Duration: {formatDuration(selectedSession.duration_minutes)}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Row Generator for In-Progress, Registered, Completed, Initiated, Interview In Progress, and Answers Submitted Sessions */}
                  {(() => {
                    const shouldShowRowGenerator = selectedSession.status === 'in-progress' ||
                                                    selectedSession.status === 'registered' ||
                                                    selectedSession.status === 'completed' ||
                                                    selectedSession.status === 'initiated' ||
                                                    selectedSession.status === 'interview_in_progress' ||
                                                    selectedSession.status === 'answers_submitted'
                    console.log('🔍 Row Generator check:', {
                      status: selectedSession.status,
                      shouldShow: shouldShowRowGenerator,
                      selectedTemplate: selectedTemplate?.name || 'null',
                      templatesCount: templates.length
                    })
                    
                    if (!shouldShowRowGenerator) return null
                    
                    // Use selectedTemplate or fallback to first available template
                    const templateToShow = selectedTemplate || (templates.length > 0 ? templates[0] : null)
                    if (!templateToShow) {
                      console.log('⚠️ No template available - selectedTemplate:', selectedTemplate, 'templates.length:', templates.length)
                      return (
                        <div className="border-t pt-4 mt-4">
                          <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4">
                            <p className="text-yellow-800 text-sm">
                              {templatesLoadFailed
                                ? '⚠️ Row Generator temporarily unavailable: template could not be loaded. Your session data is safe; refresh and try again.'
                                : '⚠️ Row Generator not available: No active template configured. Please contact admin.'}
                            </p>
                          </div>
                        </div>
                      )
                    }
                    return (
                    <div className="border-t pt-4 mt-4">
                      <h3 className="font-bold mb-3">Row Generator</h3>
                      <div className="space-y-3">
                        {templateToShow.columns
                          .sort((a, b) => a.order - b.order)
                          .map((column) => (
                            <div key={column.id || column.order}>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                {column.name}
                                {column.is_required && <span className="text-red-500 ml-1">*</span>}
                              </label>
                              {(column.column_type === 'dropdown' && column.options) || 
                               (column.name.toLowerCase().includes('mdps') && column.name.toLowerCase().includes('training')) ? (
                                <select
                                  value={sessionRowData[column.name] || ''}
                                  onChange={(e) =>
                                    setSessionRowData({ ...sessionRowData, [column.name]: e.target.value })
                                  }
                                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                                >
                                  <option value="">Select...</option>
                                  {/* If it's MDPS training but not a dropdown, show common options */}
                                  {column.column_type !== 'dropdown' && column.name.toLowerCase().includes('mdps') && column.name.toLowerCase().includes('training') ? (
                                    <>
                                      <option value="Pending">Pending</option>
                                      <option value="Completed">Completed</option>
                                      <option value="In Progress">In Progress</option>
                                      <option value="Not Started">Not Started</option>
                                      <option value="N/A">N/A</option>
                                    </>
                                  ) : (
                                    column.options?.map((option) => (
                                      <option key={option} value={option}>
                                        {option}
                                      </option>
                                    ))
                                  )}
                                  {/* Allow custom value if current value is not in options */}
                                  {sessionRowData[column.name] && 
                                   column.options && 
                                   !column.options.includes(sessionRowData[column.name]) && (
                                    <option value={sessionRowData[column.name]}>
                                      {sessionRowData[column.name]} (Custom)
                                    </option>
                                  )}
                                </select>
                              ) : column.column_type === 'note' ? (
                                <textarea
                                  value={sessionRowData[column.name] || ''}
                                  onChange={(e) =>
                                    setSessionRowData({ ...sessionRowData, [column.name]: e.target.value })
                                  }
                                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                                  rows={2}
                                />
                              ) : column.column_type === 'date' ? (
                                <input
                                  type="date"
                                  value={sessionRowData[column.name] || ''}
                                  onChange={(e) =>
                                    setSessionRowData({ ...sessionRowData, [column.name]: e.target.value })
                                  }
                                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                                />
                              ) : column.column_type === 'number' ? (
                                <input
                                  type={["ksn", "ksn id", "bullhorn id"].includes(column.name.trim().toLowerCase()) ? "text" : "number"}
                                  inputMode={["ksn", "ksn id", "bullhorn id"].includes(column.name.trim().toLowerCase()) ? "numeric" : undefined}
                                  pattern={["ksn", "ksn id", "bullhorn id"].includes(column.name.trim().toLowerCase()) ? "[0-9]*" : undefined}
                                  value={sessionRowData[column.name] || ''}
                                  onChange={(e) =>
                                    setSessionRowData({ ...sessionRowData, [column.name]: e.target.value })
                                  }
                                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                                />
                              ) : (
                                <input
                                  type="text"
                                  value={sessionRowData[column.name] || ''}
                                  onChange={(e) =>
                                    setSessionRowData({ ...sessionRowData, [column.name]: e.target.value })
                                  }
                                  placeholder={column.placeholder}
                                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500"
                                />
                              )}
                            </div>
                          ))}
                        <button
                          onClick={handleUpdateSessionRow}
                          className="w-full px-3 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 text-sm font-bold"
                        >
                          Update Row
                        </button>
                        {sessionGeneratedRow && (
                          <div className="border rounded p-3 bg-gray-50 mt-3">
                            <div className="flex items-center justify-between mb-2">
                              <div className="text-xs font-semibold">Generated Row (Tab-separated for Excel):</div>
                              <button
                                onClick={handleCopySessionRow}
                                className={`px-4 py-2 rounded text-sm font-bold transition-colors ${
                                  sessionRowCopied
                                    ? 'bg-green-600 text-white'
                                    : 'bg-blue-600 text-white hover:bg-blue-700'
                                }`}
                                title="Copy row to clipboard for pasting in Excel"
                              >
                                {sessionRowCopied ? '✅ Copied!' : '📋 Copy Row'}
                              </button>
                            </div>
                            <pre className="text-xs whitespace-pre-wrap break-all p-2 bg-white border rounded overflow-x-auto">
                              {sessionGeneratedRow}
                            </pre>
                            <p className="text-xs text-gray-500 mt-2">
                              💡 Tip: Click "Copy Row" and paste directly into Excel. The values are separated by tabs.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                    )
                  })()}

                  <div className="border-t pt-4">
                    <h3 className="font-bold mb-3">Info Session Progress</h3>
                    <p className="text-sm text-gray-500 mb-3">
                      These checks update the TV kiosk automatically.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={!!workflowStatus.ob_sent}
                          onChange={(e) => handleWorkflowCheckbox('ob_sent', e.target.checked, 'ob365_sent')}
                          className="mr-2"
                        />
                        OB Sent
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={!!workflowStatus.ob_completed}
                          onChange={(e) => handleWorkflowCheckbox('ob_completed', e.target.checked)}
                          className="mr-2"
                        />
                        OB Completed
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={!!workflowStatus.i9_sent}
                          onChange={(e) => handleWorkflowCheckbox('i9_sent', e.target.checked, 'i9_sent')}
                          className="mr-2"
                        />
                        I-9 Sent
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={!!workflowStatus.i9_completed}
                          onChange={(e) => handleWorkflowCheckbox('i9_completed', e.target.checked)}
                          className="mr-2"
                        />
                        I-9 Completed
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={!!workflowStatus.existing_i9}
                          onChange={(e) => handleWorkflowCheckbox('existing_i9', e.target.checked, 'existing_i9')}
                          className="mr-2"
                        />
                        Existing I-9
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={!!workflowStatus.needs_schedule_fp}
                          onChange={(e) => handleWorkflowCheckbox('needs_schedule_fp', e.target.checked)}
                          className="mr-2"
                        />
                        FP
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={!!workflowStatus.existing_fp}
                          onChange={(e) => handleWorkflowCheckbox('existing_fp', e.target.checked)}
                          className="mr-2"
                        />
                        Existing FP
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={!!workflowStatus.pending_drug_screening}
                          onChange={(e) => handleWorkflowCheckbox('pending_drug_screening', e.target.checked)}
                          className="mr-2"
                        />
                        Pending Drug Screening
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={!!workflowStatus.drug_screening_complete}
                          onChange={(e) => handleWorkflowCheckbox('drug_screening_complete', e.target.checked, 'drug_screen')}
                          className="mr-2"
                        />
                        Drug Screening Complete
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={!!workflowStatus.trainings_sent}
                          onChange={(e) => handleWorkflowCheckbox('trainings_sent', e.target.checked)}
                          className="mr-2"
                        />
                        Trainings Sent
                      </label>
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={!!workflowStatus.nho_scheduled}
                          onChange={(e) => handleWorkflowCheckbox('nho_scheduled', e.target.checked)}
                          className="mr-2"
                        />
                        NHO Scheduled
                      </label>
                    </div>

                    <div className="mt-4 pt-4 border-t">
                      <h4 className="font-semibold mb-2 text-gray-700">Other Session Flags</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={documentStatus.ineligible}
                            onChange={(e) =>
                              setDocumentStatus({ ...documentStatus, ineligible: e.target.checked })
                            }
                            className="mr-2"
                          />
                          Ineligible
                        </label>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={documentStatus.rejected}
                            onChange={(e) =>
                              setDocumentStatus({ ...documentStatus, rejected: e.target.checked })
                            }
                            className="mr-2"
                          />
                          Rejected
                        </label>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={documentStatus.questions}
                            onChange={(e) =>
                              setDocumentStatus({ ...documentStatus, questions: e.target.checked })
                            }
                            className="mr-2"
                          />
                          Questions
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4 border-t">
                    <button
                      onClick={handleUpdateDocuments}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      Update Documents
                    </button>
                    {selectedSession.status !== 'completed' && (
                      <button
                        onClick={handleCompleteSession}
                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                      >
                        Complete Session
                      </button>
                    )}
                    {selectedSession.status === 'completed' && (
                      <button
                        onClick={async () => {
                          if (!selectedSession || !recruiterId) return
                          try {
                            // Reopen the session by updating status to in-progress
                            await updateSessionDocuments(parseInt(recruiterId), selectedSession.id, {
                              ...documentStatus,
                              status: 'in-progress'
                            })
                            await loadData()
                            alert('Session reopened! You can now edit it.')
                          } catch (error) {
                            console.error('Error reopening session:', error)
                            alert('Error reopening session')
                          }
                        }}
                        className="flex-1 px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700"
                      >
                        Reopen Session
                      </button>
                    )}
                  </div>

                  {/* Resend Questions Link */}
                  <div className="pt-4 border-t">
                    <button
                      onClick={async () => {
                        const link = `${window.location.origin}/info-session/${selectedSession.id}/questions`
                        try {
                          await navigator.clipboard.writeText(link)
                          alert('Link copied! Send it to the aspirant so they can answer or edit their questions.')
                        } catch {
                          const textArea = document.createElement('textarea')
                          textArea.value = link
                          document.body.appendChild(textArea)
                          textArea.select()
                          document.execCommand('copy')
                          document.body.removeChild(textArea)
                          alert('Link copied! Send it to the aspirant so they can answer or edit their questions.')
                        }
                      }}
                      className="w-full px-4 py-2 bg-teal-600 text-white rounded hover:bg-teal-700"
                    >
                      Resend Questions Link
                    </button>
                  </div>

                  {/* Reassign Button */}
                  {canReassignTalents && <div className="pt-4 border-t">
                    <button
                      onClick={() => setShowReassignModal(true)}
                      className="w-full px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
                    >
                      Reassign to Another Recruiter
                    </button>
                  </div>}
                  {reassignmentBlockedForRecruiter && (
                    <div className="pt-4 border-t">
                      <p className="rounded-md bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
                        Talent reassignment is currently disabled by an administrator.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <p className="text-gray-500 text-center">Select a session to view details</p>
              </div>
            )}
          </div>
        </div>
        )}
        </>
        )}

      {/* New Hire Orientation Details Modal */}
      {selectedOrientation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">
                {selectedOrientation.first_name} {selectedOrientation.last_name}
              </h2>
              <button
                onClick={() => setSelectedOrientation(null)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Process Status
                </label>
                <select
                  value={selectedOrientation.process_status || ''}
                  onChange={(e) => setSelectedOrientation({ ...selectedOrientation, process_status: e.target.value || null })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="">Select status</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="pending">Pending</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Badge Status
                </label>
                <select
                  value={selectedOrientation.badge_status || 'pending'}
                  onChange={(e) => setSelectedOrientation({ ...selectedOrientation, badge_status: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="pending">Pending</option>
                  <option value="printed">Printed</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Steps Status
                </label>
                <select
                  value={selectedOrientation.missing_steps ? 'missing' : 'completed'}
                  onChange={(e) => {
                    if (e.target.value === 'missing') {
                      setSelectedOrientation({ ...selectedOrientation, missing_steps: '' })
                    } else {
                      setSelectedOrientation({ ...selectedOrientation, missing_steps: null })
                    }
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="completed">Completed</option>
                  <option value="missing">Missing Steps</option>
                </select>
              </div>

              {selectedOrientation.missing_steps !== null && selectedOrientation.missing_steps !== undefined && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    What's Missing?
                  </label>
                  <textarea
                    value={selectedOrientation.missing_steps || ''}
                    onChange={(e) => setSelectedOrientation({ ...selectedOrientation, missing_steps: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    rows={4}
                    placeholder="Describe what steps are missing..."
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Steps
                </label>
                <div className="space-y-2">
                  {selectedOrientation.steps && selectedOrientation.steps.length > 0 ? (
                    selectedOrientation.steps.map((step) => (
                      <div key={step.id} className="flex items-center space-x-2 p-2 bg-gray-50 rounded">
                        <input
                          type="checkbox"
                          checked={step.is_completed}
                          disabled
                          className="rounded"
                        />
                        <span className={step.is_completed ? 'line-through text-gray-500' : ''}>
                          {step.step_name}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-sm">No steps available</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setSelectedOrientation(null)}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveOrientationDetails}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reassign Modal */}
      {canReassignTalents && showReassignModal && selectedSession && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Reassign Session</h2>
              <button
                onClick={() => setShowReassignModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-gray-700">
                Reassign <strong>{selectedSession.first_name} {selectedSession.last_name}</strong> to:
              </p>

              <select
                value={selectedNewRecruiter || ''}
                onChange={(e) => setSelectedNewRecruiter(parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="">Select a recruiter...</option>
                {allRecruiters.filter(r => r.id !== parseInt(recruiterId || '0')).map(recruiter => (
                  <option key={recruiter.id} value={recruiter.id}>
                    {recruiter.name} ({recruiter.status})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowReassignModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleReassignSession}
                disabled={!selectedNewRecruiter}
                className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Reassign
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  )
}

function KsnTool() {
  const [input, setInput] = React.useState('')
  const [output, setOutput] = React.useState('')
  const [copied, setCopied] = React.useState(false)

  const handleConvert = () => {
    const lines = input
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
    setOutput(lines.join(';'))
    setCopied(false)
  }

  const handleCopy = async () => {
    if (!output) return
    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      const ta = document.createElement('textarea')
      ta.value = output
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleClear = () => {
    setInput('')
    setOutput('')
    setCopied(false)
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-orange-600 mb-1">🔧 KSN Tool</h2>
        <p className="text-gray-500 text-sm">Paste an Excel column below — each row becomes a value separated by <code className="bg-gray-100 px-1 rounded">;</code> with no spaces.</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Paste Excel column here</label>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            rows={10}
            placeholder={"Value 1\nValue 2\nValue 3\n..."}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange-400 focus:outline-none font-mono text-sm resize-y"
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleConvert}
            disabled={!input.trim()}
            className="px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-lg disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Convert →
          </button>
          <button
            onClick={handleClear}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg transition-colors"
          >
            Clear
          </button>
        </div>

        {output && (
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-semibold text-gray-700">Result — ready to paste in Bullhorn</label>
              <button
                onClick={handleCopy}
                className={`px-4 py-1.5 text-sm font-semibold rounded-lg transition-colors ${
                  copied
                    ? 'bg-green-500 text-white'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {copied ? '✓ Copied!' : '📋 Copy'}
              </button>
            </div>
            <textarea
              readOnly
              value={output}
              rows={4}
              className="w-full px-4 py-3 border-2 border-green-300 bg-green-50 rounded-lg font-mono text-sm resize-y"
              onClick={e => (e.target as HTMLTextAreaElement).select()}
            />
            <p className="text-xs text-gray-400 mt-1">{output.split(';').length} values joined</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default RecruiterDashboard
