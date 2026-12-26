/**
 * Hand-off between the Preloader and the hero (desktop or mobile), so the two play as one
 * continuous move: on desktop the name glides onto the hero wordmark, on phones an aperture opens.
 *
 * ready    — hero:      the portrait can be drawn (or never will be, if WebGL failed)
 * revealed — preloader: the aperture is opening
 * settled  — hero:      the intro has landed; heavy work may run again
 *
 * Pages that render the hero without a Preloader (e.g. /transmission) never claim the reveal,
 * so the hero plays its intro as soon as it is ready.
 */
/** How long the desktop name takes to glide from the preloader to the hero. */
export const NAME_GLIDE_S = 1;

type Listener = () => void;

function signal() {
  let on = false;
  const listeners = new Set<Listener>();
  return {
    set(value: boolean) {
      on = value;
      if (!on) return;
      const pending = [...listeners];
      listeners.clear();
      pending.forEach((fn) => fn());
    },
    /** Runs fn once the signal is on, immediately if it already is. Returns an unsubscribe. */
    when(fn: Listener) {
      if (on) {
        fn();
        return () => {};
      }
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
  };
}

const ready = signal();
const revealed = signal();
const settled = signal();
let claimed = false;

/** Preloader: take control of when the hero is revealed. Returns a release function. */
export function claimHeroReveal() {
  claimed = true;
  revealed.set(false);
  settled.set(false);
  return () => {
    claimed = false;
  };
}

export const startHeroReveal = () => revealed.set(true);
export const onHeroReveal = (fn: Listener) => {
  if (claimed) return revealed.when(fn);
  fn();
  return () => {};
};

export const setHeroReady = ready.set;
export const onHeroReady = ready.when;

export const setHeroSettled = settled.set;
export const onHeroSettled = settled.when;
