import { FIELD_META, FIELDS, KEYWORD_TEXT } from '../data/cards'
import { START_COHERENCE } from '../engine/engine'

export default function HowToPlay({ onClose }: { onClose: () => void }) {
  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-head">
          <div>
            <div className="eyebrow">The rules, in one screen</div>
            <h2 style={{ marginTop: 6 }}>How to Play</h2>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="howto-grid">
          <div className="howto-step">
            <span className="howto-num">01</span>
            <div>
              <h4>Break their Coherence</h4>
              <p>
                Both players start at {START_COHERENCE} Coherence. The player going second gets 2
                extra Coherence and an extra card. Get the opponent to zero — or trigger five{' '}
                <b>Infinite</b> effects to win by <b>Ascension</b>.
              </p>
            </div>
          </div>
          <div className="howto-step">
            <span className="howto-num">02</span>
            <div>
              <h4>Fields are your energy</h4>
              <p>
                Play one Field per turn. Fields stay untapped while they are available; casting a
                card taps the Fields that pay for it. One turn, one Main phase.
              </p>
            </div>
          </div>
          <div className="howto-step">
            <span className="howto-num">03</span>
            <div>
              <h4>Play the four card types</h4>
              <p>
                <b>Anomalies</b> fight and block. <b>Equations</b> resolve once. <b>Theorems</b> are
                ongoing auras. <b>Lab Techs</b> tap for a repeatable effect each turn.
              </p>
            </div>
          </div>
          <div className="howto-step">
            <span className="howto-num">04</span>
            <div>
              <h4>Attack once, then pass</h4>
              <p>
                Click Attack, select your Anomalies, confirm. The defender auto-blocks with its best
                bodies — blocked pairs trade damage, unblocked attackers hit Coherence directly.
              </p>
            </div>
          </div>
          <div className="howto-step">
            <span className="howto-num">05</span>
            <div>
              <h4>Read the frames</h4>
              <p>
                Damage numbers scale with the hit. Three or more triggers an impact frame; six or
                more shakes the board. Infinite triggers land in gold.
              </p>
            </div>
          </div>
        </div>

        <p className="howto-tip">
          Keyboard · ← → move through your hand · Enter plays · Esc closes a panel
        </p>

        <div className="kw-table">
          <b>∞ Infinite</b>
          <span>{KEYWORD_TEXT.Infinite}</span>
          <b>⚠ Backlash</b>
          <span>{KEYWORD_TEXT.Backlash}</span>
          <b>Δ Entropy</b>
          <span>{KEYWORD_TEXT.Entropy}</span>
          <b>⟐ Encode</b>
          <span>{KEYWORD_TEXT.Encode}</span>
          <b>⟐ Decode</b>
          <span>{KEYWORD_TEXT.Decode}</span>
          <b>Haste</b>
          <span>{KEYWORD_TEXT.Haste}</span>
          <b>Defender</b>
          <span>{KEYWORD_TEXT.Defender}</span>
          <b>Phase</b>
          <span>{KEYWORD_TEXT.Phase}</span>
          <b>Vigilance</b>
          <span>{KEYWORD_TEXT.Vigilance}</span>
          <b>Sharp</b>
          <span>{KEYWORD_TEXT.Sharp}</span>
        </div>

        <div className="eyebrow" style={{ marginTop: 22, marginBottom: 10 }}>
          The five fields
        </div>
        <div className="field-legend">
          {FIELDS.map((f) => (
            <div key={f} className="legend-chip">
              <span className="sym" style={{ color: FIELD_META[f].color }}>
                {FIELD_META[f].symbol}
              </span>
              <span>
                <span className="who">{f}</span>
                <span className="what"> — {FIELD_META[f].identity}</span>
              </span>
            </div>
          ))}
        </div>

        <div className="modal-actions">
          <button className="primary-btn" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  )
}
