import {station,lodge,seaside,lighthouse} from './architecture.js'
import {botany} from './botany.js'
import {shoreProps} from './shoreProps.js'
import {hillProps} from './woodlandProps.js'

// Width, space above the foot point, space below. The depth renderer and
// pointer tests consume these same images, including the open spaces.
const island={
 jettyRail:[912,86,25],fishstall:[226,179,20],fruitbar:[226,179,20],skiff:[285,116,20],
 nets:[226,153,18],beadtable:[172,108,18],cafe:[207,121,23],coconuts:[122,72,18],
 beachbasket:[104,91,21],swing:[247,213,23],swingCord:[144,144,0],swingBoard:[120,28,12],hammock:[343,164,21]
}
const plants={
 palm:[372,359,27],birch:[285,344,24],bamboo:[352,340,29],nest:[345,320,33],
 hibiscus:[161,93,21],shoots:[97,84,18]
}
const hills={
 ropeBridge:[124,235,18],bell:[126,154,17],scope:[129,142,20],vane:[153,186,21],
 luggage:[152,101,22],logs:[173,111,19],hive:[143,127,15],honey:[98,72,18],roaster:[195,117,27],
 herbs:[157,147,21],teatray:[135,108,16],mosslog:[201,111,19],driftwood:[204,82,17],fishing:[272,192,23],
 cones:[94,54,18],pail:[97,91,19],shishi:[166,149,16]
}
export const propSize={...island,...plants,...hills,
 station:[425,304,38],loghouse:[423,310,38],seahouse:[433,300,38],beacon:[550,484,41]}
export const plantVariants={palm:11,birch:8,bamboo:5,hibiscus:6,shoots:4}
export function drawProp(c,type,v,seed,season,hang){
 if(type==='station')return station(c,v,seed,season,hang)
 if(type==='loghouse')return lodge(c,v,seed,season,hang)
 if(type==='seahouse')return seaside(c,v,seed,season,hang)
 if(type==='beacon')return lighthouse(c,seed,season)
 if(plants[type])return botany(c,type,v,seed,season)
 if(island[type])return shoreProps(c,type,v,seed,season,hang)
 if(hills[type])return hillProps(c,type,v,seed,season,hang)
}
