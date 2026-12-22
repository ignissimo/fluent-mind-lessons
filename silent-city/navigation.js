(function (global) {
  'use strict';
  const WIDTH = 1000, HEIGHT = 800;
  const nodes = {
    arrivals: {x:140,y:650,label:'House of Arrivals'},
    steps: {x:140,y:550,label:'White Steps'},
    bench: {x:60,y:550,label:'Quiet Bench',note:'The path ends at a bench. You can rest, but you will need to turn back.'},
    westSquare: {x:140,y:450,label:'West Square'},
    lowLane: {x:260,y:550,label:'Lower Canal Lane'},
    mirrorCorner: {x:260,y:450,label:'Mirror Tower Corner'},
    gardenJunction: {x:140,y:350,label:'Garden Junction'},
    garden: {x:60,y:350,label:'Garden Gate',note:'This is the garden entrance, not Ivo’s school. The little path ends here.'},
    arch: {x:140,y:250,label:'Flower Arch'},
    upperLane: {x:260,y:250,label:'Upper Canal Lane'},
    canalCorner: {x:260,y:350,label:'Canal Corner'},
    oldBridge: {x:390,y:350,label:'Old Bridge — closed',note:'The Old Bridge is closed for repairs. You will need another crossing.'},
    northBend: {x:260,y:150,label:'North Bend'},
    northWest: {x:390,y:150,label:'North Bridge — west bank'},
    northEast: {x:550,y:150,label:'North Bridge — east bank'},
    clockCourt: {x:650,y:150,label:'Clock Court',note:'A quiet courtyard, but no way through to the school. Turn back and try the lower lane.'},
    southWest: {x:390,y:550,label:'Market Bridge — west bank'},
    southEast: {x:550,y:550,label:'Market Bridge — east bank'},
    quay: {x:650,y:550,label:'South Quay'},
    arcade: {x:650,y:450,label:'Blue Arcade'},
    eastLane: {x:550,y:450,label:'Lower East Lane'},
    eastCorner: {x:550,y:350,label:'Old Bridge — east bank'},
    northLane: {x:550,y:250,label:'North Lane'},
    fountainWest: {x:650,y:250,label:'Fountain Square — northwest'},
    fountainSouth: {x:650,y:350,label:'Fountain Square — southwest'},
    fountainEast: {x:780,y:350,label:'Fountain Square — southeast'},
    schoolTurn: {x:780,y:250,label:'School Lane Junction'},
    schoolLane: {x:780,y:150,label:'School Lane'},
    school: {x:900,y:150,label:'Ivo’s Newcomers’ School',note:'You have reached Ivo’s school. Explain your route, then go inside.'},
    overlook: {x:900,y:350,label:'Canal Overlook',note:'A beautiful view, but a dead end. What will you do next?'},
    eastArcade: {x:780,y:450,label:'East Arcade Corner'},
    lowerArcade: {x:780,y:550,label:'Lower Arcade Corner'},
    marketCorner: {x:900,y:450,label:'Market Corner'},
    market: {x:900,y:550,label:'Market Stalls',note:'These are the market stalls. Ivo’s school is farther north.'}
  };
  const edges = [
    ['arrivals','steps'],['steps','bench'],['steps','westSquare'],['steps','lowLane'],
    ['westSquare','mirrorCorner'],['westSquare','gardenJunction'],['lowLane','mirrorCorner'],
    ['gardenJunction','garden'],['gardenJunction','arch'],['gardenJunction','canalCorner'],
    ['arch','upperLane'],['mirrorCorner','canalCorner'],['canalCorner','upperLane'],['canalCorner','oldBridge'],
    ['upperLane','northBend'],['northBend','northWest'],['northWest','northEast'],
    ['northEast','clockCourt'],['northEast','northLane'],
    ['lowLane','southWest'],['southWest','southEast'],['southEast','quay'],
    ['quay','arcade'],['arcade','eastLane'],['eastLane','eastCorner'],['eastCorner','northLane'],
    ['northLane','fountainWest'],['fountainWest','fountainSouth'],['fountainWest','schoolTurn'],
    ['fountainSouth','eastCorner'],['fountainSouth','fountainEast'],['fountainEast','schoolTurn'],
    ['schoolTurn','schoolLane'],['schoolLane','school'],['fountainEast','overlook'],
    ['arcade','eastArcade'],['eastArcade','fountainEast'],['eastArcade','lowerArcade'],
    ['lowerArcade','quay'],['eastArcade','marketCorner'],['marketCorner','market']
  ];
  const order = ['north','east','south','west'];
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function neighbours(id) { return edges.flatMap(([a,b]) => a===id?[b]:b===id?[a]:[]); }
  function createState(saved) {
    const position = saved && nodes[saved.position] ? saved.position : 'arrivals';
    return {
      position,
      facing: saved && order.includes(saved.facing) ? saved.facing : 'north',
      trail: saved && Array.isArray(saved.trail) ? saved.trail.filter(id => nodes[id]).slice(-100) : [position],
      moves: saved && Number.isInteger(saved.moves) && saved.moves >= 0 ? saved.moves : 0
    };
  }
  function direction(from, to) {
    const a=nodes[from], b=nodes[to];
    if (!a || !b) return null;
    return b.x>a.x?'east':b.x<a.x?'west':b.y>a.y?'south':'north';
  }
  function canMove(state, to) { return !!state && neighbours(state.position).includes(to); }
  function move(saved, to) {
    const state=createState(saved);
    if (!canMove(state,to)) return null;
    return {position:to,facing:direction(state.position,to),trail:[...state.trail,to].slice(-100),moves:state.moves+1};
  }
  function isAtSchool(state) { return !!state && state.position==='school'; }
  function pointList(ids) { return ids.filter(id=>nodes[id]).map(id=>nodes[id].x+','+nodes[id].y).join(' '); }
  function baseMap() {
    const roads=edges.map(([a,b])=>`M${nodes[a].x} ${nodes[a].y}L${nodes[b].x} ${nodes[b].y}`).join(' ');
    return `<rect width="1000" height="800" rx="20" fill="#f9f7ed"/>
      <rect x="16" y="16" width="968" height="768" rx="14" fill="none" stroke="#d1d9c9" stroke-width="2"/>
      <text x="40" y="53" font-family="Georgia,serif" font-size="29" fill="#294a50">QUIETERRA</text>
      <text x="40" y="79" font-size="16" fill="#5f736e">The winding canal quarter · find Ivo’s school</text>
      <rect x="430" y="95" width="80" height="650" fill="#b1deda"/>
      <path d="M435 220q16-9 32 0t38 0M435 280q16-9 32 0t38 0M435 420q16-9 32 0t38 0M435 480q16-9 32 0t38 0M435 630q16-9 32 0t38 0M435 690q16-9 32 0t38 0" fill="none" stroke="#e9faf5" stroke-width="3"/>
      <path d="${roads}" stroke="#d4c9ad" stroke-width="28" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${roads}" stroke="#eee4cd" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <g fill="#fffdf6" stroke="#8aada8" stroke-width="2"><rect x="419" y="135" width="103" height="30" rx="3"/><rect x="419" y="535" width="103" height="30" rx="3"/></g>
      <path d="M431 138v24m17-24v24m17-24v24m17-24v24m17-24v24m-68 376v24m17-24v24m17-24v24m17-24v24m17-24v24" stroke="#c8d6cc"/>
      <path d="M390 350h160" stroke="#d4c9ad" stroke-width="17" stroke-dasharray="9 9"/>
      <path d="M448 333l40 34m0-34-40 34" stroke="#b96a53" stroke-width="7" stroke-linecap="round"/>
      <g fill="#466c68" font-size="15" text-anchor="middle"><text x="470" y="193">North Bridge</text><text x="470" y="592">Market Bridge</text><text x="470" y="394">Old Bridge · closed</text></g>
      <g fill="#fffef8" stroke="#b2c2ae" stroke-width="2"><rect x="35" y="690" width="220" height="66" rx="10"/><rect x="35" y="125" width="152" height="78" rx="32" fill="#e7f0e1"/><rect x="286" y="408" width="107" height="72" rx="9"/><rect x="830" y="607" width="135" height="70" rx="9" fill="#f0e8d8"/><rect x="841" y="86" width="130" height="42" rx="10" stroke="#398270" stroke-width="3"/></g>
      <path d="M45 146h132m-110 42v-40m28 40v-44m28 44v-44m28 44v-40" stroke="#b0c9b8"/>
      <g fill="#294a50" font-size="16" text-anchor="middle"><text x="145" y="729">House of Arrivals</text><text x="111" y="176">Glass Garden</text><text x="339" y="438">Mirror</text><text x="339" y="460">Tower</text><text x="897" y="649">Market stalls</text><text x="906" y="113">IVO · SCHOOL</text><text x="650" y="116">Clock Court</text></g>
      <circle cx="715" cy="300" r="26" fill="#abcfd0" stroke="#fffdf7" stroke-width="8"/><circle cx="715" cy="300" r="7" fill="#f4ffff"/>
      <text x="715" y="290" text-anchor="middle" font-size="13" fill="#294a50" dy="-32">Fountain</text>
      <g fill="#dce8d2" stroke="#b4c89f"><circle cx="337" cy="640" r="22"/><circle cx="340" cy="575" r="18"/><circle cx="622" cy="657" r="26"/><circle cx="711" cy="625" r="19"/><circle cx="856" cy="235" r="18"/><circle cx="909" cy="267" r="23"/></g>
      <text x="64" y="589" font-size="14" fill="#61746e" text-anchor="middle">Bench</text>
      <text x="864" y="386" font-size="14" fill="#61746e">Overlook</text>
      <text x="169" y="658" font-size="15" fill="#8b521d">START</text>
      <text x="915" y="184" font-size="14" fill="#2f7566">GOAL</text>
      <g transform="translate(908 720)" fill="#486b68"><path d="M0-26v45m-21-21h42" stroke="#486b68" stroke-width="2"/><path d="m0-26-5 12h10Z"/><text x="0" y="-33" text-anchor="middle" font-size="15">N</text><text x="30" y="3" font-size="13">E</text><text x="-35" y="3" font-size="13">W</text><text x="0" y="38" text-anchor="middle" font-size="13">S</text></g>`;
  }
  function svgMap(saved, interactive) {
    const state=createState(saved), current=nodes[state.position], near=neighbours(state.position);
    const intersections=Object.entries(nodes).map(([id,n])=>{
      const available=near.includes(id), here=id===state.position;
      const attrs=interactive?`data-node="${id}" role="button" tabindex="${available?0:-1}" aria-disabled="${!available}" aria-label="${escape((available?'Move '+direction(state.position,id)+' to ':'')+n.label)}"`:'';
      return `<g ${attrs} class="nav-junction ${available?'nav-available':''}"><circle cx="${n.x}" cy="${n.y}" r="23" fill="transparent"/><circle cx="${n.x}" cy="${n.y}" r="${id==='school'?12:available?10:5}" fill="${id==='school'?'#398270':available?'#f1fff5':'#b9b18f'}" stroke="${available?'#548e7c':id==='school'?'#fff':'#f9f7ed'}" stroke-width="${available?3:2}"/>${here?'':id==='school'?`<path d="M895 146l4 4 7-8" fill="none" stroke="#fff" stroke-width="2"/>`:''}</g>`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" class="nav-svg" aria-labelledby="nav-map-title nav-map-description" style="font-family:system-ui,sans-serif"><title id="nav-map-title">Quieterra walking map</title><desc id="nav-map-description">A winding street network with two open bridges, loops and dead ends. The House of Arrivals is in the southwest. Ivo’s school is in the northeast. The central Old Bridge is closed. Green-ringed junctions can be reached from the current piece.</desc>${baseMap()}
      ${state.trail.length>1?`<polyline points="${pointList(state.trail)}" fill="none" stroke="#b68143" stroke-opacity=".65" stroke-width="4" stroke-dasharray="5 7" stroke-linecap="round" stroke-linejoin="round"/>`:''}
      ${intersections}
      <g data-piece="true" class="nav-piece" transform="translate(${current.x} ${current.y})" role="button" tabindex="0" aria-label="Your piece at ${escape(current.label)}. Drag to an adjoining green-ringed junction, or use the arrow keys."><circle r="18" fill="#c17a37" stroke="#fffdf8" stroke-width="4"/><circle cy="-5" r="4" fill="#fffdf8"/><path d="M-7 9q0-10 7-10t7 10Z" fill="#fffdf8"/><path d="M-5-24l5-7 5 7" fill="#a85f27" transform="rotate(${order.indexOf(state.facing)*90})"/></g>
      </svg>`;
  }
  function mount(container, saved, onChange) {
    let state=createState(saved), expanded=false, message=isAtSchool(state)?nodes.school.note:(nodes[state.position].note||'Say your next move in English, then move your piece.'), dragging=null;
    function nextIn(dir) { return neighbours(state.position).find(id=>direction(state.position,id)===dir); }
    function draw(focus) {
      const oldBoard=container.querySelector('.nav-board'), oldScroll=oldBoard?{x:oldBoard.scrollLeft,y:oldBoard.scrollTop}:null;
      const oldGame=container.querySelector('.nav-game'), oldTop=oldGame?oldGame.scrollTop:0;
      container.innerHTML=`<section class="nav-game ${expanded?'nav-expanded':''}" tabindex="0" data-nav-focus role="${expanded?'dialog':'group'}" ${expanded?'aria-modal="true"':''} aria-label="Walking to Ivo’s school"><div class="nav-top"><div><b>${escape(nodes[state.position].label)}</b><span>${state.moves} ${state.moves===1?'move':'moves'} · facing ${state.facing}</span></div><button type="button" data-nav-action="expand" aria-expanded="${expanded}">${expanded?'Close large map':'Larger map'}</button></div><p class="nav-instructions">Speak first. Drag the gold piece to a connected green-ringed junction, tap a junction, or use the arrow keys. The little arrow on your piece shows which way you are facing.</p><div class="nav-board">${svgMap(state,true)}</div><p class="nav-feedback ${isAtSchool(state)?'nav-success':''}" role="status" aria-live="polite">${escape(message)}</p><div class="nav-controls" aria-label="Move your piece">${[['north','↑ North'],['west','← West'],['south','↓ South'],['east','East →']].map(([dir,label])=>`<button type="button" data-nav-direction="${dir}" ${nextIn(dir)?'':'disabled'}>${label}</button>`).join('')}<button type="button" data-nav-action="reset">Start route again</button></div><p class="nav-legend">Green rings: one connected street away · dotted gold line: your route · red cross: closed bridge. No time limit; wrong turns do not cost learning points.</p></section>`;
      container.querySelector('.nav-game').scrollTop=oldTop;
      const board=container.querySelector('.nav-board');if(oldScroll){board.scrollLeft=oldScroll.x;board.scrollTop=oldScroll.y}
      if(focus)container.querySelector('[data-nav-focus]').focus({preventScroll:true});
    }
    function feedback(text) {message=text;const box=container.querySelector('.nav-feedback');if(box)box.textContent=text;}
    function step(to) {
      const updated=move(state,to);
      if(!updated){feedback('That junction is not directly connected. Follow one street at a time; you can cross the canal only at an open bridge.');return false}
      const turn=(order.indexOf(updated.facing)-order.indexOf(state.facing)+4)%4;
      const action=['go straight on','turn right','turn back','turn left'][turn];
      state=updated;message=nodes[to].note||`You ${action} and walk ${state.facing} to ${nodes[to].label}. Explain your next move.`;
      onChange(createState(state));draw(true);return true;
    }
    function toggleExpanded() {expanded=!expanded;draw(true);}
    function screenPoint(event,svg) {
      if(svg.createSVGPoint&&svg.getScreenCTM){const p=svg.createSVGPoint();p.x=event.clientX;p.y=event.clientY;const matrix=svg.getScreenCTM();if(matrix)return p.matrixTransform(matrix.inverse())}
      const rect=svg.getBoundingClientRect();return {x:(event.clientX-rect.left)*WIDTH/(rect.width||WIDTH),y:(event.clientY-rect.top)*HEIGHT/(rect.height||HEIGHT)};
    }
    function restorePiece() {if(dragging){const n=nodes[state.position];dragging.piece.setAttribute('transform',`translate(${n.x} ${n.y})`);dragging=null}}
    container.onclick=event=>{
      const target=event.target.closest('[data-node],[data-nav-action],[data-nav-direction]');if(!target)return;
      if(target.dataset.node){step(target.dataset.node);return}
      if(target.dataset.navDirection){const to=nextIn(target.dataset.navDirection);if(to)step(to);return}
      if(target.dataset.navAction==='expand')toggleExpanded();
      if(target.dataset.navAction==='reset'){state=createState();message='Back at the House of Arrivals. Try another route, or explain the same route more clearly.';onChange(createState(state));draw(true)}
    };
    container.onkeydown=event=>{
      if(event.key==='Escape'&&expanded){event.preventDefault();toggleExpanded();return}
      const dir={ArrowUp:'north',ArrowRight:'east',ArrowDown:'south',ArrowLeft:'west'}[event.key];
      if(dir){event.preventDefault();const to=nextIn(dir);if(to)step(to);else feedback('There is no open street in that direction. Explain another choice.');return}
      if((event.key==='Enter'||event.key===' ')&&event.target.closest('[data-node]')){event.preventDefault();step(event.target.closest('[data-node]').dataset.node)}
      if(event.key==='Tab'&&expanded){const focusable=[...container.querySelectorAll('button:not(:disabled),[data-piece],[data-node][tabindex="0"]')];const first=focusable[0],last=focusable[focusable.length-1];if(event.shiftKey&&(document.activeElement===first||document.activeElement.hasAttribute('data-nav-focus'))){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}}
    };
    container.onpointerdown=event=>{
      const piece=event.target.closest('[data-piece]');if(!piece||event.button>0)return;
      event.preventDefault();const svg=piece.closest('svg');dragging={piece,svg,pointerId:event.pointerId};
      if(svg.setPointerCapture)svg.setPointerCapture(event.pointerId);
      feedback('Drag to a green-ringed junction connected to your current position.');
    };
    container.onpointermove=event=>{
      if(!dragging||event.pointerId!==dragging.pointerId)return;
      const p=screenPoint(event,dragging.svg);dragging.piece.setAttribute('transform',`translate(${Math.max(0,Math.min(WIDTH,p.x))} ${Math.max(0,Math.min(HEIGHT,p.y))})`);
    };
    container.onpointerup=event=>{
      if(!dragging||event.pointerId!==dragging.pointerId)return;
      const drag=dragging,p=screenPoint(event,drag.svg);
      if(drag.svg.releasePointerCapture&&drag.svg.hasPointerCapture&&drag.svg.hasPointerCapture(event.pointerId))drag.svg.releasePointerCapture(event.pointerId);
      const nearest=Object.keys(nodes).sort((a,b)=>Math.hypot(nodes[a].x-p.x,nodes[a].y-p.y)-Math.hypot(nodes[b].x-p.x,nodes[b].y-p.y))[0];
      const close=Math.hypot(nodes[nearest].x-p.x,nodes[nearest].y-p.y)<=42;
      restorePiece();if(close&&nearest===state.position){feedback('Your piece is still here. Choose a connected junction.');return}
      if(close)step(nearest);else feedback('Drop the piece on a connected green-ringed junction.');
    };
    container.onpointercancel=()=>{restorePiece();feedback('Move cancelled. Your piece is still at the last junction.')};
    draw(false);
    return {getState:()=>createState(state),move:step};
  }
  global.QuieterraNavigation={nodes,edges,neighbours,createState,direction,canMove,move,isAtSchool,svgMap,mount};
})(globalThis);
