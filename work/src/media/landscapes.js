import {people, places} from '../simulation/data.js'
import {createWorld} from '../render/world.js'

// Postcard poses live only for the frame being photographed.
window.landscape = ({x, y, zoom, overview, daylight = 1, age}) => {
  const actors = people.map(p => ({...p, state: 'idle', action: '', dir: 1}))
  if (age === undefined) {
    const poses = [[0,3796,758],[1,3630,1143],[3,3506,1647],[6,4484,1894],
      [11,3990,1990],[13,4158,1083]]
    for (const [i, px, py] of poses) Object.assign(actors[i], {x: px, y: py})
  }
  const scene = createWorld(document.querySelector('canvas'), {
    life: {actors}, hero: () => actors[0], points: places, effects: [],
    sky: {kind: 'clear', daylight, hour: daylight > 0.5 ? 11 : 2, dusk: 0},
    settings: {zoom, marker: false, speech: false},
    view: overview ? null : {x, y},
    farm: age === undefined ? null : {sprite: id => id + ':' + age}
  })
  for (let i = 0; i < 3; i++) scene.draw(1 / 30, 1000 + i * 33.3)
}
