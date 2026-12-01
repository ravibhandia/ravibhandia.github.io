/* Zdog / Canvas 2D. Depth-separated silhouettes use the same world-space joints as the studio. */
(() => {
  'use strict';
  const near={skin:'#b56b4d',shade:'#95573f',shirt:'#277266',shorts:'#283e49'};
  const far={skin:'#946e61',shade:'#826354',shirt:'#3e655d',shorts:'#46545a'};
  const between=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t});
  function rounded(points) {
    let last=between(points[points.length-1],points[0],.5);
    const out=[last];points.forEach((p,i)=>{
      const end=between(p,points[(i+1)%points.length],.5);
      out.push({bezier:[between(last,p,2/3),between(end,p,2/3),end]});last=end;
    });return out;
  }
  function create(canvas) {
    const illo=new Zdog.Illustration({element:canvas,zoom:1,dragRotate:false}),parts={};
    function paint(id,points,color,stroke,fill=false,smooth=false) {
      const path=smooth?rounded(points):points;let shape=parts[id];
      if(!shape)shape=parts[id]=new Zdog.Shape({addTo:illo,stroke,color,path,fill,closed:fill});
      else {shape.stroke=stroke;shape.color=color;shape.path=path;shape.updatePath();}
    }
    let w0=0,h0=0;
    return {draw(p,def,yaw,elev) {
      const frame=canvas.parentElement,w=frame.clientWidth,h=frame.clientHeight;if(!w||!h)return;
      illo.zoom=h/Math.max(def.height,2.72*h/w);
      if(w!==w0||h!==h0){illo.setSize(w,h);w0=w;h0=h;}
      const [cx,cy]=def.focus,sy=Math.sin(yaw),qy=Math.cos(yaw),se=Math.sin(elev),qe=Math.cos(elev);
      // z layers deliberately keep the near working limb readable against the trunk.
      function at(v,z) {return {x:qy*(v.x-cx)-sy*v.z,y:se*(sy*(v.x-cx)+qy*v.z)-qe*(v.y-cy),z};}
      function off(v,x,y,z=0){return {x:v.x+x,y:v.y+y,z:v.z+z};}
      function along(a,b,t){return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t};}
      function oval(id,c,rx,ry,color,layer,angle=0) {
        const o=at(c,layer), pts=[];
        for(let i=0;i<14;i++) {
          const t=i*2*Math.PI/14,x=rx*Math.cos(t),y=ry*Math.sin(t);
          pts.push({x:o.x+x*Math.cos(angle)-y*Math.sin(angle),y:o.y+x*Math.sin(angle)+y*Math.cos(angle),z:layer});
        }
        paint(id,pts,color,.012,true,true);
      }
      function taper(id,a,b,widths,color,layer) {
        const start=at(a,layer),end=at(b,layer),dx=end.x-start.x,dy=end.y-start.y,len=Math.hypot(dx,dy)||1;
        const nx=-dy/len,ny=dx/len;
        function edge(t,r){const c=between(start,end,t);return {x:c.x+nx*r,y:c.y+ny*r,z:layer};}
        const stations=[-.045,.09,.33,.68,.96,1.055];
        const left=stations.map((t,i)=>edge(t,widths[i]));
        const right=stations.map((t,i)=>edge(t,-widths[i])).reverse();paint(id,left.concat(right),color,.018,true,true);
      }
      const matCorners=[[-1.52,-.83],[1.48,-.83],[1.48,.83],[-1.52,.83]];
      paint('mat',matCorners.map(([x,z])=>at({x,y:-.012,z},-8)),'#e0d6be',.012,true);
      for(const k of ['R','L']) {
        const s=k==='L'?1:-1,c=s===1?near:far,leg=s===1?2:-3,arm=s===1?5:-4;
        const hip=p['hip'+k],knee=p['knee'+k],ank=p['ankle'+k],toe=p['toe'+k],sh=p['shoulder'+k],
          el=p['elbow'+k],wr=p['wrist'+k];
        const footTip=off(toe,toe.x>ank.x?.045:-.045,-.02);
        taper('leg'+k,hip,knee,[.03,.142,.145,.122,.09,.025],c.skin,leg);
        taper('short'+k,hip,along(hip,knee,.57),[.05,.153,.161,.145,.137,.128],c.shorts,leg+.10);
        taper('calf'+k,knee,ank,[.025,.091,.107,.07,.052,.037],c.skin,leg+.13);
        taper('foot'+k,off(ank,toe.x>ank.x?-.052:.052,-.03),footTip,[.025,.071,.066,.052,.031,.012],c.skin,leg+.18);
        taper('arm'+k,sh,el,[.03,.104,.105,.082,.068,.026],c.skin,arm+.03);
        taper('sleeve'+k,sh,along(sh,el,.35),[.06,.118,.123,.117,.111,.095],c.shirt,arm+.13);
        taper('fore'+k,el,wr,[.032,.07,.077,.059,.041,.025],c.skin,arm+.08);
        if(p.kind==='breath')oval('hand'+k,off(wr,.03,0,-s*.025),.055,.094,c.skin,arm+.2,.45);
        else oval('hand'+k,off(wr,.06,-.036),.11,.043,c.skin,arm+.2);
      }
      const hip=p.pelvis,sh=p.shoulder,hp=p.head,neck=along(sh,hp,.65);
      oval('seat',off(hip,0,.013),.244,.18,near.shorts,.0);
      taper('top',hip,sh,[.145,.205,.184,.221-.015*p.breath,.207,.09],near.shirt,.45);
      for(const k of ['R','L']) {
        const s=k==='L'?1:-1, layer=s===1?4.96:-2.96;
        const sleeve=p['shoulder'+k],el=p['elbow'+k];
        taper('cap'+k,along(sh,sleeve,.53),along(sleeve,el,.19),[.055,.096,.109,.110,.092,.066],s===1?near.shirt:far.shirt,layer);
      }
      taper('neck',sh,neck,[.045,.087,.082,.073,.067,.03],near.skin,.65);
      const a=p.headAngle, head=at(hp,1.2);
      function face(x,y,l){return {x:head.x+x*Math.cos(a)-y*Math.sin(a),y:head.y+x*Math.sin(a)+y*Math.cos(a),z:l};}
      const outline=[[-.135,-.085],[-.08,-.192],[.066,-.192],[.13,-.124],[.14,-.042],[.188,-.002],[.143,.022],[.135,.095],[.090,.153],[-.01,.17],[-.105,.092],[-.143,.016]];
      paint('face',outline.map(([x,y])=>face(x,y,1.3)),near.skin,.017,true,true);
      const hair=[[-.142,.044],[-.158,-.065],[-.127,-.16],[-.046,-.206],[.09,-.190],[.135,-.134],[.07,-.105],[-.007,-.09],[-.077,-.031],[-.086,.040]];
      paint('hair',hair.map(([x,y])=>face(x,y,1.5)),'#403831',.016,true,true);
      paint('ear',[face(-.045,-.008,1.6)],'#d99974',.047);
      paint('eye',[face(.120,-.058,1.65)],'#4d3e37',.013);
      // Breath marks show airflow only. Hand and rib displacement are encoded separately in the pose.
      for(let i=0;i<2;i++){
        const start=face(.205,.058+i*.04,6),end={x:start.x+.045+.15*p.breath,y:start.y+.018+i*.024,z:6};
        paint('air'+i,[start,end],'#498777',.016);parts['air'+i].visible=p.kind==='breath'&&p.breath>.18;
      }
      illo.updateRenderGraph();
    }};
  }
  window.OpeningInk={create};
})();
