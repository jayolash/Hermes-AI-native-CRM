"use client";

/*
 * Hermes thinking (H04, H05 and H05b v2). While Hermes works, each step
 * appears as it starts. Once the answer is ready the steps fold into one
 * line, "Thought for 18s · read 50 items", and a click opens them again.
 */
import { ArrowDown01Icon, ArrowRight01Icon, Calendar04Icon, Clock01Icon, Mail01Icon, NoteIcon, UserMultiple02Icon } from "@hugeicons/core-free-icons";
import { AppLogo, Icon, MaskIcon } from "@/components/ui";
import { THOUGHTS, type StepIcon, type Thinking as ThinkingState, type ThoughtId } from "./data";

const ICONS = { calendar: Calendar04Icon, clock: Clock01Icon, note: NoteIcon, mail: Mail01Icon, people: UserMultiple02Icon } as const;

function StepGlyph({ icon }: { icon: StepIcon }) {
  return "app" in icon ? <AppLogo app={icon.app} /> : <Icon icon={ICONS[icon.icon]} />;
}

export function Thinking({ thought, state, update }: { thought: ThoughtId; state: ThinkingState; update: (p: Partial<ThinkingState>) => void }) {
  const { summary, steps } = THOUGHTS[thought];
  const working = state.step < steps.length;
  const open = state.open ?? working;
  // Only steps that have started. A stopped run keeps the ones that finished.
  const shown = steps.slice(0, state.stopped ? state.step : state.step + 1);
  return (
    <div className="hm-thinking">
      <button className={`hm-think-head${open && !working ? " open" : ""}`} aria-expanded={open} onClick={() => update({ open: !open })}>
        {state.stopped ? "Stopped" : working ? "Thinking" : summary}
        <Icon icon={open ? ArrowDown01Icon : ArrowRight01Icon} color="var(--crm-icon-muted)" />
      </button>
      {open && shown.length > 0 && (
        <div className="hm-steps" aria-live="polite">
          {shown.map((s, i) => {
            const running = i === state.step;
            return (
              <div key={s.label} className={`hm-step${running ? " running" : ""}`}>
                <span className="rail">
                  <span className="dot">{running ? <MaskIcon name="loader" size={14} color="var(--crm-icon-muted)" /> : <StepGlyph icon={s.icon} />}</span>
                </span>
                <span className="text">
                  <span className="label">{running ? s.running : s.label}</span>
                  {!running && <span className="meta">{s.meta}</span>}
                </span>
              </div>
            );
          })}
        </div>
      )}
      {state.stopped && (
        <div className="hm-stopped">
          You stopped Hermes.
          <button className="link-btn" onClick={() => update({ step: 0, stopped: false, open: undefined })}>
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
