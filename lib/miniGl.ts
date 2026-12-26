/** Just enough WebGL for a single-program effect, so small canvases don't need three.js. */
function linkProgram(gl: WebGLRenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader); // freed together with the program
  }
  gl.linkProgram(program);
  return program;
}

function checked(gl: WebGLRenderingContext, program: WebGLProgram) {
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`WebGL program failed: ${log}`);
  }
  return program;
}

export function attribute(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
  name: string,
  data: Float32Array,
  size: number,
) {
  const buffer = gl.createBuffer();
  const location = gl.getAttribLocation(program, name);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  if (location >= 0) {
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
  }
  return { buffer, location };
}

/** Compiles on the GPU driver's own threads where the browser allows it, instead of freezing the page. */
export async function createProgram(gl: WebGLRenderingContext, vertex: string, fragment: string) {
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const program = linkProgram(gl, vertex, fragment);
  if (parallel) {
    const deadline = performance.now() + 4000;
    while (
      !gl.isContextLost() &&
      !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR) &&
      performance.now() < deadline
    ) {
      await new Promise((resolve) => setTimeout(resolve, 16));
    }
  }
  return checked(gl, program);
}
