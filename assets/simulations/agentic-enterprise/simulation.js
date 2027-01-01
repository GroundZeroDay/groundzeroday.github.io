/* GZD Agentic Enterprise — presentation, navigation, zoom and embed sizing. */
(function () {
  'use strict';
  const root = document.getElementById('gzd-office');
  const data = window.GZD_SCENARIOS;
  if (!root || !data) return;
  const get = id => document.getElementById('go-' + id);
  const {scenarios, order, overview, overviewLanes, lensLabels} = data;
  const configs = Object.fromEntries(Object.entries(scenarios).map(([key, value]) => [key, value.defaults.slice()]));
  const nodes = Array.from(root.querySelectorAll('.node'));
  const nodeMap = new Map(nodes.map(el => [el.dataset.node, el]));
  const tabs = Array.from(root.querySelectorAll('[data-scene]'));
  const controls = Array.from(root.querySelectorAll('[data-control]'));
  const marks = Array.from(root.querySelectorAll('.stepbar i'));
  const stage=get('stage'), viewport=get('viewport'), canvas=get('canvas'), wire=get('wire');
  const ns='http://www.w3.org/2000/svg';
  const states={normal:['#b16b36','Completed operation'],risk:['#b94d43','Risky activity'],suspicious:['#ae7724','Suspicious activity'],blocked:['#39765b','Denied at policy gate'],held:['#ae7724','Approval pending'],observed:['#527b9d','Evidence / investigation'],alert:['#b14d56','SOC alert'],response:['#397b7a','SOC response'],inactive:['#78838a','Not executed']};
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let scene='injection', step=0, event=null, timer=null, overviewPaused=reduceMotion.matches;
  let zoom=1, baseWidth=0, baseHeight=0, resizeQueued=false, drag=null;
  const svg=(tag,attrs,parent)=>{const el=document.createElementNS(ns,tag);for(const [key,value] of Object.entries(attrs))el.setAttribute(key,String(value));if(parent)parent.appendChild(el);return el;};
  const set=(id,value)=>{get(id).textContent=value;};
  const clear=el=>{while(el.firstChild)el.removeChild(el.firstChild);};
  const setDiscussion=d=>{for(const key of ['mitigate','alert','monitor','respond'])set(key,d[key]);};
  const resetNodes=()=>nodes.forEach(n=>{for(const tag of ['active',...Object.keys(states)])n.classList.remove(tag);});
  function center(id){const n=nodeMap.get(id), box=n.querySelector('.glyph').getBoundingClientRect(), ground=stage.getBoundingClientRect();return [(box.left+box.width/2-ground.left)/zoom,(box.top+box.height/2-ground.top)/zoom,Math.max(box.width,box.height)/(2*zoom)+4];}
  // Score curves in stage coordinates so zoom never changes the routing.
  function obstacles(){
    const ground=stage.getBoundingClientRect(), boxes=[];
    nodes.forEach(n=>['.glyph','.name'].forEach(sel=>{
      const el=n.querySelector(sel); if(!el)return;
      const r=el.getBoundingClientRect(),x=(r.left-ground.left)/zoom,y=(r.top-ground.top)/zoom;
      boxes.push([x-6,y-6,x+r.width/zoom+6,y+r.height/zoom+6,sel==='.glyph'?n.dataset.node:null]);
    }));
    return boxes;
  }
  function beam(from,to,boxes,bias){
    const a=center(from),b=center(to),dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;
    let best=Infinity,chosen;
    function port(v,c){
      const x=c[0]-v[0],y=c[1]-v[1],r=Math.min(.63,(v[2]+1)/Math.max(Math.abs(x),Math.abs(y),1));
      return [v[0]+x*r,v[1]+y*r];
    }
    for(const bend of [bias,-bias,0,52,-52,85,-85,126,-126,180,-180,250,-250,340,-340]){
      const c=[(a[0]+b[0])/2-dy/len*bend,(a[1]+b[1])/2+dx/len*bend];
      const s=port(a,c),e=port(b,c);
      let cost=Math.abs(bend-bias)*.2;
      for(let i=0;i<=48;i++){
        const t=i/48,u=1-t,x=u*u*s[0]+2*u*t*c[0]+t*t*e[0],y=u*u*s[1]+2*u*t*c[1]+t*t*e[1];
        if(x<9||x>baseWidth-9||y<9||y>baseHeight-9)cost+=300;
        for(const [l,top,r,bot,id] of boxes)if(id!==from&&id!==to&&x>l&&x<r&&y>top&&y<bot)cost+=id?60:25;
      }
      if(cost<best){best=cost;chosen='M'+s+' Q'+c+' '+e;}
      if(!cost)break;
    }
    return chosen;
  }
  function drawRoutes(){
    if(!baseWidth||!baseHeight)return;
    const root=get('routes'),overview=scene==='overview',boxes=obstacles();
    wire.setAttribute('viewBox','0 0 '+baseWidth+' '+baseHeight);
    clear(root);clear(get('defs'));
    wire.setAttribute('class','wire'+(overview&&overviewPaused?' paused':''));
    function light(from,to,color,id,bias,type){
      const d=beam(from,to,boxes,bias),off=type==='inactive',blocked=type==='blocked',held=type==='held',stopped=blocked||held;
      const group=overview?svg('g',{},root):root;
      // A single uninterrupted trace. A short, same-hue pulse travels over it.
      // Dashed paths indicate blocked or inactive actions, and never carry a pulse.
      const width=overview?2.6:4.2;
      function line(w,stroke,attrs={}){
        return svg('path',{d,fill:'none',stroke,'stroke-width':w,'stroke-linecap':'round',...attrs},group);
      }
      if(off){line(2.4,'#78838a',{'stroke-dasharray':'4 7'});return;}
      const m=svg('marker',{id,markerWidth:overview?7:10,markerHeight:overview?9:12,refX:14,refY:9,orient:'auto',markerUnits:'userSpaceOnUse',viewBox:'0 0 16 18',overflow:'visible'},get('defs'));
      svg('path',{d:blocked?'M10 2H14V16H10Z':held?'M6 2H9V16H6ZM12 2H15V16H12Z':'M2 2L15 9L2 16L5 9Z',fill:color},m);
      line(width,color,stopped?{'stroke-dasharray':'6 5'}:{});
      if(!stopped){
        const pulseColors={
          '#b16b36':'#edac63','#b94d43':'#f47e69','#ae7724':'#f2bd58',
          '#527b9d':'#88c4ef','#b14d56':'#f37c8b','#397b7a':'#85d0c3',
          '#577e7b':'#92d8cd','#667eb2':'#9ec6f9','#8d72a3':'#c4a0e5',
          '#bd8050':'#f2b479','#9a8252':'#d7b977','#5f8b74':'#90d6ae'
        };
        const phase=overview?-(bias%7)*.27:0;
        line(overview?4.4:6.0,pulseColors[color]||color,{
          pathLength:100,'stroke-dasharray':'1 99',class:'signal',
          style:'animation-delay:'+phase+'s'
        });
      }
      line(.1,'transparent',{'marker-end':'url(#'+id+')'});
    }
    if(overview)overviewLanes.forEach((lane,i)=>lane.edges.forEach(([f,t],j)=>light(f,t,lane.color,'flow-'+i+'-'+j,26+i*4,'normal')));
    else if(event)light(event.from,event.to,states[event.type][0],'current-beam',-42,event.type);
  }
  function syncZoomUI(){set('zoom-level',Math.round(zoom*100)+'%');get('zoom-out').disabled=zoom<=1.001;get('zoom-in').disabled=zoom>=2.5;viewport.classList.toggle('zoomed',zoom>1.001);}
  function applyZoom(next,anchorX=viewport.clientWidth/2,anchorY=viewport.clientHeight/2){const old=zoom;const px=(viewport.scrollLeft+anchorX)/old,py=(viewport.scrollTop+anchorY)/old;zoom=Math.max(1,Math.min(2.5,next));canvas.style.width=Math.ceil(baseWidth*zoom)+'px';canvas.style.height=Math.ceil(baseHeight*zoom)+'px';stage.style.transform=`scale(${zoom})`;syncZoomUI();viewport.scrollLeft=Math.max(0,px*zoom-anchorX);viewport.scrollTop=Math.max(0,py*zoom-anchorY);drawRoutes();}
  function measure(){resizeQueued=false;const width=viewport.clientWidth;if(width<10)return;const prior=baseWidth;const px=prior?(viewport.scrollLeft+viewport.clientWidth/2)/zoom/prior:.5;const py=baseHeight?(viewport.scrollTop+viewport.clientHeight/2)/zoom/baseHeight:.5;baseWidth=width;stage.style.width=baseWidth+'px';stage.style.height='';canvas.style.height="";baseHeight=stage.offsetHeight;stage.style.height=baseHeight+"px";viewport.style.height=baseHeight+'px';canvas.style.width=Math.ceil(baseWidth*zoom)+'px';canvas.style.height=Math.ceil(baseHeight*zoom)+'px';stage.style.transform=`scale(${zoom})`;viewport.scrollLeft=Math.max(0,px*baseWidth*zoom-viewport.clientWidth/2);viewport.scrollTop=Math.max(0,py*baseHeight*zoom-viewport.clientHeight/2);syncZoomUI();drawRoutes();reportHeight();}
  function queueMeasure(){if(!resizeQueued){resizeQueued=true;requestAnimationFrame(measure);}}
  function stopPlaying(){if(timer!==null){clearInterval(timer);timer=null;}if(scene!=='overview'){set('play','Play');get('play').setAttribute('aria-pressed','false');}}
  function showScene(key,startAt=0){if(!order.includes(key))return;stopPlaying();scene=key;step=startAt;render();}
  function moveNext(){if(scene==='overview'){showScene(order[0]);return;}const s=scenarios[scene];if(step+1<s.steps.length){step++;render();}else{showScene(order[Math.min(order.indexOf(scene)+1,order.length-1)]);}}
  function moveBack(){if(scene==='overview'){showScene('governance',scenarios.governance.steps.length-1);return;}if(step>0){step--;render();}else if(order.indexOf(scene)>0){const previous=order[order.indexOf(scene)-1];showScene(previous,scenarios[previous].steps.length-1);}}
  function togglePlay(){if(scene==='overview'){overviewPaused=!overviewPaused;render();return;}if(timer!==null){stopPlaying();return;}if(step===scenarios[scene].steps.length-1){step=0;render();}timer=setInterval(()=>{if(step+1>=scenarios[scene].steps.length){stopPlaying();return;}step++;render();if(step+1>=scenarios[scene].steps.length)stopPlaying();},5000);set('play','Pause');get('play').setAttribute('aria-pressed','true');}
  function render(){const isOverview=scene==='overview';tabs.forEach(tab=>tab.setAttribute('aria-pressed',String(tab.dataset.scene===scene)));resetNodes();get('controls').hidden=isOverview;get('lens').hidden=isOverview;get('result').hidden=isOverview;get('entity-legend').hidden=isOverview;get('overview-legend').hidden=!isOverview;get('analysis-title').textContent=isOverview?'Security architecture discussion':'Change the security posture';
    if(isOverview){event=null;set('title',overview.title);set('lane','All communications');set('counter','Enterprise overview');marks.forEach(m=>m.hidden=true);set('headline','The individual interactions become an expanded attack surface.');set('narrative',overview.narrative);set('status','Representative communication paths');set('message','These paths combine the five fictional stories. They are not live traffic or simultaneous security incidents.');set('concept',overview.concept);get('event').className='event';setDiscussion(overview.discussion);set('play',overviewPaused?'Animate paths':'Pause paths');get('play').setAttribute('aria-pressed',String(!overviewPaused));set('next','Restart story');get('back').disabled=false;set('nav-label','Compare trust boundaries across the enterprise.');
    }else{const s=scenarios[scene],c=configs[scene];event=s.steps[step](c);set('title',s.title);set('lane',event.lane);set('counter',`Step ${step+1} of ${s.steps.length}`);set('headline',event.title);set('narrative',event.narrative);set('status',event.status);set('message',event.message);set('concept',event.concept);get('event').className='event '+event.type;get('flow-state').className='flow-state '+event.type;get('flow-state').style.setProperty('--flow-color',states[event.type][0]);set('flow-label',states[event.type][1]);for(const k of lensLabels)set('lens-'+k,event.lens[k]);[event.from,event.to].forEach(id=>{const n=nodeMap.get(id);n.classList.add('active');if(event.type!=='normal')n.classList.add(event.type);});marks.forEach((m,i)=>{m.hidden=i>=s.steps.length;m.classList.toggle('done',i<=step);});controls.forEach((el,i)=>{el.checked=c[i];set('control-'+i,s.controls[i]);});const out=s.outcome(c);set('outcome',out[0]);get('outcome').className=out[1]==='protected'?'ok':out[1]==='limited'?'limited':'risk';set('visibility',c[2]?'Relevant activity available':'Visibility gap');get('visibility').className=c[2]?'ok':'risk';setDiscussion(s.discussion);set('play',timer===null?'Play':'Pause');get('play').setAttribute('aria-pressed',String(timer!==null));get('back').disabled=step===0&&scene===order[0];set('next',step===s.steps.length-1?'Next scenario →':'Next step →');set('nav-label','Follow the interaction one step at a time.');}
    drawRoutes();reportHeight();
  }
  // Zoom the scene only; the story remains normal-sized. Touch users can pan via native scrolling.
  get('zoom-out').addEventListener('click',()=>applyZoom(zoom-.25));get('zoom-in').addEventListener('click',()=>applyZoom(zoom+.25));get('fit').addEventListener('click',()=>{applyZoom(1);viewport.scrollTop=0;viewport.scrollLeft=0;});
  viewport.addEventListener('keydown',e=>{if(e.key==='+'||e.key==='='){e.preventDefault();applyZoom(zoom+.25);}else if(e.key==='-'){e.preventDefault();applyZoom(zoom-.25);}else if(e.key==='0'){e.preventDefault();applyZoom(1);}});
  viewport.addEventListener('pointerdown',e=>{if(zoom<=1.001||e.pointerType!=='mouse'||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,l:viewport.scrollLeft,t:viewport.scrollTop};viewport.setPointerCapture(e.pointerId);viewport.classList.add('dragging');e.preventDefault();});
  viewport.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;viewport.scrollLeft=drag.l-(e.clientX-drag.x);viewport.scrollTop=drag.t-(e.clientY-drag.y);});
  const endDrag=()=>{drag=null;viewport.classList.remove('dragging');};viewport.addEventListener('pointerup',endDrag);viewport.addEventListener('pointercancel',endDrag);viewport.addEventListener('lostpointercapture',endDrag);
  tabs.forEach(tab=>tab.addEventListener('click',()=>showScene(tab.dataset.scene)));controls.forEach((el,i)=>el.addEventListener('change',()=>{if(scene==='overview')return;configs[scene][i]=el.checked;render();}));get('next').addEventListener('click',()=>{stopPlaying();moveNext();});get('back').addEventListener('click',()=>{stopPlaying();moveBack();});get('play').addEventListener('click',togglePlay);
  overviewLanes.forEach(lane=>{const item=document.createElement('span'), swatch=document.createElement('i');swatch.style.setProperty('--lane-color',lane.color);item.appendChild(swatch);item.append(document.createTextNode(lane.label));get('overview-legend').appendChild(item);});
  // Resize only when the embed is on this same origin. The parent verifies origin and frame source.
  let lastHeight=0;
  function reportHeight(){if(window.parent===window||location.origin==='null')return;const height=Math.ceil(root.getBoundingClientRect().height);if(height>0&&Math.abs(height-lastHeight)>1){lastHeight=height;window.parent.postMessage({type:'gzd-agentic-enterprise:resize',height},location.origin);}}
  window.addEventListener('resize',queueMeasure);if(typeof ResizeObserver==='function'){new ResizeObserver(()=>{if(Math.abs(viewport.clientWidth-baseWidth)>1)queueMeasure();}).observe(viewport);new ResizeObserver(reportHeight).observe(root);}reduceMotion.addEventListener?.('change',()=>{if(reduceMotion.matches)overviewPaused=true;render();});
  render();queueMeasure();
})();
