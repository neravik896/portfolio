// A single oversized triangle covers the canvas. Images use top-left UV coordinates.
export function surface(canvas: HTMLCanvasElement, fragment: string) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;
  const program = gl.createProgram()!;
  function shader(kind: number, src: string) {
    const s = gl!.createShader(kind)!;
    gl!.shaderSource(s, "#version 300 es\nprecision highp float;\n" + src);
    gl!.compileShader(s);
    if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS))
      throw new Error(gl!.getShaderInfoLog(s) ?? "GLSL");
    gl!.attachShader(program, s);
    gl!.deleteShader(s);
  }
  shader(
    gl.VERTEX_SHADER,
    `out vec2 uv;
 void main(){
 vec2 p=vec2(gl_VertexID==1?2.0:0.,gl_VertexID==2?2.0:0.);
 uv=vec2(p.x,1.-p.y);
 gl_Position=vec4(2.*p-1.,0.,1.);
 }`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    "in vec2 uv; out vec4 color; uniform vec2 size; uniform sampler2D first; uniform sampler2D second;\n" +
      fragment,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(program) ?? "GLSL");
  gl.useProgram(program);
  const uniforms = new Map<string, WebGLUniformLocation | null>();
  function slot(key: string) {
    if (!uniforms.has(key))
      uniforms.set(key, gl!.getUniformLocation(program, key));
    return uniforms.get(key)!;
  }
  const maps = ["first", "second"].map((k, i) => {
    const tex = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR,
    );
    gl.uniform1i(slot(k), i);
    return tex;
  });
  return {
    texture(i: number, source: HTMLImageElement) {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, maps[i]);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        source,
      );
      gl.generateMipmap(gl.TEXTURE_2D);
    },
    resize(w: number, h: number) {
      const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(2500000 / (w * h)));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(slot("size"), w, h);
    },
    set(k: string, x: number, y?: number) {
      if (y === undefined) gl.uniform1f(slot(k), x);
      else gl.uniform2f(slot(k), x, y);
    },
    draw() {
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      maps.forEach((t) => gl.deleteTexture(t));
      gl.deleteProgram(program);
    },
  };
}
export const asset = (url: string) => import.meta.env.BASE_URL + url;
export function picture(url: string) {
  const img = new Image();
  img.src = asset(url);
  return img.decode().then(() => img);
}
export const reduced = matchMedia("(prefers-reduced-motion: reduce)");
