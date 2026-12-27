/** キラ加工の描画(画面表示と動画の書き出しで共用)。黒地に光だけを描くので、下の絵に加算して重ねる */

const VERTEX = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

/*
 * キラ加工の描画。考え方:
 *  1. なめらかなノイズでカード全体に「色相のむら」を作る(場所ごとに虹のどこかの色を持つ)
 *  2. カードの傾きから「いま光る色相」を決め、それに近い色を持つ場所だけを光らせる
 *     → 傾けるたびに光る場所と色が大きく流れる
 *  3. 細かい粒のきらめきと、光源の反射を足す
 * 出力は黒地に光だけを描き、CSS 側で下の画像に加算合成する。
 */
const FRAGMENT = `
precision mediump float;
varying vec2 vUv;
uniform vec2 uTilt;    // 傾き -1〜1
uniform float uAspect; // 幅 / 高さ
uniform float uTime;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float field(vec2 p) {
  return 0.62 * noise(p) + 0.28 * noise(p * 2.07 + 7.1) + 0.10 * noise(p * 4.3 + 3.3);
}
vec3 hueColor(float h) {
  return clamp(abs(fract(h + vec3(0.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0) - 1.0, 0.0, 1.0);
}

void main() {
  vec2 uv = vec2(vUv.x * uAspect, vUv.y);

  // 1. 色相のむら。傾きで少しずれて見える(奥行き感)
  float n = field(uv * 4.6 + uTilt * 0.55);
  float h = fract(n * 1.7);

  // 2. 傾きで決まる「いま光る色相」に近いところだけ光る
  // 場所によっても少しずつずらし、1枚の中に虹の色が並ぶようにする
  float target = uTilt.x * 1.25 + uTilt.y * 0.95 + vUv.x * 0.85 - vUv.y * 0.65 + uTime * 0.02;
  float d = abs(fract(h - target + 0.5) - 0.5);
  float band = 1.0 - smoothstep(0.0, 0.32, d);
  vec3 col = hueColor(h) * band * band * 0.62;

  // 3a. 細かい粒。粒ごとに光る角度が違うので、傾けるとちらちら入れ替わる
  vec2 grid = uv * 165.0;
  float s = hash(floor(grid));
  float dotShape = 1.0 - smoothstep(0.12, 0.46, length(fract(grid) - 0.5));
  float twinkle = 1.0 - smoothstep(0.0, 0.10, abs(fract(s * 91.7 + uTilt.x * 2.6 + uTilt.y * 2.1) - 0.5));
  float spark = step(0.90, s) * dotShape * twinkle * (0.30 + 0.70 * band);

  // 3b. 光源の反射
  vec2 light = vec2(0.5 + uTilt.x * 0.45, 0.5 - uTilt.y * 0.45);
  float glare = (1.0 - smoothstep(0.0, 0.75, distance(vUv, light))) * 0.16;

  gl_FragColor = vec4(col + vec3(spark) + vec3(glare), 1.0);
}`;

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  console.warn("キラ加工のシェーダーを準備できませんでした:", gl.getShaderInfoLog(shader));
  return null;
}

/** シェーダーを組み立てる。失敗したら null */
export function createProgram(gl: WebGLRenderingContext, vertex: string, fragment: string): WebGLProgram | null {
  const vs = compile(gl, gl.VERTEX_SHADER, vertex);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragment);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

export type HoloRenderer = {
  /** x, y は光の位置(0〜1)、time は秒。キャンバスの大きさいっぱいに描く */
  draw(x: number, y: number, time: number): void;
};

/** キャンバスにキラ加工を描く準備をする。WebGL が使えなければ null */
export function createHoloRenderer(canvas: HTMLCanvasElement): HoloRenderer | null {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const program = createProgram(gl, VERTEX, FRAGMENT);
  if (!program) return null;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  const uTilt = gl.getUniformLocation(program, "uTilt");
  const uAspect = gl.getUniformLocation(program, "uAspect");
  const uTime = gl.getUniformLocation(program, "uTime");

  return {
    draw(x, y, time) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uTilt, (x - 0.5) * 2, (0.5 - y) * 2);
      gl.uniform1f(uAspect, canvas.width / canvas.height);
      gl.uniform1f(uTime, time);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}
