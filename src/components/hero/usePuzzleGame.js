import { useCallback, useEffect, useRef, useState } from "react"
import {
  drop,
  grab,
  introState,
  move,
  newGame,
  nudge,
  recordBest,
  solveAll,
} from "./puzzleGame.mjs"

// Connects the pure rules in puzzleGame.mjs to pointer and keyboard. Modes:
//   intro   – page just loaded, CSS entrance animation owns the pieces
//   playing – pieces shuffled; loose ones can be moved, near home they lock
//   solved  – every piece locked after play
// Pointer move/up listen on window for the duration of a drag so the dragged
// piece can be re-ordered to the top of the SVG without losing the pointer.
const STEP = 10
const BIG_STEP = 40
const ARROWS = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

const usePuzzleGame = (svgRef, viewBoxWidth) => {
  const [state, setState] = useState(introState)
  const [record, setRecord] = useState(null)
  const seedRef = useRef(0)
  const dragRef = useRef(null)

  const play = useCallback(level => {
    seedRef.current += 1
    const seed = seedRef.current
    dragRef.current = null
    setRecord(null)
    setState(prev => newGame(prev, level, seed))
  }, [])

  const solve = useCallback(() => {
    dragRef.current = null
    setState(solveAll)
  }, [])

  // Mirror of state for event handlers, so pointerdown can decide
  // synchronously (preventDefault must run during dispatch).
  const stateRef = useRef(state)
  stateRef.current = state

  const canMove = index =>
    stateRef.current.mode === "playing" &&
    stateRef.current.loose.includes(index)

  const onPointerDown = index => e => {
    const svg = svgRef.current
    if (!svg || e.button !== 0 || dragRef.current || !canMove(index)) return
    e.preventDefault()
    const now = Date.now()
    dragRef.current = {
      index,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origin: stateRef.current.offsets[index],
      scale: viewBoxWidth / svg.getBoundingClientRect().width,
    }
    setState(prev => grab(prev, index, now))
  }

  const onKeyDown = index => e => {
    const dir = ARROWS[e.key]
    if (!dir || dragRef.current || !canMove(index)) return
    e.preventDefault()
    const now = Date.now()
    const step = e.shiftKey ? BIG_STEP : STEP
    setState(prev => nudge(prev, index, dir[0] * step, dir[1] * step, now))
  }

  useEffect(() => {
    if (state.active === null) return undefined

    const onMove = e => {
      const d = dragRef.current
      if (!d || e.pointerId !== d.pointerId) return
      const x = d.origin.x + (e.clientX - d.startX) * d.scale
      const y = d.origin.y + (e.clientY - d.startY) * d.scale
      setState(prev => move(prev, d.index, { x, y }))
    }

    const onUp = e => {
      const d = dragRef.current
      if (!d || e.pointerId !== d.pointerId) return
      dragRef.current = null
      const now = Date.now()
      setState(prev => drop(prev, d.index, d.origin, now))
    }

    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onUp)
    return () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
    }
  }, [state.active])

  useEffect(() => {
    if (state.time === null) return
    setRecord(recordBest(() => window.localStorage, state.level, state.time))
  }, [state.time, state.level])

  return { ...state, record, play, solve, onPointerDown, onKeyDown }
}

export default usePuzzleGame
