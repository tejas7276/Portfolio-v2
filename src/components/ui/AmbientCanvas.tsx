"use client";

import { useEffect, useRef } from "react";

const VERT = `
attribute vec2 a_position;
void main(){gl_Position=vec4(a_position,0.0,1.0);}
`;

const FRAG = `
precision mediump float;
uniform vec2  u_resolution;
uniform float u_time;
uniform float u_scroll;

vec2 hash2(vec2 p){
  p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));
  return -1.0+2.0*fract(sin(p)*43758.5453123);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p),u=f*f*(3.0-2.0*f);
  return mix(mix(dot(hash2(i),f),dot(hash2(i+vec2(1,0)),f-vec2(1,0)),u.x),
             mix(dot(hash2(i+vec2(0,1)),f-vec2(0,1)),dot(hash2(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y);
}
float fbm(vec2 p){
  float v=0.0,a=0.5;
  mat2 rot=mat2(cos(0.5),sin(0.5),-sin(0.5),cos(0.5));
  for(int i=0;i<5;i++){v+=a*noise(p);p=rot*p*2.0+vec2(100.0);a*=0.5;}
  return v;
}
void main(){
  vec2 uv=gl_FragCoord.xy/u_resolution;
  uv.y=1.0-uv.y;
  vec2 st=uv;
  st.x*=u_resolution.x/u_resolution.y;
  float t=u_time*0.026;
  float scrollOff=u_scroll*0.22;

  vec2 q=vec2(fbm(st+t*0.40+vec2(0.0,scrollOff)),fbm(st+t*0.36+vec2(1.0,scrollOff)));
  float bA=fbm(st+1.8*q+vec2(1.7,9.2)+t*0.14);
  bA=pow(max((bA*0.5+0.5)-0.30,0.0),1.8)*1.4;
  vec3 colA=vec3(0.12,0.22,0.42)*min(bA,1.0)*0.22;

  vec2 r=vec2(fbm(st-t*0.32+vec2(0.0,scrollOff*0.80)),fbm(st-t*0.28+vec2(1.0,scrollOff*0.80)));
  float bB=fbm(st*1.3+1.7*r+vec2(8.3,2.8)+t*0.20);
  bB=pow(max((bB*0.5+0.5)-0.36,0.0),2.0)*1.1;
  vec3 colB=vec3(0.08,0.20,0.32)*min(bB,1.0)*0.14;

  float grain=pow(noise(st*32.0+t*4.0)*0.5+0.5,4.0)*0.018;
  vec3 colC=vec3(0.10,0.14,0.22)*grain;

  vec3 col=colA+colB+colC;
  vec2 vig=uv*(1.0-uv.yx);
  col*=clamp(pow(vig.x*vig.y*15.0,0.45),0.0,1.0);
  gl_FragColor=vec4(col,1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return s;
}

export default function AmbientCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      alpha: false, antialias: false, depth: false, powerPreference: "low-power",
    }) as WebGLRenderingContext | null;
    if (!gl) return;

    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER,
      new Float32Array([-1,-1,1,-1,-1,1,1,-1,1,1,-1,1]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(prog, "a_position");
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_resolution");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uScroll = gl.getUniformLocation(prog, "u_scroll");

    let W = 0, H = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.0);
      W = Math.floor(window.innerWidth * dpr);
      H = Math.floor(window.innerHeight * dpr);
      canvas.width = W; canvas.height = H;
      gl.viewport(0, 0, W, H);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(document.documentElement);

    let scroll = 0;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      scroll = max > 0 ? window.scrollY / max : 0;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let raf = 0, last = 0;
    const FPS = 1000 / 18;
    const render = (now: number) => {
      raf = requestAnimationFrame(render);
      if (now - last < FPS) return;
      last = now;
      gl.uniform2f(uRes, W, H);
      gl.uniform1f(uTime, now * 0.001);
      gl.uniform1f(uScroll, scroll);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    raf = requestAnimationFrame(render);

    const onVis = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else { last = 0; raf = requestAnimationFrame(render); }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, []);

  return (
    <canvas ref={ref} aria-hidden="true" style={{
      position: "fixed", inset: 0,
      width: "100%", height: "100%",
      zIndex: 0, display: "block", pointerEvents: "none",
    }} />
  );
}
