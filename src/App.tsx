import { useEffect, useMemo, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { AdSlot } from './components/AdSlot'
import { AuthCard } from './components/AuthCard'
import { LeaderboardTable } from './components/LeaderboardTable'
import { WordMazeBoard } from './components/WordMazeBoard'
import { getPreviousDateKey, getUtcDateKey } from './lib/dateKey'
import {
  buildLetterGrid,
  cellsOfPath,
  isCorrectChoice,
  isGoalReached,
  optionsForStep,
  wordByEndpoint,
} from './lib/puzzleEngine'
import { getFallbackPuzzleForDate } from './lib/puzzleSamples'
import { hasSupabaseConfig, supabase } from './lib/supabaseClient'
import './App.css'
import type { DailyPuzzle, GameStatus, Profile } from './types/game'

function App() {
  const [dateKey] = useState(() => getUtcDateKey())
  const [puzzle, setPuzzle] = useState<DailyPuzzle>(() =>
    getFallbackPuzzleForDate(dateKey),
  )
  const [grid, setGrid] = useState<string[][]>(() =>
    buildLetterGrid(getFallbackPuzzleForDate(dateKey)),
  )
  const [selectedWordIds, setSelectedWordIds] = useState<string[]>([])
  const [status, setStatus] = useState<GameStatus>('idle')
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [notice, setNotice] = useState('')
  const [leaderboard, setLeaderboard] = useState<
    Array<{ userId: string; displayName: string; timeMs: number }>
  >([])

  const options = useMemo(
    () => optionsForStep(puzzle, selectedWordIds),
    [puzzle, selectedWordIds],
  )

  const visitedCells = useMemo(
    () => cellsOfPath(puzzle, selectedWordIds),
    [puzzle, selectedWordIds],
  )

  useEffect(() => {
    let timerId: number | undefined
    if (status === 'playing' && startedAt !== null) {
      timerId = window.setInterval(() => {
        setElapsedMs(Date.now() - startedAt)
      }, 50)
    }
    return () => {
      if (timerId !== undefined) {
        window.clearInterval(timerId)
      }
    }
  }, [startedAt, status])

  useEffect(() => {
    async function bootstrap() {
      if (!supabase) {
        return
      }

      const {
        data: { user: signedInUser },
      } = await supabase.auth.getUser()
      setUser(signedInUser)

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null)
      })

      return () => {
        subscription.unsubscribe()
      }
    }

    const cleanupPromise = bootstrap()
    return () => {
      void cleanupPromise.then((cleanup) => cleanup?.())
    }
  }, [])

  useEffect(() => {
    async function loadPuzzleForToday() {
      if (!supabase) {
        setPuzzle(getFallbackPuzzleForDate(dateKey))
        return
      }

      const { data, error } = await supabase
        .from('daily_puzzles')
        .select('puzzle')
        .eq('date_key', dateKey)
        .maybeSingle()

      if (error || !data?.puzzle) {
        setPuzzle(getFallbackPuzzleForDate(dateKey))
        return
      }

      const remotePuzzle = data.puzzle as DailyPuzzle
      setPuzzle(remotePuzzle)
    }

    void loadPuzzleForToday()
  }, [dateKey])

  useEffect(() => {
    setGrid(buildLetterGrid(puzzle))
    setSelectedWordIds([])
    setStatus('idle')
    setStartedAt(null)
    setElapsedMs(0)
  }, [puzzle])

  useEffect(() => {
    async function loadProfileAndLeaderboard() {
      if (!supabase) {
        return
      }

      if (user) {
        await ensureProfile(user)
      }
      await loadLeaderboard()
    }

    void loadProfileAndLeaderboard()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, dateKey])

  async function ensureProfile(currentUser: User): Promise<Profile | null> {
    if (!supabase) {
      return null
    }

    const { data: existing } = await supabase
      .from('profiles')
      .select('id, display_name, streak_count, last_completed_date')
      .eq('id', currentUser.id)
      .maybeSingle<Profile>()

    if (existing) {
      setProfile(existing)
      return existing
    }

    const displayName =
      (currentUser.user_metadata.display_name as string | undefined) ?? null

    const { data: inserted } = await supabase
      .from('profiles')
      .upsert({
        id: currentUser.id,
        display_name: displayName,
        streak_count: 0,
        last_completed_date: null,
      })
      .select('id, display_name, streak_count, last_completed_date')
      .single<Profile>()

    setProfile(inserted)
    return inserted
  }

  async function loadLeaderboard() {
    if (!supabase) {
      setLeaderboard([])
      return
    }

    const { data: runs, error } = await supabase
      .from('puzzle_runs')
      .select('user_id, time_ms')
      .eq('date_key', dateKey)
      .order('time_ms', { ascending: true })
      .limit(20)

    if (error || !runs) {
      setLeaderboard([])
      return
    }

    const userIds = [...new Set(runs.map((run) => run.user_id))]
    const { data: profilesData } = await supabase
      .from('profiles')
      .select('id, display_name')
      .in('id', userIds)

    const profileNameMap = new Map(
      (profilesData ?? []).map((item) => [item.id, item.display_name || 'Player']),
    )

    setLeaderboard(
      runs.map((run) => ({
        userId: run.user_id,
        displayName: profileNameMap.get(run.user_id) ?? 'Player',
        timeMs: run.time_ms,
      })),
    )
  }

  async function updateStreak(currentUser: User) {
    if (!supabase) {
      return
    }

    const freshProfile = (await ensureProfile(currentUser)) ?? {
      id: currentUser.id,
      display_name: null,
      streak_count: 0,
      last_completed_date: null,
    }

    let nextStreak = freshProfile.streak_count
    const lastDate = freshProfile.last_completed_date
    const previousDateKey = getPreviousDateKey(dateKey)

    if (lastDate !== dateKey) {
      nextStreak = lastDate === previousDateKey ? freshProfile.streak_count + 1 : 1
    }

    const { data: updated } = await supabase
      .from('profiles')
      .upsert({
        id: currentUser.id,
        display_name:
          freshProfile.display_name ??
          (currentUser.user_metadata.display_name as string | undefined) ??
          null,
        streak_count: nextStreak,
        last_completed_date: dateKey,
      })
      .select('id, display_name, streak_count, last_completed_date')
      .single<Profile>()

    setProfile(updated)
  }

  async function saveRunIfBest(completedTimeMs: number) {
    if (!supabase || !user) {
      return
    }

    const { data: existingRun } = await supabase
      .from('puzzle_runs')
      .select('time_ms')
      .eq('user_id', user.id)
      .eq('date_key', dateKey)
      .maybeSingle<{ time_ms: number }>()

    if (!existingRun) {
      await supabase.from('puzzle_runs').insert({
        user_id: user.id,
        date_key: dateKey,
        time_ms: completedTimeMs,
      })
    } else if (completedTimeMs < existingRun.time_ms) {
      await supabase
        .from('puzzle_runs')
        .update({ time_ms: completedTimeMs })
        .eq('user_id', user.id)
        .eq('date_key', dateKey)
    }

    await updateStreak(user)
    await loadLeaderboard()
  }

  async function handleSignIn(email: string, displayName: string) {
    if (!supabase) {
      return
    }

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          display_name: displayName || undefined,
        },
      },
    })

    if (error) {
      setNotice(error.message)
      return
    }

    setNotice('Magic link sent. Check your email to sign in.')
  }

  async function handleSignOut() {
    if (!supabase) {
      return
    }
    await supabase.auth.signOut()
    setProfile(null)
  }

  function handleReset() {
    setSelectedWordIds([])
    setStatus('idle')
    setStartedAt(null)
    setElapsedMs(0)
    setGrid(buildLetterGrid(puzzle))
  }

  function formatElapsed(timeMs: number): string {
    const totalSeconds = Math.floor(timeMs / 1000)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    const hundredths = Math.floor((timeMs % 1000) / 10)
    return `${minutes}:${seconds.toString().padStart(2, '0')}.${hundredths
      .toString()
      .padStart(2, '0')}`
  }

  function onPickEndpoint(row: number, col: number) {
    if (status === 'won' || status === 'dead-end') {
      return
    }

    const choice = wordByEndpoint(options, [row, col])
    if (!choice) {
      return
    }

    const now = Date.now()
    const nextStart = startedAt ?? now
    if (status === 'idle') {
      setStatus('playing')
      setStartedAt(nextStart)
    }

    if (!isCorrectChoice(puzzle, selectedWordIds, choice.id)) {
      setStatus('dead-end')
      setElapsedMs(now - nextStart)
      return
    }

    const nextSelected = [...selectedWordIds, choice.id]
    setSelectedWordIds(nextSelected)

    const reachedGoal = isGoalReached(puzzle, choice)
    const solvedFullPath = nextSelected.length === puzzle.correctPath.length

    if (reachedGoal || solvedFullPath) {
      const finalTime = now - nextStart
      setStatus('won')
      setElapsedMs(finalTime)
      void saveRunIfBest(finalTime)
    }
  }

  return (
    <main className="layout">
      <header className="hero">
        <p className="kicker">WordMaze Daily</p>
        <h1>Follow The Word Junctions, Find The Exit</h1>
        <p>
          Everyone gets the same puzzle each day. Click the endpoint letter of the next
          correct word to advance through the graph and hit the goal corner.
        </p>
      </header>

      <section className="stats-row">
        <article className="panel stat-card">
          <h2>Today</h2>
          <p>{dateKey}</p>
        </article>
        <article className="panel stat-card">
          <h2>Timer</h2>
          <p>{formatElapsed(elapsedMs)}</p>
        </article>
        <article className="panel stat-card">
          <h2>Streak</h2>
          <p>{profile?.streak_count ?? 0}</p>
        </article>
        <article className="panel stat-card">
          <h2>Status</h2>
          <p>{status}</p>
        </article>
      </section>

      <WordMazeBoard
        puzzle={puzzle}
        grid={grid}
        options={options}
        visitedCells={visitedCells}
        status={status}
        selectedWordIds={selectedWordIds}
        onPickEndpoint={onPickEndpoint}
      />

      <section className="actions panel">
        <button type="button" onClick={handleReset}>
          Reset Attempt
        </button>
        <p>
          {status === 'won' && 'You solved the maze. Your best time was saved.'}
          {status === 'dead-end' && 'Wrong branch selected. Reset and try again.'}
          {status === 'idle' && 'Click the endpoint of the first word to start.'}
          {status === 'playing' && 'Keep chaining the correct word endpoints.'}
        </p>
      </section>

      <section className="side-grid">
        <AuthCard
          user={user}
          enabled={hasSupabaseConfig()}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
        />
        <LeaderboardTable entries={leaderboard} />
      </section>

      {notice && <p className="notice global-notice">{notice}</p>}

      <section className="ad-grid">
        <AdSlot slot="1111111111" />
        <AdSlot slot="2222222222" />
      </section>
    </main>
  )
}

export default App
