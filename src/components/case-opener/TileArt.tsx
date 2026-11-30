import type { CSSProperties } from "react"
import { TIERS, type CaseItem } from "./caseItems"

// Tile artwork. Projects with a screenshot use it; the two shop-floor tools get a small
// drawing of the paperwork they deal with, placed slightly crooked like real paper.

const paper = "absolute rounded-[2px] bg-[#ebe7de] shadow-[0_2px_4px_rgb(0_0_0/0.45)]"

function Lines({ rows, from = 0 }: { rows: number[]; from?: number }) {
  return (
    <>
      {rows.map((w, i) => (
        <span key={i} className="absolute left-[10%] h-[2px] rounded-full bg-[#b9b3a6]" style={{ top: `${from + i * 11}%`, width: `${w}%` }} />
      ))}
    </>
  )
}

/** A short stack of scanned shop paperwork, the top sheet stamped with its PO. */
function SplitterArt() {
  const sheet = (style: CSSProperties) => ({ ...style, width: "46%", height: "78%" })
  return (
    <div className="absolute inset-0">
      <div className={paper} style={sheet({ left: "22%", top: "14%", transform: "rotate(-9deg)" })} />
      <div className={paper} style={sheet({ left: "30%", top: "11%", transform: "rotate(4deg)" })}>
        <Lines rows={[60, 72, 40]} from={18} />
      </div>
      <div className={paper} style={sheet({ left: "27%", top: "12%", transform: "rotate(-2deg)" })}>
        <span className="absolute left-[10%] top-[8%] font-mono text-[7px] font-bold text-[#3a3a3a]">PO 41187</span>
        <Lines rows={[78, 64, 70, 52, 66]} from={24} />
        <span
          className="absolute bottom-[10%] right-[8%] rotate-[-12deg] rounded-[2px] border-[1.5px] border-[#c0392b] px-[3px] font-mono text-[6px] font-bold leading-[1.4] text-[#c0392b]"
          aria-hidden="true"
        >
          FILED
        </span>
      </div>
    </div>
  )
}

/** A process traveler: the routing steps a part goes through, first two signed off. */
function RouteArt() {
  const ops = [
    ["10", "SAW CUT"],
    ["20", "CNC MILL"],
    ["30", "DEBURR"],
    ["40", "INSPECT"],
  ]
  return (
    <div className="absolute inset-0">
      <div className={`${paper} px-[7%] py-[6%]`} style={{ left: "18%", top: "9%", width: "64%", height: "84%", transform: "rotate(2.5deg)" }}>
        <p className="border-b border-[#b9b3a6] pb-[3px] font-mono text-[7px] font-bold text-[#3a3a3a]">TRAVELER · 7731-02</p>
        <ul className="mt-[4px] space-y-[3px]">
          {ops.map(([op, name], i) => (
            <li key={op} className="flex items-center gap-[4px] font-mono text-[6.5px] text-[#4a4a4a]">
              <span className="font-bold">{op}</span>
              <span className="flex-1">{name}</span>
              <span className={`h-[7px] w-[7px] rounded-[1px] border border-[#8f897d] text-center text-[6px] leading-[6px] ${i < 2 ? "text-[#2c6e49]" : ""}`}>
                {i < 2 ? "✓" : ""}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default function TileArt({ item, compact }: { item: CaseItem; compact?: boolean }) {
  if (item.glyph) {
    if (compact) {
      // too small for the drawing: a coloured swatch with the initials
      return (
        <span className="absolute inset-0 grid place-items-center text-[10px] font-bold" style={{ color: TIERS[item.tier].color }}>
          {item.glyph === "splitter" ? "PO" : "RW"}
        </span>
      )
    }
    return item.glyph === "splitter" ? <SplitterArt /> : <RouteArt />
  }
  return (
    <img
      src={item.image}
      alt=""
      draggable={false}
      className={`absolute inset-0 h-full w-full ${item.fit === "icon" ? "object-contain p-[14%]" : "object-cover object-left-top"}`}
    />
  )
}
