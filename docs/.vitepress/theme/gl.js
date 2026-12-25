// 显卡程序要在读者的设备上现场编译，慢手机上要一两秒。交给后台去编，编好了再用，不卡住网页
export function program(gl, vert, frag) {
  const prog = gl.createProgram(), slow = gl.getExtension('KHR_parallel_shader_compile')
  for (const [type, code] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
    const s = gl.createShader(type)
    gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(prog, s)
  }
  gl.bindAttribLocation(prog, 0, 'a')
  gl.linkProgram(prog)
  return new Promise((ok, no) => {
    const look = () => {
      if (gl.isContextLost()) return no()
      if (slow && !gl.getProgramParameter(prog, slow.COMPLETION_STATUS_KHR)) return setTimeout(look, 60)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return no()
      // 一个大三角形盖住整张画布
      gl.useProgram(prog)
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
      ok(prog)
    }
    setTimeout(look)
  })
}
