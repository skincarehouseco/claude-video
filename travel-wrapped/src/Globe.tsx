import React, {useLayoutEffect, useRef} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import {Cam, FOCAL} from './geo';

// NASA Blue Marble (public domain) on a ray-traced sphere: one world texture plus two sharper regional ones.
const FRAG = `#version 300 es
precision highp float;
uniform vec3 C,F,U,Rt; uniform vec2 ctr; uniform float focal;
uniform sampler2D world, asia, sea;
out vec4 o;
const float PI=3.14159265;
float box(vec2 p, vec4 b, float e){ vec2 a=smoothstep(b.xy,b.xy+e,p)*(1.-smoothstep(b.zw-e,b.zw,p)); return a.x*a.y; }
vec3 grade(vec3 c){
  c=pow(c*1.22,vec3(.74));
  float l=dot(c,vec3(.3,.59,.11));
  c=mix(vec3(l),c,1.05);
  float blue=smoothstep(.04,.22,c.b-c.r);           // lift the shallow seas
  return c+blue*vec3(-.02,.03,.07);
}
void main(){
  vec2 px=vec2(gl_FragCoord.x-ctr.x,(1920.-gl_FragCoord.y)-ctr.y);
  vec3 d=normalize(F*focal+Rt*px.x-U*px.y);
  float b=dot(C,d), c2=dot(C,C)-1., disc=b*b-c2;
  float closest=sqrt(max(0.,dot(C,C)-b*b));
  vec3 bg=vec3(.106,.110,.122);
  float h=max(0.,closest-1.);
  float fall=length(C)-1.;
  vec3 sky=bg+vec3(.16,.36,.62)*exp(-h*70./clamp(fall,.35,3.))*.62;
  float edge=fwidth(closest);
  float cover=1.-smoothstep(1.-edge,1.+edge*.2,closest);
  // evaluated everywhere so derivatives stay defined at the limb
  vec3 n=normalize(C+d*(-b-sqrt(max(disc,0.))));
  vec2 ll=vec2(atan(n.y,n.x),asin(clamp(n.z,-1.,1.)))*180./PI;
  vec2 dx=dFdx(ll), dy=dFdy(ll);
  dx.x-=360.*round(dx.x/360.); dy.x-=360.*round(dy.x/360.);
  vec2 s=vec2(1./360.,-1./180.);
  vec3 col=textureGrad(world,vec2((ll.x+180.)/360.,(90.-ll.y)/180.),dx*s,dy*s).rgb;
  float wa=box(ll,vec4(90.,-15.,150.,50.),2.);
  if(wa>0.){ s=vec2(1./60.,-1./65.); col=mix(col,textureGrad(asia,vec2((ll.x-90.)/60.,(50.-ll.y)/65.),dx*s,dy*s).rgb,wa); }
  float ws=box(ll,vec4(94.,-12.,126.,13.),1.2);
  if(ws>0.){ s=vec2(1./32.,-1./25.); col=mix(col,textureGrad(sea,vec2((ll.x-94.)/32.,(13.-ll.y)/25.),dx*s,dy*s).rgb,ws); }
  col=grade(col);
  float f=clamp(dot(n,-d),0.,1.);
  col*=mix(.62,1.,smoothstep(0.,.55,f));
  col+=vec3(.20,.42,.70)*pow(1.-f,4.)*.55;
  o=vec4(mix(sky,col,cover),1.);
}`;
const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`;

const load = async (src: string) => createImageBitmap(await (await fetch(staticFile(src))).blob());
let images: Promise<ImageBitmap[]> | null = null;

const init = (gl: WebGL2RenderingContext, imgs: ImageBitmap[]) => {
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader error');
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  ['world', 'asia', 'sea'].forEach((name, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, imgs[i]);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, i ? gl.CLAMP_TO_EDGE : gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    gl.uniform1i(gl.getUniformLocation(prog, name), i);
  });
  return prog;
};

export const Globe: React.FC<{cam: Cam}> = ({cam}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRef<Promise<{gl: WebGL2RenderingContext; prog: WebGLProgram}> | null>(null);
  useLayoutEffect(() => {
    const handle = delayRender('globe');
    state.current ??= (async () => {
      images ??= Promise.all(['tex/world.jpg', 'tex/asia.jpg', 'tex/sea.jpg'].map(load));
      const imgs = await images;
      const gl = ref.current!.getContext('webgl2', {preserveDrawingBuffer: true, antialias: false, alpha: false});
      if (!gl) throw new Error('WebGL2 unavailable');
      return {gl, prog: init(gl, imgs)};
    })();
    state.current
      .then(({gl, prog}) => {
        const u = (n: string) => gl.getUniformLocation(prog, n);
        gl.uniform3fv(u('C'), cam.C);
        gl.uniform3fv(u('F'), cam.F);
        gl.uniform3fv(u('U'), cam.U);
        gl.uniform3fv(u('Rt'), cam.Rt);
        gl.uniform2f(u('ctr'), cam.cx, cam.cy);
        gl.uniform1f(u('focal'), FOCAL);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.finish();
        continueRender(handle);
      })
      .catch(cancelRender);
  });
  return <canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', inset: 0}} />;
};
