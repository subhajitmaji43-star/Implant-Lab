// Implant Lab level data & shared constants.
// MCQ content is kept in js/main.js debriefs (mirrored in data/mcqs.json)
// because fetch() of JSON is blocked on file:// in some browsers; this keeps
// the game working both from GitHub Pages and by opening index.html locally.
const JOINT_Y=488, FRACTURE_Y=408;
const L2={holes:[{x:150,y:470},{x:188,y:478}],ideals:[{x:196,y:356},{x:232,y:364}]};
// L2 fracture line from (118,402) to (238,352): perpendicular direction is up-right, about +25deg from vertical
const LEVEL1={holes:[{x:148,y:424},{x:194,y:436},{x:240,y:436},{x:286,y:424}],
ideals:[{x:132,y:466},{x:184,y:474},{x:242,y:474},{x:298,y:466}]};
