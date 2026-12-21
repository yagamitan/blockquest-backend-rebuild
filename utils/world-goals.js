export const goalDefinitions=[
 {id:"first",name:"First Expedition",title:"Trail Initiate",target:1,mode:"all",art:0},
 {id:"daily",name:"Daily Patrol",title:"Daily Pathfinder",target:3,mode:"all",daily:true,art:1},
 {id:"dungeon",name:"Archive Explorer",title:"Archive Keeper",target:3,mode:"dungeon",art:7},
 {id:"boss",name:"Dragon Slayer",title:"Consensus Slayer",target:1,mode:"boss",art:5},
 {id:"story",name:"Signal Investigator",title:"Signal Seeker",target:1,mode:"story",art:3},
 {id:"veteran",name:"Seasoned Explorer",title:"Chainbound Veteran",target:10,mode:"all",art:6}
];
export function calculateGoals(totals){
 return goalDefinitions.map(g=>{
  const count=g.daily?totals.today:g.mode==="all"?totals.all:totals[g.mode];
  return {...g,progress:Math.min(g.target,count||0),unlocked:(count||0)>=g.target};
 });
}
