// Canonical seconds are shared by the two fixed choreography films and their sound.
export const key = {
  exploded_view: 1.58, separated: 3.56, reassemble: 4.91, cutaway: 5.37,
  assembled: 6.67, press: 6.92, switch_pressed: 8.58, release: 10.55, returned: 11.68,
}
export const buds = {
  light: 0.22, reveal: 1.76, wipe: 4.66, orbit: 5.03, case_rise: 7.52,
  left_snap: 10.53, charge: 10.6, right_snap: 10.89, close: 11.61, lid_shut: 12.88,
}
export function score(duration, cues, reference = 1) {
  const events = Object.fromEntries(Object.entries(cues).map(([id, t]) => [id, +(t * duration / reference).toFixed(7)]))
  return { duration, events }
}
export function routeScore({ duration, legs }) {
  const events = { origin: 0 }
  legs.forEach(({start, end}, i) => {
    events['depart_' + (i + 1)] = start
    events[i === legs.length - 1 ? 'arrival' : 'stop_' + (i + 1)] = end
  })
  return { duration, events }
}
