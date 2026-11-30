/* Calibrated Sugarat 11.17 silicone case. Created on the first authored turn only. */
(() => {
  'use strict';
  const base = new URL('.', document.currentScript.src);
  const cover = document.getElementById('cover');
  const panel = document.getElementById('screen');
  const assembly = document.getElementById('assembly');
  const palette = {
    lime: [[204,216,71],[80,42,34]],
    pink: [[241,191,204],[170,139,197]],
    blue: [[168,190,216],[89,55,42]]
  };
  const glass = {x:-.0023836408342634,y:-.005837599436442,z:.04523809523809524};
  const vertex = `precision highp float;
    attribute vec3 position, normal;
    attribute float dye, part;
    uniform vec3 side, up, toward;
    varying highp vec3 P, N;
    varying mediump float D, M;
    void main(){
      gl_Position=vec4(2.*dot(position,side),2.*dot(position,up),-1.6*dot(position,toward),1.);
      P=position;N=normal;D=dye;M=part;
    }`;
  const fragment = `precision highp float;
    uniform vec3 side, up, toward, baseColor, markColor;
    uniform sampler2D calibration, original;
    varying highp vec3 P, N;
    varying mediump float D, M;
    float light(vec3 n){return .36+.29*max(0.,dot(n,vec3(-.58,.57,.58)))+.22*max(0.,dot(n,vec3(.32,.27,.91)))+.18*max(0.,dot(n,vec3(.82,-.26,.51)))+.10*max(0.,dot(n,vec3(-.48,-.76,.40)));}
    void main(){
      if(M>2.5){gl_FragColor=vec4(0.);return;}
      vec3 n=normalize(N);
      vec2 uv=vec2(.5+P.x,.5-P.y);
      vec4 plate=texture2D(calibration,uv), ink=texture2D(original,uv);
      float exposure=light(vec3(dot(n,side),dot(n,up),dot(n,toward)));
      float response=1.+.42*(exposure-light(n));
      float gap=(plate.b-.5)*.14-P.z;
      float visible=1.-smoothstep(.0007,.0025,gap);
      float turn=smoothstep(.015,.28,1.-toward.z);
      float facing=mix(smoothstep(.02,.22,n.z),smoothstep(.32,.8,n.z),turn);
      vec3 body=mix(baseColor,markColor,D)*(.46+.63*exposure);
      gl_FragColor=vec4(mix(body,ink.rgb*response,ink.a*plate.a*visible*facing),1.);
    }`;
  let geometry, light, pending, drawing, canvas, idleTimer, blocked=false;
  function unpack(bytes) {
    const info=new DataView(bytes);
    const v=info.getUint32(0,true), f=info.getUint32(4,true);
    const maskAt=8+10*v+6*f;
    if(v!==58254 || f!==75536 || bytes.byteLength!==maskAt+Math.ceil(v/8)) throw Error('Unexpected CAD layout');
    const q=new Int16Array(bytes,8,v*3), oct=new Int8Array(bytes,8+6*v,v*2);
    const material=new Uint8Array(bytes,8+9*v,v);
    const dye=new Uint8Array(v),mask=new Uint8Array(bytes,maskAt);
    const positions=Float32Array.from(q,x=>x/62000);
    const normals=new Float32Array(v*3);
    for(let i=0;i<v;i++) {
      let x=oct[2*i]/127,y=oct[2*i+1]/127;
      const z=1-Math.abs(x)-Math.abs(y);
      if(z<0){const a=x;x=(1-Math.abs(y))*(x<0?-1:1);y=(1-Math.abs(a))*(y<0?-1:1);}
      const d=Math.hypot(x,y,z)||1;
      normals.set([x/d,y/d,z/d],3*i);
      dye[i]=(mask[i>>3]>>(i&7))&1;
    }
    return {positions,normals,material,dye,indices:new Uint16Array(bytes,8+10*v,f*3)};
  }
  function prepare(){
    if(pending || blocked || geometry) return;
    const image = new Image();
    image.src=new URL('case-light.webp',base);
    pending=Promise.all([
      fetch(new URL('case-mesh.bin',base)).then(r=>{if(!r.ok)throw Error('CAD unavailable');return r.arrayBuffer();}).then(unpack),
      image.decode()
    ]).then(([g])=>{
      geometry=g;light=image;
      window.dispatchEvent(new Event('sugarat:case-ready'));
    }).catch(()=>{pending=null;});
  }
  function createRenderer(){
    const el=document.createElement('canvas');
    el.setAttribute('aria-hidden','true');
    el.style.cssText='pointer-events:none;position:absolute;inset:0;width:100%;height:100%;z-index:5;visibility:hidden';
    const gl=el.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,powerPreference:'low-power'});
    if(!gl)return false;
    const resources=[];
    try{
      const program=gl.createProgram();
      for(const [kind,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
        const shader=gl.createShader(kind);gl.shaderSource(shader,code);gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error('Silicone shader unavailable');
        gl.attachShader(program,shader);gl.deleteShader(shader);
      }
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Silicone material unavailable');
      gl.useProgram(program);
      function buffer(target,data){
        const b=gl.createBuffer();resources.push(b);gl.bindBuffer(target,b);gl.bufferData(target,data,gl.STATIC_DRAW);
      }
      function attribute(name,data,size,type){
        buffer(gl.ARRAY_BUFFER,data);const i=gl.getAttribLocation(program,name);
        gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,type,false,0,0);
      }
      attribute('position',geometry.positions,3,gl.FLOAT);attribute('normal',geometry.normals,3,gl.FLOAT);
      attribute('dye',geometry.dye,1,gl.UNSIGNED_BYTE);attribute('part',geometry.material,1,gl.UNSIGNED_BYTE);
      buffer(gl.ELEMENT_ARRAY_BUFFER,geometry.indices);
      const textures=[];
      function texture(slot,name,source){
        gl.activeTexture(gl.TEXTURE0+slot);
        const t=gl.createTexture();textures.push(t);gl.bindTexture(gl.TEXTURE_2D,t);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
        for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
        for(const key of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
        gl.uniform1i(gl.getUniformLocation(program,name),slot);
        if(source)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
      }
      texture(0,'calibration',light);texture(1,'original',null);
      const uniforms=Object.fromEntries(['side','up','toward','baseColor','markColor'].map(x=>[x,gl.getUniformLocation(program,x)]));
      gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
      let frontSource='',lastVariant='';
      canvas=el;assembly.appendChild(canvas);
      el.addEventListener('webglcontextlost',e=>{
        e.preventDefault();
        if(canvas===el){drawing=null;canvas=null;el.remove();blocked=true;showFront();}
      });
      return {
        draw(p,variant){
          if(gl.isContextLost())return false;
          const side=Math.max(128,Math.min(960,Math.ceil(assembly.clientWidth*Math.min(2,devicePixelRatio||1))));
          if(el.width!==side){el.width=el.height=side;}
          const source=cover.currentSrc||cover.src;
          if(frontSource!==source){
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D,textures[1]);
            gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cover);
            frontSource=source;
          }
          if(lastVariant!==variant){
            const colors=palette[variant]||palette.lime;
            gl.uniform3fv(uniforms.baseColor,colors[0].map(x=>x/255));
            gl.uniform3fv(uniforms.markColor,colors[1].map(x=>x/255));
            lastVariant=variant;
          }
          gl.viewport(0,0,side,side);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
          for(const name of ['side','up','toward'])gl.uniform3fv(uniforms[name],p[name]);
          gl.drawElements(gl.TRIANGLES,geometry.indices.length,gl.UNSIGNED_SHORT,0);
          return true;
        },
        release(){
          for(const b of resources)gl.deleteBuffer(b);
          for(const t of textures)gl.deleteTexture(t);
          gl.deleteProgram(program);
          gl.getExtension('WEBGL_lose_context')?.loseContext();el.remove();
        }
      };
    } catch {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      el.remove();return false;
    }
  }
  function showFront(){
    panel.style.left='';panel.style.top='';panel.style.transform='';
    cover.style.visibility='';
    if(canvas)canvas.style.visibility='hidden';
  }
  function dispose(){
    const old=drawing;drawing=null;canvas=null;
    if(old)old.release();
  }
  function reset(){
    showFront();
    if(drawing && !idleTimer)idleTimer=setTimeout(()=>{idleTimer=0;dispose();},2600);
  }
  function pose(yaw=0,pitch=0,roll=0,variant='lime'){
    if(![yaw,pitch,roll].every(Number.isFinite) || Math.abs(yaw)+Math.abs(pitch)+Math.abs(roll)<.008){reset();return false;}
    if(blocked || !cover.complete || !cover.naturalWidth){reset();return false;}
    if(!geometry){prepare();return false;}
    if(!drawing){drawing=createRenderer();if(!drawing){blocked=true;return false;}}
    clearTimeout(idleTimer);idleTimer=0;
    const sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch),sr=Math.sin(roll),cr=Math.cos(roll);
    const side=[cr*cy+sr*sp*sy,sr*cp,cr*sy-sr*sp*cy];
    const up=[-sr*cy+cr*sp*sy,cr*cp,-sr*sy-cr*sp*cy];
    const toward=[-cp*sy,sp,cp*cy],p={side,up,toward};
    const cx=.5+side[0]*glass.x+side[1]*glass.y+side[2]*glass.z;
    const cy2=.5-up[0]*glass.x-up[1]*glass.y-up[2]*glass.z;
    try{
      if(!drawing.draw(p,variant)){reset();return false;}
      panel.style.left=(cx*100)+'%';panel.style.top=(cy2*100)+'%';
      panel.style.transform='translate(-50%,-50%) matrix('+[side[0],-up[0],-side[1],up[1],0,0].join(',')+')';
      canvas.style.visibility='visible';cover.style.visibility='hidden';
      return true;
    }catch{reset();return false;}
  }
  window.addEventListener('pagehide',()=>{showFront();dispose();});
  window.SugaratCase={prepare,pose,reset};
})();
