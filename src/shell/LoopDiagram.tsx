// [B] The Plan → Act → Observe → Adjust loop, with "Task in" and "Done", as accessible SVG.
import { useId, type CSSProperties } from 'react'
import type { LoopStage } from '../trace/types'
import { STAGE_COLOR, STAGE_LABEL } from './stages'

const NODE_W = 84
const NODE_H = 34

const NODES: { stage: LoopStage; x: number; y: number }[] = [
  { stage: 'task', x: 46, y: 30 },
  { stage: 'plan', x: 180, y: 30 },
  { stage: 'act', x: 300, y: 100 },
  { stage: 'observe', x: 180, y: 170 },
  { stage: 'adjust', x: 60, y: 100 },
  { stage: 'done', x: 314, y: 170 },
]

const EDGES: [LoopStage, LoopStage][] = [
  ['task', 'plan'],
  ['plan', 'act'],
  ['act', 'observe'],
  ['observe', 'adjust'],
  ['adjust', 'plan'],
  ['observe', 'done'],
]

const GAP = 5

/** Line between two node centres, trimmed to the node borders plus a small gap. */
function edgePath(from: LoopStage, to: LoopStage): string {
  const a = NODES.find((n) => n.stage === from)!
  const b = NODES.find((n) => n.stage === to)!
  const dx = b.x - a.x
  const dy = b.y - a.y
  const length = Math.hypot(dx, dy)
  const ux = dx / length
  const uy = dy / length
  // Distance from a node centre to its border along (ux, uy).
  const toBorder = Math.min(
    ux === 0 ? Infinity : NODE_W / 2 / Math.abs(ux),
    uy === 0 ? Infinity : NODE_H / 2 / Math.abs(uy),
  )
  const start = toBorder + GAP
  const end = length - toBorder - GAP
  const p = (t: number) => `${(a.x + ux * t).toFixed(1)} ${(a.y + uy * t).toFixed(1)}`
  return `M ${p(start)} L ${p(end)}`
}

export function LoopDiagram({ stage }: { stage: LoopStage }) {
  const id = useId()
  const titleId = `${id}-title`
  const descId = `${id}-desc`
  const arrowId = `${id}-arrow`

  return (
    <figure className="loop-diagram">
      <svg
        viewBox="0 0 360 200"
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
        className="loop-diagram__svg"
      >
        <title id={titleId}>The agent loop</title>
        <desc id={descId}>
          A task comes in. The agent plans, acts, observes the result and adjusts, going round the
          loop until it is done. Current stage: {STAGE_LABEL[stage]}.
        </desc>
        <defs>
          <marker
            id={arrowId}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" className="loop-diagram__arrowhead" />
          </marker>
        </defs>

        {EDGES.map(([from, to]) => (
          <path
            key={`${from}-${to}`}
            d={edgePath(from, to)}
            className="loop-diagram__edge"
            markerEnd={`url(#${arrowId})`}
          />
        ))}

        <text x="180" y="104" textAnchor="middle" className="loop-diagram__hint">
          repeats until done
        </text>

        {NODES.map((node) => {
          const active = node.stage === stage
          return (
            <g
              key={node.stage}
              className={`loop-diagram__node${active ? ' is-active' : ''}`}
              data-stage={node.stage}
              data-active={active}
              style={{ '--stage-color': STAGE_COLOR[node.stage] } as CSSProperties}
            >
              <rect
                x={node.x - NODE_W / 2}
                y={node.y - NODE_H / 2}
                width={NODE_W}
                height={NODE_H}
                rx={NODE_H / 2}
              />
              <text x={node.x} y={node.y} textAnchor="middle" dominantBaseline="central">
                {STAGE_LABEL[node.stage]}
              </text>
            </g>
          )
        })}
      </svg>
    </figure>
  )
}
