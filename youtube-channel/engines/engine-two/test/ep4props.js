// Ep4 new-assets preview: night hallway (Gus with torch, Ghost Nev in the mask), Echo Box close-up, award stage on the
// field with the crowd in the bleachers, Ty + Rex gossiping in the cafeteria.
import { setupScene } from '../scene.js';
import { STAND, G, idle, applyPose, withArms } from '../anim.js';
import { EXPR } from '../rig.js';
import { ghostMask, echoBox, flashlight, awardStage, nightMode } from '../props.js';
const SC = window.SC;
const P = { night: { loc: 'hallway', cast: ['nev', 'gus'], crowd: null }, box: { loc: 'classroom', cast: ['nev', 'jake'], crowd: null },
  stage: { loc: 'schoolyard', cast: ['rex', 'judge', 'nev', 'jake'], crowd: 'game', focus: 'bleachers' }, gossip: { loc: 'cafeteria', cast: ['ty', 'rex', 'jake'], crowd: 'lunch' } }[SC];
const S0 = setupScene({ loc: P.loc, cast: P.cast, crowd: P.crowd }); const { V, cast: C, scene, st } = S0;
let draw;
if (SC === 'night') { nightMode(st, scene); ghostMask(C.nev); const fl = flashlight(scene);
  draw = () => { const NP = V(-4.2, 0, -.6), GP = V(1.8, 0, .2);
    applyPose(C.nev, idle(STAND(), 1, 1, .4), { pos: NP, yaw: 1.2, look: V(1.8, 1.7, .2) }); C.nev.setFace({ expr: EXPR.neutral });
    applyPose(C.gus, withArms(idle(STAND(), 1, 3, 1), null, { ...G.point(-1), shape: 'fist' }), { pos: GP, yaw: -1.35, look: V(-4.2, 1.6, -.6) }); C.gus.setFace({ expr: EXPR.fear });
    const hand = C.gus.B.handR.getWorldPosition(V(0, 0, 0)); fl.aim(hand.add(V(0, .05, 0)), V(-4.2, 1.5, -.6));
    S0.look(V(3.6, 1.6, 2.6), V(-2, 1.35, -.6), 40); }; }
if (SC === 'box') { const bx = echoBox(); bx.position.set(2.6, .79, -2.0); bx.rotation.y = -.5; scene.add(bx); bx.setLed(true);
  draw = () => { applyPose(C.nev, withArms(idle(STAND(), 1, 1, 1), null, G.talkLow(-1)), { pos: V(1.5, 0, -1.3), yaw: .9, look: V(2.6, .9, -2) }); C.nev.setFace({ expr: EXPR.happy, gaze: C.nev.gazeAt(V(2.6, .9, -2)) });
    applyPose(C.jake, idle(STAND(), 1, 4, 1), { pos: V(3.6, 0, -1.0), yaw: -1.6, look: V(2.6, .9, -2) }); C.jake.setFace({ expr: EXPR.shock, gaze: C.jake.gazeAt(V(2.6, .9, -2)) });
    S0.look(V(2.9, 1.25, -.6), V(2.55, .9, -2.0), 32); }; }
if (SC === 'stage') { const B = S0.zones.bleachers, Z = B.clone().add(V(0, 0, -7)), stg = awardStage(scene, Z, { yaw: 0 }); const bx = echoBox(); bx.position.copy(stg.boxSpot); scene.add(bx);
  (await import('../locations.js')).LOCATIONS.schoolyard.light(st, scene, Z.clone().add(V(0, 0, 3)));
  draw = () => { const top = V(Z.x, .6, Z.z);   // stage front faces +z = the bleachers
    applyPose(C.rex, idle(STAND(), 1, 2, 1), { pos: top.clone().add(V(.2, 0, .3)), yaw: 0, look: V(Z.x, 2, Z.z + 8) }); C.rex.setFace({ expr: EXPR.smug });
    applyPose(C.judge, withArms(idle(STAND(), 1, 5, 1), null, G.talkLow(-1)), { pos: top.clone().add(V(-1.6, 0, .1)), yaw: .25, look: V(Z.x, 2, Z.z + 8) }); C.judge.setFace({ expr: EXPR.happy });
    applyPose(C.nev, idle(STAND(), 1, 1, 1), { pos: V(Z.x + 4.6, 0, Z.z + 3.2), yaw: -1.0, look: top.clone().add(V(0, 1.6, 0)) }); C.nev.setFace({ expr: EXPR.think });
    applyPose(C.jake, idle(STAND(), 1, 4, 1), { pos: V(Z.x + 4.4, 0, Z.z + 4.6), yaw: -1.6, look: top.clone().add(V(0, 1.6, 0)) }); C.jake.setFace({ expr: EXPR.smug });
    S0.look(V(Z.x + 13, 3.0, Z.z + 3.6), V(Z.x - 1, 1.5, Z.z + 3.4), 50); }; }
if (SC === 'gossip') { const A = S0.zones.aisle;
  draw = () => { applyPose(C.ty, withArms(idle(STAND(), 1, 6, 1), G.talkHigh(1), null), { pos: A.clone().add(V(-.7, 0, 0)), yaw: .8, look: V(.6, 1.6, 2.5) }); C.ty.setFace({ expr: EXPR.happy });
    applyPose(C.rex, withArms(idle(STAND(), 1, 2, 1), G.cross(1), G.cross(-1)), { pos: A.clone().add(V(.25, 0, -.5)), yaw: .2, look: V(0, 1.6, 3) }); C.rex.setFace({ expr: EXPR.smug });
    applyPose(C.jake, idle(STAND(), 1, 4, 1), { pos: A.clone().add(V(1.1, 0, .2)), yaw: -.9, look: A.clone().add(V(-.7, 1.5, 0)) }); C.jake.setFace({ expr: EXPR.angry });
    S0.look(A.clone().add(V(.3, 1.75, 3.6)), A.clone().add(V(.1, 1.2, -.4)), 40); }; }
window.shot = () => { draw(); return S0.render(.92, 2); };
window.ready = true;
