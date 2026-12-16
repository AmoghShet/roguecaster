(function () {
  "use strict";
  const RC = globalThis.RC;

  function createContext(canvas) {
    const gl = canvas.getContext("webgl2", {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    if (!gl) {
      throw new Error("Roguecaster needs WebGL2, which this browser does not provide.");
    }
    if (!gl.getExtension("EXT_color_buffer_float")) {
      throw new Error("Roguecaster needs the EXT_color_buffer_float WebGL extension.");
    }
    return gl;
  }

  function compileShader(gl, type, source, label) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(`Shader compile failed (${label}): ${log}`);
    }
    return shader;
  }

  // Attribute locations are bound by name before linking so one VAO layout serves every program.
  function createProgram(gl, label, vertexSource, fragmentSource, attributeLocations = {}) {
    const program = gl.createProgram();
    const vs = compileShader(gl, gl.VERTEX_SHADER, vertexSource, `${label}.vert`);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource, `${label}.frag`);
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    for (const [name, location] of Object.entries(attributeLocations)) {
      gl.bindAttribLocation(program, location, name);
    }
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`Program link failed (${label}): ${gl.getProgramInfoLog(program)}`);
    }

    const uniforms = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i += 1) {
      const info = gl.getActiveUniform(program, i);
      const name = info.name.replace(/\[0\]$/, "");
      uniforms[name] = gl.getUniformLocation(program, info.name);
    }
    return { program, uniforms, label };
  }

  function createTexture(gl, target, params) {
    const texture = gl.createTexture();
    gl.bindTexture(target, texture);
    gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, params.min);
    gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, params.mag);
    gl.texParameteri(target, gl.TEXTURE_WRAP_S, params.wrap);
    gl.texParameteri(target, gl.TEXTURE_WRAP_T, params.wrap);
    return texture;
  }

  function createColorTarget(gl, width, height, internalFormat = gl.RGBA16F) {
    const texture = createTexture(gl, gl.TEXTURE_2D, {
      min: gl.LINEAR,
      mag: gl.LINEAR,
      wrap: gl.CLAMP_TO_EDGE,
    });
    gl.texStorage2D(gl.TEXTURE_2D, 1, internalFormat, width, height);
    const framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    assertFramebufferComplete(gl, "color target");
    return { framebuffer, texture, width, height };
  }

  function createMultisampleTarget(gl, width, height, samples) {
    const color = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, color);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA16F, width, height);
    const depth = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH24_STENCIL8, width, height);
    const framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, color);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, depth);
    assertFramebufferComplete(gl, "multisample target");
    return { framebuffer, color, depth, width, height };
  }

  function assertFramebufferComplete(gl, label) {
    const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    if (status !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error(`Framebuffer incomplete (${label}): 0x${status.toString(16)}`);
    }
  }

  RC.render.glx = {
    createContext,
    createProgram,
    createTexture,
    createColorTarget,
    createMultisampleTarget,
  };
})();
