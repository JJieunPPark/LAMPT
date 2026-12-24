export const motion = {
 speed: 0.5,        // global playback rate
 hoverMs: 180,     // independent of transition speed
 menuMs: 130,
 followMs: 0,      // zero tracks the latest pointer position directly
 interval: 0.095,   // seconds on the animation timeline
 rippleRate: 1      // relative to global speed
}
export const seconds = (base:number)=>base/motion.speed

