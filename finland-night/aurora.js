class FinlandAurora {
  constructor(canvas){
    this.canvas=canvas;this.power=1;this.targetPower=1;this.cloud=0.13;this.targetCloud=.13;this.day=0;this.targetDay=0;
    this.gl=canvas.getContext('webgl',{alpha:true,antialias:false,preserveDrawingBuffer:true,premultipliedAlpha:false,powerPreference:'low-power'});
    if(this.gl){try{this.initialize();}catch(error){console.warn('Aurora shader:',error.message);this.gl=null;}}
    if(!this.gl){const replacement=canvas.cloneNode();canvas.replaceWith(replacement);this.canvas=replacement;this.ctx=replacement.getContext('2d');}
    this.resize();
  }
  initialize(){
    const gl=this.gl;
    const vertex=`attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}`;
    const fragment=`precision highp float;
uniform vec2 resolution;uniform float time;uniform float power;uniform float clouds;uniform float daylight;
float hash(vec3 p){p=fract(p*.3183099+vec3(.17,.37,.61));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float n=0.,a=.52;for(int i=0;i<4;i++){n+=noise(p)*a;p=p*2.07+vec3(13.2,5.7,9.1);a*=.49;}return n;}
void main(){
 vec2 uv=gl_FragCoord.xy/resolution;uv.y=1.-uv.y;
 float skyFade=1.-smoothstep(.53,.72,uv.y);
 vec3 rd=normalize(vec3((uv.x-.5)*2.1,.94-uv.y*1.28,1.));
 float slow=time*.021;
 vec3 emission=vec3(0.);float jitter=hash(vec3(gl_FragCoord.xy,0.))*.025;
 for(int s=0;s<36;s++){
   float distance=2.0+float(s)*.25+jitter;
   vec3 p=rd*distance;
   float warp=noise(vec3(p.x*.47,p.z*.16,slow))*.7+noise(vec3(p.x*.99,p.z*.34,slow*1.3))*.3;
   float foldedDepth=6.2+1.16*sin(p.x*.74+warp*4.+slow*.36)+.66*sin(p.x*1.9+warp*5.-slow*.28);
   float sheet=exp(-abs(p.z-foldedDepth)*4.8);
   if(sheet<.025)continue;
   float lower=1.03+.38*fbm(vec3(p.x*.6,p.z*.3,slow*.5));
   float altitude=max(p.y-lower,0.);
   float vertical=smoothstep(lower-.11,lower+.14,p.y)*exp(-altitude*.48);
   float ray=pow(.22+.78*fbm(vec3(p.x*12.+warp*.7,p.z*.9,slow*1.6)),2.8);
   float weave=.5+.5*noise(vec3(p.x*3.1,p.y*.6+slow*.3,p.z*1.7));
   vec3 green=vec3(.14,1.,.57),teal=vec3(.15,.67,.87),violet=vec3(.53,.24,.91),pink=vec3(.83,.33,.64);
   vec3 spectrum=mix(green,teal,smoothstep(.4,2.2,altitude));
   spectrum=mix(spectrum,violet,smoothstep(1.2,3.5,altitude));
   spectrum=mix(spectrum,pink,.22*smoothstep(2.7,4.3,altitude));
   emission+=spectrum*sheet*vertical*ray*weave*.22;
 }
 // A second, fainter high curtain crosses behind the main volume.
 float veil=fbm(vec3(uv.x*4.+slow*.2,uv.y*3.,slow*.3));
 float high=exp(-abs(uv.y-(.19+veil*.16))*29.)*noise(vec3(uv.x*48.,slow,1.));
 emission+=vec3(.24,.19,.49)*high*.17;
 float cover=fbm(vec3(uv.x*3.+time*.004,uv.y*4.,1.5));
 float cloudMask=1.-clouds*smoothstep(.26,.72,cover);
 emission*=power*skyFade*cloudMask*(1.-daylight);
 emission=1.-exp(-emission*8.);
 // Screen compositing makes black neutral, retaining the wisps' full luminance.
 gl_FragColor=vec4(emission,1.);
}`;
    const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
    const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    const pos=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    this.uniforms={};for(const key of ['resolution','time','power','clouds','daylight'])this.uniforms[key]=gl.getUniformLocation(program,key);
    this.canvas.addEventListener('webglcontextlost',event=>event.preventDefault());
    this.canvas.addEventListener('webglcontextrestored',()=>{this.initialize();this.resize();});
  }
  resize(){const bounds=this.canvas.getBoundingClientRect();this.canvas.width=Math.max(1,Math.min(300,Math.round(bounds.width)));this.canvas.height=Math.max(1,Math.round(this.canvas.width*bounds.height/Math.max(1,bounds.width)));if(this.gl)this.gl.viewport(0,0,this.canvas.width,this.canvas.height);}
  setWeather(weather){this.targetPower=weather.aurora;this.targetCloud=weather.cloud;this.targetDay=weather.day;}
  render(seconds,instant=false){
    const blend=instant?1:.018;this.power+=(this.targetPower-this.power)*blend;this.cloud+=(this.targetCloud-this.cloud)*blend;this.day+=(this.targetDay-this.day)*blend;
    if(this.gl){const gl=this.gl;if(gl.isContextLost())return;gl.uniform2f(this.uniforms.resolution,this.canvas.width,this.canvas.height);gl.uniform1f(this.uniforms.time,seconds);gl.uniform1f(this.uniforms.power,this.power);gl.uniform1f(this.uniforms.clouds,this.cloud);gl.uniform1f(this.uniforms.daylight,this.day);gl.drawArrays(gl.TRIANGLES,0,6);}
    else this.fallback(seconds);
  }
  fallback(t){
    const c=this.ctx,w=this.canvas.width,h=this.canvas.height;c.clearRect(0,0,w,h);if(this.power<.01)return;
    c.globalCompositeOperation='lighter';
    for(let i=0;i<320;i++){
      const x=i/319*w,phase=i*.027;
      const y=h*(.25+.08*Math.sin(phase+Math.sin(phase*.7+t*.045)*1.7)+.04*Math.sin(phase*2.3-t*.021));
      const height=h*(.11+.07*Math.sin(phase*.57+t*.03)),opacity=(.03+.035*Math.sin(i*1.71+t*.04)**2)*this.power*(1-this.day)*(1-this.cloud*.6);
      const gradient=c.createLinearGradient(x,y-height,x,y+height*.5);gradient.addColorStop(0,'rgba(135,89,199,0)');gradient.addColorStop(.2,`rgba(143,94,203,${opacity*.45})`);gradient.addColorStop(.7,`rgba(92,212,177,${opacity})`);gradient.addColorStop(1,'rgba(71,187,134,0)');c.fillStyle=gradient;c.fillRect(x,y-height,Math.max(1,w/220),height*1.5);
    }
    c.globalCompositeOperation='source-over';
  }
}
