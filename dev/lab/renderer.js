// Dev only: the look-dev lab (dev/shot.html?lab=1). A copy of js/render/renderer.js, loaded after
// it and after dev/lab/shaders.js, that replaces RC.render.createRenderer. What it adds is
// marked "LAB". look.lab holds the switches; with every one at 0 it draws what the game draws.
(function () {
  "use strict";
  const RC = globalThis.RC;
  const { mat4 } = RC.core.math;
  const { glx, shaders, textures, primitives, particles, lightgrid, worldmesh } = RC.render;

  // The lens is fixed top to bottom: 60 degrees across at 16:9, as v1 had. A wider stage sees
  // further to the sides and no less above and below.
  const VERTICAL_FOV = 2 * Math.atan(Math.tan(Math.PI / 6) / (16 / 9));
  const NEAR = 0.04;
  const FAR = 64;
  // The weapon is drawn with its own wider lens so it sits small and low instead of filling the narrow game view.
  const VIEWMODEL_FOV = (54 * Math.PI) / 180;
  const VIEWMODEL_SCALE = Math.tan(VERTICAL_FOV / 2) / Math.tan(VIEWMODEL_FOV / 2);
  const BLOOM_LEVELS = 5;

  // Every art-direction dial lives here.
  const look = {
    maxRenderHeight: 900,
    samples: 4,
    // 1 with the site's fixed lights on; the scene turns it down for a blackout.
    siteLight: 1,
    // The player's settings for how much the picture shakes and how hard it flashes, 0 to 1:
    // 1 is the game as it is made.
    shake: 1,
    flashes: 1,
    ambient: [0.09, 0.07, 0.12],
    fogColor: [0.034, 0.02, 0.03],
    fogDensity: 0.052,
    emissiveBoost: 5.5,
    rigTexelDensity: 2.5,
    viewmodelTexelDensity: 8,
    exposure: 1.25,
    bloomThreshold: 1.0,
    bloomStrength: 0.42,
    vignette: 0.55,
    grain: 0.035,
    chromatic: 0.012,
    // What the overhead view changes (js/render/scene.js sets them, and unsets them for first
    // person). fogFrom: where fog is measured from, [x, y, z], or null for the eye. voidColor:
    // what lies beyond the site, or null for the fog's colour. cut: walls between the lens and
    // the line from `from` to `to` ([x, y, z] each; the same point twice for a circle) are cut
    // open inside `radius` pixels of it on a picture 720 tall; 0 is no cut.
    // ghostLine: how wide, in cells, the line is round a shape that shows through a wall.
    fogFrom: null,
    voidColor: null,
    cut: { from: [0, 0, 0], to: [0, 0, 0], radius: 0 },
    ghostLine: 0,
    // LAB: the experiments' switches (dev/lab/shaders.js), and where the key light of the shadow
    // map comes from: `key` is the way it travels, `reach` the half-width in cells of the square
    // of floor it covers, centred on `focus` ([x, z], set each frame by whoever sets the camera).
    lab: { detail: 0, ao: 0, rim: 0, fog: 0, shadow: 0, contact: 0, key: [0.55, -1, 0.38], reach: 13, focus: [0, 0] },
  };

  function createRenderer(canvas) {
    const gl = glx.createContext(canvas);
    const sharedPrimAttributes = { aPos: 0, aNormal: 1, aM0: 2, aM1: 3, aM2: 4, aM3: 5, aColor: 6, aFx: 7 };
    const programs = {
      world: glx.createProgram(gl, "world", shaders.WORLD_VS, shaders.WORLD_FS, { aPos: 0, aNormal: 1, aLayer: 2 }),
      prim: glx.createProgram(gl, "prim", shaders.PRIM_VS, shaders.PRIM_FS, sharedPrimAttributes),
      ghost: glx.createProgram(gl, "ghost", shaders.GHOST_VS, shaders.GHOST_FS, sharedPrimAttributes),
      particle: glx.createProgram(gl, "particle", shaders.PARTICLE_VS, shaders.PARTICLE_FS, {
        aCorner: 0,
        aCenter: 1,
        aVel: 2,
        aColor: 3,
      }),
      shadow: glx.createProgram(gl, "shadow", shaders.SHADOW_VS, shaders.SHADOW_FS, { aCorner: 0, aBlob: 1 }),
      // LAB
      shadowMap: glx.createProgram(gl, "shadowMap", shaders.SHADOW_MAP_VS, shaders.SHADOW_MAP_FS, sharedPrimAttributes),
      bloomDown: glx.createProgram(gl, "bloomDown", shaders.FULLSCREEN_VS, shaders.BLOOM_DOWN_FS),
      bloomUp: glx.createProgram(gl, "bloomUp", shaders.FULLSCREEN_VS, shaders.BLOOM_UP_FS),
      composite: glx.createProgram(gl, "composite", shaders.FULLSCREEN_VS, shaders.COMPOSITE_FS),
    };

    const surface = textures.createSurfaceTextures(gl);
    const worldBatch = primitives.createPrimitiveBatch(gl, 8192);
    // What is to show through walls this frame: shapes sent with the colour to show them in.
    const ghostBatch = primitives.createPrimitiveBatch(gl, 2048);
    const viewBatch = primitives.createPrimitiveBatch(gl, 256);
    const worldParticles = particles.createParticleSystem(gl, 3072);
    const viewParticles = particles.createParticleSystem(gl, 256);
    const shadows = particles.createShadowBatch(gl, 256);
    const fullscreenVao = gl.createVertexArray();
    const maxSamples = gl.getParameter(gl.MAX_SAMPLES);
    // LAB: the shadow map, a depth texture seen from the key light.
    const SHADOW_SIZE = 1024;
    const shadowMap = { texture: gl.createTexture(), framebuffer: gl.createFramebuffer(), matrix: mat4.create(), view: mat4.create(), proj: mat4.create() };
    gl.bindTexture(gl.TEXTURE_2D, shadowMap.texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW_SIZE, SHADOW_SIZE);
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) {
      gl.texParameteri(gl.TEXTURE_2D, name, value);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowMap.framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowMap.texture, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    // LAB: the key light looks down its own way at the square of floor round look.lab.focus; the
    // models are drawn into its depth, and that is what stands in its way.
    function drawShadowMap() {
      const { key, reach, focus } = look.lab;
      const length = Math.hypot(key[0], key[1], key[2]);
      const [dx, dy, dz] = key.map((value) => value / length);
      const eye = [focus[0] - dx * 20, -dy * 20, focus[1] - dz * 20];
      // A view matrix by hand: z back along the light, x across, y up the picture.
      const zx = -dx;
      const zy = -dy;
      const zz = -dz;
      let xx = zz;
      let xz = -zx;
      const xl = Math.hypot(xx, xz);
      xx /= xl;
      xz /= xl;
      const yx = zy * xz;
      const yy = zz * xx - zx * xz;
      const yz = -zy * xx;
      shadowMap.view.set([xx, yx, zx, 0, 0, yy, zy, 0, xz, yz, zz, 0, -(xx * eye[0] + xz * eye[2]), -(yx * eye[0] + yy * eye[1] + yz * eye[2]), -(zx * eye[0] + zy * eye[1] + zz * eye[2]), 1]);
      const near = 1;
      const far = 40;
      shadowMap.proj.set([1 / reach, 0, 0, 0, 0, 1 / reach, 0, 0, 0, 0, -2 / (far - near), 0, 0, 0, -(far + near) / (far - near), 1]);
      mat4.multiply(shadowMap.matrix, shadowMap.proj, shadowMap.view);
      drawDepth(shadowMap.framebuffer, SHADOW_SIZE, SHADOW_SIZE, worldBatch, shadowMap.matrix);
    }

    // LAB: a batch of models drawn as depth alone.
    function drawDepth(framebuffer, width, height, batch, matrix) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.viewport(0, 0, width, height);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      gl.useProgram(programs.shadowMap.program);
      gl.uniformMatrix4fv(programs.shadowMap.uniforms.uViewProj, false, matrix);
      batch.draw();
    }

    // LAB: the models' depth as the lens sees them, for the contact occlusion. The same size as
    // the picture, so it is made when the picture's targets are.
    function createPrimDepth(width, height) {
      const target = { texture: gl.createTexture(), framebuffer: gl.createFramebuffer() };
      gl.bindTexture(gl.TEXTURE_2D, target.texture);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, width, height);
      for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) {
        gl.texParameteri(gl.TEXTURE_2D, name, value);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, target.texture, 0);
      gl.drawBuffers([gl.NONE]);
      gl.readBuffer(gl.NONE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return target;
    }

    const proj = mat4.create();
    const viewmodelProj = mat4.create();
    const view = mat4.create();
    const viewProj = mat4.create();
    const viewmodelViewProj = mat4.create();
    const viewPoint = new Float32Array(3);
    const cameraWorld = mat4.create();
    const camPos = new Float32Array(3);
    const dynPos = new Float32Array(shaders.MAX_DYNAMIC_LIGHTS * 4);
    const dynColor = new Float32Array(shaders.MAX_DYNAMIC_LIGHTS * 3);
    const lights = [];
    const lens = { aspect: 0, fov: VERTICAL_FOV, viewmodelFov: VIEWMODEL_FOV };
    const screenPoint = new Float32Array(3);
    let world = null;
    let targets = null;

    function setWorld(grid, decor) {
      if (world) {
        world.mesh.dispose();
        world.lightField.dispose();
      }
      world = {
        mesh: worldmesh.buildWorldMesh(gl, grid, decor),
        lightField: lightgrid.createLightField(gl, grid, decor.lights),
      };
    }

    function resize() {
      // A canvas with no height yet (a window still opening) keeps whatever it last had.
      if (!canvas.clientHeight) {
        return;
      }
      const dpr = window.devicePixelRatio || 1;
      const height = Math.max(180, Math.min(look.maxRenderHeight, Math.round(canvas.clientHeight * dpr)));
      const width = Math.round((height * canvas.clientWidth) / canvas.clientHeight);
      const samples = Math.min(look.samples, maxSamples);
      if (width / height !== lens.aspect) {
        lens.aspect = width / height;
        mat4.perspective(proj, lens.fov, lens.aspect, NEAR, FAR);
        mat4.perspective(viewmodelProj, VIEWMODEL_FOV, lens.aspect, 0.02, 8);
      }
      if (targets && targets.width === width && targets.height === height && targets.samples === samples) {
        return;
      }
      if (targets) {
        gl.deleteFramebuffer(targets.msaa.framebuffer);
        gl.deleteRenderbuffer(targets.msaa.color);
        gl.deleteRenderbuffer(targets.msaa.depth);
        for (const target of [targets.resolve, targets.primDepth, ...targets.bloom]) {
          gl.deleteFramebuffer(target.framebuffer);
          gl.deleteTexture(target.texture);
        }
      }
      canvas.width = width;
      canvas.height = height;
      const bloom = [];
      for (let level = 0; level < BLOOM_LEVELS; level += 1) {
        bloom.push(
          glx.createColorTarget(gl, Math.max(2, width >> (level + 1)), Math.max(2, height >> (level + 1))),
        );
      }
      targets = {
        width,
        height,
        samples,
        msaa: glx.createMultisampleTarget(gl, width, height, samples),
        resolve: glx.createColorTarget(gl, width, height),
        primDepth: createPrimDepth(width, height),
        bloom,
      };
    }

    // Queued per frame; when more than the shader cap are queued, the nearest to the camera win.
    function addLight(x, y, z, color, radius) {
      lights.push({ x, y, z, color, radius });
    }

    function packLights() {
      lights.sort((a, b) => {
        const da = (a.x - camPos[0]) ** 2 + (a.z - camPos[2]) ** 2;
        const db = (b.x - camPos[0]) ** 2 + (b.z - camPos[2]) ** 2;
        return da - db;
      });
      const count = Math.min(lights.length, shaders.MAX_DYNAMIC_LIGHTS);
      for (let i = 0; i < count; i += 1) {
        const light = lights[i];
        dynPos.set([light.x, light.y, light.z, light.radius], i * 4);
        dynColor.set(light.color, i * 3);
      }
      lights.length = 0;
      return count;
    }

    function bindLitProgram(entry, lightCount) {
      const u = entry.uniforms;
      gl.useProgram(entry.program);
      gl.uniformMatrix4fv(u.uViewProj, false, viewProj);
      gl.uniform1i(u.uAlbedoTex, 0);
      gl.uniform1i(u.uNormalTex, 1);
      gl.uniform1i(u.uLightColorTex, 2);
      gl.uniform1i(u.uLightDirTex, 3);
      gl.uniform1i(u.uWallDistTex, 4);
      gl.uniform1f(u.uWallHeight, worldmesh.WALL_HEIGHT);
      gl.uniform2fv(u.uLightGridInvSize, world.lightField.invSize);
      gl.uniform3fv(u.uAmbient, look.ambient);
      gl.uniform1f(u.uSiteLight, look.siteLight);
      gl.uniform3fv(u.uCamPos, camPos);
      gl.uniform3fv(u.uFogFrom, look.fogFrom || camPos);
      gl.uniform3fv(u.uFogColor, look.fogColor);
      gl.uniform1f(u.uFogDensity, look.fogDensity);
      gl.uniform1f(u.uEmissiveBoost, look.emissiveBoost);
      gl.uniform1i(u.uDynCount, lightCount);
      gl.uniform4fv(u.uDynPos, dynPos);
      gl.uniform3fv(u.uDynColor, dynColor);
      // LAB
      const { lab } = look;
      gl.uniform4f(u.uLab, lab.detail, lab.ao, lab.rim, lab.fog);
      gl.uniform4f(u.uLab2, lab.shadow, lab.contact, 0, 0);
      gl.uniform1i(u.uShadowTex, 5);
      gl.uniformMatrix4fv(u.uShadowMatrix, false, shadowMap.matrix);
      gl.uniform1i(u.uPrimDepthTex, 6);
      gl.uniformMatrix4fv(u.uLabCam, false, cameraWorld);
      setContactLens(u, NEAR, FAR, lens.fov, 0.17);
    }

    // LAB: the lens the models' depth was drawn through, and how far the contact occlusion reaches.
    function setContactLens(u, near, far, fov, reach) {
      const tan = Math.tan(fov / 2);
      gl.uniform4f(u.uLabLens, near, far, tan * lens.aspect, tan);
      gl.uniform4f(u.uLabScreen, 1 / targets.width, 1 / targets.height, reach, 0);
    }

    function bindSceneTextures() {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, surface.albedo);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, surface.normal);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, world.lightField.colorTex);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, world.lightField.dirTex);
      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_2D, world.lightField.distTex);
      // LAB
      gl.activeTexture(gl.TEXTURE5);
      gl.bindTexture(gl.TEXTURE_2D, shadowMap.texture);
      gl.activeTexture(gl.TEXTURE6);
      gl.bindTexture(gl.TEXTURE_2D, targets.primDepth.texture);
    }

    function drawParticles(system) {
      const u = programs.particle.uniforms;
      gl.useProgram(programs.particle.program);
      gl.uniformMatrix4fv(u.uView, false, view);
      gl.uniformMatrix4fv(u.uProj, false, proj);
      return system.draw();
    }

    function drawFullscreen() {
      gl.bindVertexArray(fullscreenVao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function runBloom() {
      const down = programs.bloomDown;
      gl.useProgram(down.program);
      gl.uniform1i(down.uniforms.uSrc, 0);
      gl.activeTexture(gl.TEXTURE0);
      let source = targets.resolve;
      targets.bloom.forEach((target, level) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
        gl.viewport(0, 0, target.width, target.height);
        gl.bindTexture(gl.TEXTURE_2D, source.texture);
        gl.uniform2f(down.uniforms.uTexel, 1 / source.width, 1 / source.height);
        gl.uniform1f(down.uniforms.uThreshold, level === 0 ? look.bloomThreshold : -1);
        drawFullscreen();
        source = target;
      });

      const up = programs.bloomUp;
      gl.useProgram(up.program);
      gl.uniform1i(up.uniforms.uSrc, 0);
      gl.uniform1f(up.uniforms.uWeight, 1);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      for (let level = BLOOM_LEVELS - 1; level > 0; level -= 1) {
        const from = targets.bloom[level];
        const to = targets.bloom[level - 1];
        gl.bindFramebuffer(gl.FRAMEBUFFER, to.framebuffer);
        gl.viewport(0, 0, to.width, to.height);
        gl.bindTexture(gl.TEXTURE_2D, from.texture);
        gl.uniform2f(up.uniforms.uTexel, 1 / from.width, 1 / from.height);
        drawFullscreen();
      }
      gl.disable(gl.BLEND);
    }

    // The game lens's field top to bottom, in radians. First person never changes it.
    function setLens(fov = VERTICAL_FOV) {
      if (fov !== lens.fov) {
        lens.fov = fov;
        lens.aspect = 0;
      }
    }

    // camera: { x, y, z, yaw, pitch, roll } in world space (y up; yaw is the sim angle).
    // The frame's first call: it also fits the targets and the lens to the canvas as it now stands.
    function setCamera(camera) {
      resize();
      mat4.identity(view);
      mat4.rotateZ(view, view, camera.roll);
      mat4.rotateX(view, view, -camera.pitch);
      mat4.rotateY(view, view, camera.yaw + Math.PI / 2);
      mat4.translate(view, view, -camera.x, -camera.y, -camera.z);
      mat4.multiply(viewProj, proj, view);
      mat4.multiply(viewmodelViewProj, viewmodelProj, view);

      mat4.identity(cameraWorld);
      mat4.translate(cameraWorld, cameraWorld, camera.x, camera.y, camera.z);
      mat4.rotateY(cameraWorld, cameraWorld, -camera.yaw - Math.PI / 2);
      mat4.rotateX(cameraWorld, cameraWorld, camera.pitch);
      mat4.rotateZ(cameraWorld, cameraWorld, -camera.roll);
      camPos[0] = camera.x;
      camPos[1] = camera.y;
      camPos[2] = camera.z;
      // LAB: the shadow map is centred on what the lens looks at: where its line of sight meets
      // the floor when it looks down, or else a few cells ahead of it.
      const ahead = [Math.cos(camera.yaw) * Math.cos(camera.pitch), Math.sin(camera.pitch), Math.sin(camera.yaw) * Math.cos(camera.pitch)];
      const reach = ahead[1] < -0.25 ? camera.y / -ahead[1] : 6;
      look.lab.focus = [camera.x + ahead[0] * reach, camera.z + ahead[2] * reach];
    }

    // A world point on the viewmodel, moved to where it appears through the game lens, so tracers
    // and muzzle lights start at the muzzle the player sees.
    // World point to normalised device coordinates. out = [x, y, w]; w <= 0 means behind the camera.
    function projectToScreen(out, x, y, z) {
      const m = viewProj;
      const w = m[3] * x + m[7] * y + m[11] * z + m[15];
      out[0] = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w;
      out[1] = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w;
      out[2] = w;
      return out;
    }

    // Where the line of sight through a point of the picture meets a level plane. nx, ny: the
    // point, -1 to 1 across and up the picture. Returns null where the line never comes down to it.
    function floorPoint(out, nx, ny, height) {
      const tan = Math.tan(lens.fov / 2);
      const vx = nx * tan * lens.aspect;
      const vy = ny * tan;
      const m = cameraWorld;
      const dx = m[0] * vx + m[4] * vy - m[8];
      const dy = m[1] * vx + m[5] * vy - m[9];
      const dz = m[2] * vx + m[6] * vy - m[10];
      if (dy >= 0) {
        return null;
      }
      const t = (height - camPos[1]) / dy;
      out[0] = camPos[0] + dx * t;
      out[1] = height;
      out[2] = camPos[2] + dz * t;
      return out;
    }

    function viewmodelToScene(out, x, y, z) {
      mat4.transformPoint(viewPoint, view, x, y, z);
      return mat4.transformPoint(
        out, cameraWorld, viewPoint[0] * VIEWMODEL_SCALE, viewPoint[1] * VIEWMODEL_SCALE, viewPoint[2],
      );
    }

    // fx: { time, flash: [r, g, b, a], chromatic, derez: 0..1, black: 0..1 }
    function render(fx) {
      if (!world || !targets) {
        throw new Error("Renderer has no world or no camera. Call setWorld and setCamera first.");
      }
      let drawCalls = 0;
      const lightCount = packLights();

      // LAB
      if (look.lab.shadow > 0) {
        drawShadowMap();
        drawCalls += 1;
      }
      if (look.lab.contact > 0) {
        drawDepth(targets.primDepth.framebuffer, targets.width, targets.height, worldBatch, viewProj);
        drawCalls += 1;
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, targets.msaa.framebuffer);
      gl.viewport(0, 0, targets.width, targets.height);
      const beyond = look.voidColor || look.fogColor;
      gl.clearColor(beyond[0], beyond[1], beyond[2], 1);
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.enable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      bindSceneTextures();

      bindLitProgram(programs.world, lightCount);
      const { cut } = look;
      if (cut.radius > 0) {
        projectToScreen(screenPoint, cut.from[0], cut.from[1], cut.from[2]);
        gl.uniform3f(
          programs.world.uniforms.uCutScreen,
          (screenPoint[0] * 0.5 + 0.5) * targets.width, (screenPoint[1] * 0.5 + 0.5) * targets.height, (cut.radius * targets.height) / 720,
        );
        projectToScreen(screenPoint, cut.to[0], cut.to[1], cut.to[2]);
        gl.uniform2f(programs.world.uniforms.uCutScreenTo, (screenPoint[0] * 0.5 + 0.5) * targets.width, (screenPoint[1] * 0.5 + 0.5) * targets.height);
        gl.uniform3fv(programs.world.uniforms.uCutAt, cut.from);
        gl.uniform3fv(programs.world.uniforms.uCutTo, cut.to);
        // The way the lens looks, out of the view matrix's third row.
        gl.uniform3f(programs.world.uniforms.uCutDir, -view[2], -view[6], -view[10]);
      } else {
        gl.uniform3f(programs.world.uniforms.uCutScreen, 0, 0, 0);
      }
      gl.bindVertexArray(world.mesh.vao);
      gl.drawArrays(gl.TRIANGLES, 0, world.mesh.vertexCount);
      drawCalls += 1;

      // What shows through walls is drawn now, while the world is all that has been drawn, and
      // only where the world is in front of a shape. It shows as a line round it: the shapes are
      // first marked in the stencil and not drawn, then drawn grown by the line's width wherever
      // no mark is. A figure of many parts gets one line round the whole of it that way, and the
      // brighter of two lines is kept where they cross.
      gl.useProgram(programs.ghost.program);
      gl.uniformMatrix4fv(programs.ghost.uniforms.uViewProj, false, viewProj);
      gl.depthFunc(gl.GREATER);
      gl.depthMask(false);
      gl.enable(gl.STENCIL_TEST);
      gl.stencilFunc(gl.ALWAYS, 1, 0xff);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
      gl.colorMask(false, false, false, false);
      gl.uniform1f(programs.ghost.uniforms.uGrow, 0);
      drawCalls += ghostBatch.draw();
      gl.colorMask(true, true, true, true);
      gl.stencilFunc(gl.NOTEQUAL, 1, 0xff);
      gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
      gl.uniform1f(programs.ghost.uniforms.uGrow, look.ghostLine);
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.MAX);
      drawCalls += ghostBatch.draw();
      gl.blendEquation(gl.FUNC_ADD);
      gl.disable(gl.BLEND);
      gl.disable(gl.STENCIL_TEST);
      gl.depthMask(true);
      gl.depthFunc(gl.LEQUAL);

      bindLitProgram(programs.prim, lightCount);
      gl.uniform1f(programs.prim.uniforms.uRigLayer, textures.LAYERS.rigMetal);
      gl.uniform1f(programs.prim.uniforms.uTexelDensity, look.rigTexelDensity);
      drawCalls += worldBatch.draw();

      gl.enable(gl.BLEND);
      gl.depthMask(false);
      gl.disable(gl.CULL_FACE);
      gl.blendFunc(gl.DST_COLOR, gl.ZERO);
      gl.useProgram(programs.shadow.program);
      gl.uniformMatrix4fv(programs.shadow.uniforms.uViewProj, false, viewProj);
      gl.uniform3fv(programs.shadow.uniforms.uFogFrom, look.fogFrom || camPos);
      gl.uniform1f(programs.shadow.uniforms.uFogDensity, look.fogDensity);
      // LAB: with the shadow map on, the round blobs under bodies are not drawn.
      if (!(look.lab.shadow > 0)) {
        drawCalls += shadows.draw();
      }

      gl.blendFunc(gl.ONE, gl.ONE);
      drawCalls += drawParticles(worldParticles);

      // The viewmodel is drawn over a cleared depth buffer so it never clips into walls.
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      gl.enable(gl.CULL_FACE);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      // LAB: the viewmodel's own depth, through its own lens, takes the models' place.
      if (look.lab.contact > 0) {
        drawDepth(targets.primDepth.framebuffer, targets.width, targets.height, viewBatch, viewmodelViewProj);
        gl.bindFramebuffer(gl.FRAMEBUFFER, targets.msaa.framebuffer);
        gl.viewport(0, 0, targets.width, targets.height);
        gl.enable(gl.CULL_FACE);
        drawCalls += 1;
      }
      gl.useProgram(programs.prim.program);
      setContactLens(programs.prim.uniforms, 0.02, 8, VIEWMODEL_FOV, 0.03);
      gl.uniformMatrix4fv(programs.prim.uniforms.uViewProj, false, viewmodelViewProj);
      gl.uniform1f(programs.prim.uniforms.uTexelDensity, look.viewmodelTexelDensity);
      drawCalls += viewBatch.draw();
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      gl.disable(gl.CULL_FACE);
      drawCalls += drawParticles(viewParticles);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
      gl.disable(gl.DEPTH_TEST);

      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, targets.msaa.framebuffer);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, targets.resolve.framebuffer);
      gl.blitFramebuffer(
        0, 0, targets.width, targets.height,
        0, 0, targets.width, targets.height,
        gl.COLOR_BUFFER_BIT, gl.NEAREST,
      );

      runBloom();
      drawCalls += BLOOM_LEVELS * 2 - 1;

      const composite = programs.composite;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, targets.width, targets.height);
      gl.useProgram(composite.program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, targets.resolve.texture);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, targets.bloom[0].texture);
      gl.uniform1i(composite.uniforms.uScene, 0);
      gl.uniform1i(composite.uniforms.uBloom, 1);
      gl.uniform2f(composite.uniforms.uResolution, targets.width, targets.height);
      gl.uniform1f(composite.uniforms.uTime, fx.time);
      gl.uniform1f(composite.uniforms.uExposure, look.exposure);
      gl.uniform1f(composite.uniforms.uBloomStrength, look.bloomStrength);
      gl.uniform1f(composite.uniforms.uChromatic, look.chromatic + fx.chromatic);
      gl.uniform1f(composite.uniforms.uVignette, look.vignette);
      gl.uniform1f(composite.uniforms.uGrain, look.grain);
      gl.uniform4fv(composite.uniforms.uFlash, fx.flash);
      gl.uniform1f(composite.uniforms.uDerez, fx.derez);
      gl.uniform1f(composite.uniforms.uBlack, fx.black);
      drawFullscreen();
      gl.bindVertexArray(null);
      drawCalls += 1;

      worldBatch.clear();
      ghostBatch.clear();
      viewBatch.clear();
      shadows.clear();
      return { drawCalls, width: targets.width, height: targets.height };
    }

    return {
      gl,
      look,
      lens,
      surface,
      worldBatch,
      ghostBatch,
      viewBatch,
      worldParticles,
      viewParticles,
      shadows,
      cameraWorld,
      setWorld,
      setLens,
      setCamera,
      floorPoint,
      viewmodelToScene,
      projectToScreen,
      addLight,
      render,
    };
  }

  RC.render.createRenderer = createRenderer;
})();
