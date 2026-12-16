(function () {
  "use strict";
  const RC = globalThis.RC;

  const MAX_DYNAMIC_LIGHTS = 12;
  const TEXTURE_SIZE = 64;

  const HEADER = `#version 300 es
precision highp float;
precision highp sampler2DArray;
`;

  // Static light comes from two baked maps over the arena floor plan:
  //   uLightColorTex  rgb = irradiance, a = weighted mean height of contributing lights
  //   uLightDirTex    rg  = weighted mean horizontal direction to the lights (length = directionality)
  // Surfaces sample them slightly in front of themselves (along the geometric normal) so walls
  // read the air they face instead of their own unlit interior.
  const LIGHTING = `
uniform sampler2D uLightColorTex;
uniform sampler2D uLightDirTex;
uniform sampler2D uWallDistTex;
uniform float uWallHeight;
uniform vec2 uLightGridInvSize;
uniform vec3 uAmbient;
uniform vec3 uCamPos;
uniform vec3 uFogFrom;
uniform vec3 uFogColor;
uniform float uFogDensity;
uniform int uDynCount;
// How much of the site's own fixed lighting is on: 1 normally, near 0 in a blackout. Live lights
// (muzzle flashes, shots, pods) are not touched by it.
uniform float uSiteLight;
uniform vec4 uDynPos[${MAX_DYNAMIC_LIGHTS}];
uniform vec3 uDynColor[${MAX_DYNAMIC_LIGHTS}];

vec3 shadeSurface(vec3 P, vec3 N, vec3 Ng, vec3 albedo, float specMask, float ao) {
  vec3 V = normalize(uCamPos - P);
  vec2 gridUv = (P.xz + Ng.xz * 0.3) * uLightGridInvSize;
  vec4 baked = texture(uLightColorTex, gridUv);
  baked.rgb *= uSiteLight;
  vec2 bakedDir = texture(uLightDirTex, gridUv).rg;

  vec3 toLight = vec3(bakedDir.x, (baked.a - P.y) * 0.9, bakedDir.y);
  float directionality = clamp(length(toLight), 0.0, 1.0);
  vec3 L = toLight / max(length(toLight), 1e-4);
  float ndl = max(dot(N, L), 0.0);
  vec3 diffuse = baked.rgb * mix(1.0, 0.3 + 1.35 * ndl, directionality);
  vec3 H = normalize(L + V);
  vec3 specular = baked.rgb * pow(max(dot(N, H), 0.0), 28.0) * specMask * directionality * 1.4;

  for (int i = 0; i < uDynCount; i += 1) {
    vec3 d = uDynPos[i].xyz - P;
    float dist2 = dot(d, d);
    float radius = uDynPos[i].w;
    float window = clamp(1.0 - dist2 / (radius * radius), 0.0, 1.0);
    float atten = window * window / (1.0 + dist2 * 2.2);
    vec3 Ld = d * inversesqrt(max(dist2, 1e-5));
    float nd = max(dot(N, Ld), 0.0);
    diffuse += uDynColor[i] * atten * nd;
    vec3 Hd = normalize(Ld + V);
    specular += uDynColor[i] * atten * pow(max(dot(N, Hd), 0.0), 28.0) * specMask;
  }

  return albedo * (uAmbient * mix(0.4, 1.0, uSiteLight) + diffuse) * ao + specular * ao;
}

// Contact darkening from the baked distance-to-wall field (0..1 = 0..0.5 world units), plus the
// floor and ceiling junctions for vertical surfaces.
float surfaceAo(vec3 P, vec3 Ng) {
  float vertical = abs(Ng.y);
  float wallDist = texture(uWallDistTex, (P.xz + Ng.xz * 0.2) * uLightGridInvSize).r * 0.5;
  float ao = mix(0.42, 1.0, smoothstep(0.0, mix(0.2, 0.42, vertical), wallDist));
  float junction = mix(0.5, 1.0, smoothstep(0.0, 0.38, P.y)) * mix(0.55, 1.0, smoothstep(0.0, 0.4, uWallHeight - P.y));
  return ao * mix(junction, 1.0, vertical);
}

// Fog thickens with distance from uFogFrom: the eye in first person, the player from overhead.
vec3 applyFog(vec3 color, vec3 P) {
  float dist = length(P - uFogFrom);
  float fog = 1.0 - exp(-pow(dist * uFogDensity, 1.5));
  return mix(color, uFogColor, fog);
}

// Keeps texels hard-edged up close while antialiasing their borders, so chunky textures do not shimmer.
vec2 crispUv(vec2 uv) {
  vec2 texel = uv * ${TEXTURE_SIZE}.0;
  vec2 seam = floor(texel + 0.5);
  vec2 width = max(fwidth(texel), vec2(1e-5));
  texel = seam + clamp((texel - seam) / width, -0.5, 0.5);
  return texel / ${TEXTURE_SIZE}.0;
}

void tangentFrame(vec3 Ng, out vec3 T, out vec3 B) {
  T = abs(Ng.y) > 0.5 ? vec3(1.0, 0.0, 0.0) : normalize(cross(vec3(0.0, 1.0, 0.0), Ng));
  B = cross(Ng, T);
}
`;

  const WORLD_VS = `${HEADER}
in vec3 aPos;
in vec3 aNormal;
in float aLayer;
uniform mat4 uViewProj;
out vec3 vPos;
out vec3 vNormal;
out vec2 vUv;
out float vLayer;

void main() {
  vec3 T = abs(aNormal.y) > 0.5 ? vec3(1.0, 0.0, 0.0) : normalize(cross(vec3(0.0, 1.0, 0.0), aNormal));
  vec3 B = cross(aNormal, T);
  vUv = vec2(dot(aPos, T), dot(aPos, B));
  vPos = aPos;
  vNormal = aNormal;
  vLayer = aLayer;
  gl_Position = uViewProj * vec4(aPos, 1.0);
}
`;

  const WORLD_FS = `${HEADER}
${LIGHTING}
in vec3 vPos;
in vec3 vNormal;
in vec2 vUv;
in float vLayer;
uniform sampler2DArray uAlbedoTex;
uniform sampler2DArray uNormalTex;
uniform float uEmissiveBoost;
// The overhead view's see-through walls. The cut runs along a line on the floor, from uCutAt to
// uCutTo in the world: the two are the player's own place in a room, which makes the cut a
// circle, and the ends of the corridor it stands in otherwise. uCutScreen and uCutScreenTo: the
// same two places on the picture in pixels, and with the first the cut's radius (0 = no cut,
// which is first person). uCutDir: the way the lens looks.
uniform vec3 uCutScreen;
uniform vec2 uCutScreenTo;
uniform vec3 uCutAt;
uniform vec3 uCutTo;
uniform vec3 uCutDir;
out vec4 outColor;

void main() {
  // Within the radius of the line, what stands between the lens and the line is not drawn: all
  // of it near the middle, every other block of pixels at the rim. The floor is never cut.
  if (uCutScreen.z > 0.0 && vPos.y > 0.04) {
    vec2 run = uCutScreenTo - uCutScreen.xy;
    float along = clamp(dot(gl_FragCoord.xy - uCutScreen.xy, run) / max(dot(run, run), 0.0001), 0.0, 1.0);
    float away = distance(gl_FragCoord.xy, uCutScreen.xy + run * along);
    if (away < uCutScreen.z && dot(vPos - mix(uCutAt, uCutTo, along), uCutDir) < -0.3
      && (away < uCutScreen.z * 0.74 || mod(floor(gl_FragCoord.x * 0.5) + floor(gl_FragCoord.y * 0.5), 2.0) < 1.0)) {
      discard;
    }
  }
  vec3 Ng = normalize(vNormal);
  vec3 T;
  vec3 B;
  tangentFrame(Ng, T, B);
  float layer = floor(vLayer + 0.5);
  vec2 uv = crispUv(vUv);
  vec2 dx = dFdx(vUv);
  vec2 dy = dFdy(vUv);
  vec4 albedo = textureGrad(uAlbedoTex, vec3(uv, layer), dx, dy);
  vec4 normalSample = textureGrad(uNormalTex, vec3(uv, layer), dx, dy);
  vec3 tn = normalSample.xyz * 2.0 - 1.0;
  vec3 N = normalize(T * tn.x + B * tn.y + Ng * tn.z);
  vec3 color = shadeSurface(vPos, N, Ng, albedo.rgb, normalSample.a, surfaceAo(vPos, Ng));
  // The site's own lamps, vents and grates dim with it; what hostiles carry does not.
  color += albedo.rgb * albedo.a * uEmissiveBoost * mix(0.22, 1.0, uSiteLight);
  outColor = vec4(applyFog(color, vPos), 1.0);
}
`;

  // Instance layout: aM0..aM3 = model matrix columns, aColor = rgb + emissive strength,
  // aFx = (hit flash, rim strength, cast heat, unused).
  const PRIM_VS = `${HEADER}
in vec3 aPos;
in vec3 aNormal;
in vec4 aM0;
in vec4 aM1;
in vec4 aM2;
in vec4 aM3;
in vec4 aColor;
in vec4 aFx;
uniform mat4 uViewProj;
uniform float uTexelDensity;
out vec3 vPos;
out vec3 vNormal;
out vec2 vUv;
out vec4 vColor;
out vec4 vFx;

void main() {
  mat4 M = mat4(aM0, aM1, aM2, aM3);
  vec4 world = M * vec4(aPos, 1.0);
  vec3 scale2 = vec3(dot(aM0.xyz, aM0.xyz), dot(aM1.xyz, aM1.xyz), dot(aM2.xyz, aM2.xyz));
  vNormal = mat3(M) * (aNormal / scale2);
  vec3 sized = aPos * sqrt(scale2);
  vec3 an = abs(aNormal);
  vec2 uv = (an.x > an.y && an.x > an.z) ? sized.zy : (an.y > an.z ? sized.xz : sized.xy);
  vUv = uv * uTexelDensity;
  vPos = world.xyz;
  vColor = aColor;
  vFx = aFx;
  gl_Position = uViewProj * world;
}
`;

  // The pass that shows a shape through a wall (render/renderer.js). The same shapes as PRIM_VS
  // draws, flat, in the colour each was sent with, as strong as that colour's fourth number.
  // It has its own program, and PRIM_VS is not touched for it: a branch added there moved
  // first-person pixels.
  // uGrow: above 0, every shape is grown by this much on each side, whatever its proportions. The
  // line round a shape is what the grown shapes leave outside the true ones. A grown shape
  // reaches under the floor, and that part is no wall's to show.
  const GHOST_VS = `${HEADER}
in vec3 aPos;
in vec4 aM0;
in vec4 aM1;
in vec4 aM2;
in vec4 aM3;
in vec4 aColor;
uniform mat4 uViewProj;
uniform float uGrow;
out float vHeight;
out vec4 vColor;

void main() {
  mat4 M = mat4(aM0, aM1, aM2, aM3);
  vec4 world = M * vec4(aPos, 1.0);
  vec3 scale2 = vec3(dot(aM0.xyz, aM0.xyz), dot(aM1.xyz, aM1.xyz), dot(aM2.xyz, aM2.xyz));
  vec3 outward = sign(aPos) * inversesqrt(scale2) * uGrow;
  world.xyz += aM0.xyz * outward.x + aM1.xyz * outward.y + aM2.xyz * outward.z;
  vHeight = world.y;
  vColor = aColor;
  gl_Position = uViewProj * world;
}
`;

  const GHOST_FS = `${HEADER}
in float vHeight;
in vec4 vColor;
out vec4 outColor;

void main() {
  if (vHeight < 0.0) {
    discard;
  }
  outColor = vec4(vColor.rgb * vColor.a, 1.0);
}
`;

  const PRIM_FS = `${HEADER}
${LIGHTING}
in vec3 vPos;
in vec3 vNormal;
in vec2 vUv;
in vec4 vColor;
in vec4 vFx;
uniform sampler2DArray uAlbedoTex;
uniform sampler2DArray uNormalTex;
uniform float uRigLayer;
uniform float uEmissiveBoost;
out vec4 outColor;

void main() {
  vec3 Ng = normalize(vNormal);
  vec3 T;
  vec3 B;
  tangentFrame(Ng, T, B);
  vec2 uv = crispUv(vUv);
  vec2 dx = dFdx(vUv);
  vec2 dy = dFdy(vUv);
  vec4 albedo = textureGrad(uAlbedoTex, vec3(uv, uRigLayer), dx, dy);
  vec4 normalSample = textureGrad(uNormalTex, vec3(uv, uRigLayer), dx, dy);
  vec3 tn = normalSample.xyz * 2.0 - 1.0;
  vec3 N = normalize(T * tn.x + B * tn.y + Ng * tn.z);
  vec3 base = albedo.rgb * vColor.rgb;
  vec3 color = shadeSurface(vPos, N, Ng, base, normalSample.a, 1.0);
  vec3 V = normalize(uCamPos - vPos);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  color += vColor.rgb * rim * vFx.y;
  color += vColor.rgb * vColor.a * uEmissiveBoost;
  color += vec3(1.0, 0.3, 0.06) * vFx.z * 5.0;
  color = applyFog(color, vPos);
  color = mix(color, vec3(1.7, 1.55, 1.4), vFx.x);
  outColor = vec4(color, 1.0);
}
`;

  // Instance layout: aCenter = xyz + radius, aVel = xyz + stretch seconds, aColor = rgb + intensity.
  const PARTICLE_VS = `${HEADER}
in vec2 aCorner;
in vec4 aCenter;
in vec4 aVel;
in vec4 aColor;
uniform mat4 uView;
uniform mat4 uProj;
out vec2 vCorner;
out vec4 vColor;

void main() {
  vec3 center = (uView * vec4(aCenter.xyz, 1.0)).xyz;
  vec3 vel = mat3(uView) * aVel.xyz;
  float speed = length(vel.xy);
  vec2 dir = speed > 1e-4 ? vel.xy / speed : vec2(1.0, 0.0);
  float halfLength = aCenter.w + speed * aVel.w;
  vec2 offset = dir * aCorner.x * halfLength + vec2(-dir.y, dir.x) * aCorner.y * aCenter.w;
  vCorner = aCorner;
  // A mote at the lens would fill the screen: fade it out over the last third of a metre.
  vColor = vec4(aColor.rgb, aColor.a * smoothstep(0.08, 0.35, -center.z));
  gl_Position = uProj * vec4(center + vec3(offset, 0.0), 1.0);
}
`;

  const PARTICLE_FS = `${HEADER}
in vec2 vCorner;
in vec4 vColor;
out vec4 outColor;

void main() {
  float falloff = clamp(1.0 - dot(vCorner, vCorner), 0.0, 1.0);
  outColor = vec4(vColor.rgb * vColor.a * falloff * falloff, 1.0);
}
`;

  // Soft contact shadows under bodies. Instance: aBlob = (x, z, radius, strength). Drawn with multiply blending.
  const SHADOW_VS = `${HEADER}
in vec2 aCorner;
in vec4 aBlob;
uniform mat4 uViewProj;
uniform vec3 uFogFrom;
uniform float uFogDensity;
out vec2 vCorner;
out float vStrength;

void main() {
  vec3 world = vec3(aBlob.x + aCorner.x * aBlob.z, 0.012, aBlob.y + aCorner.y * aBlob.z);
  float dist = length(world - uFogFrom);
  vCorner = aCorner;
  vStrength = aBlob.w * exp(-pow(dist * uFogDensity, 1.5));
  gl_Position = uViewProj * vec4(world, 1.0);
}
`;

  const SHADOW_FS = `${HEADER}
in vec2 vCorner;
in float vStrength;
out vec4 outColor;

void main() {
  float shade = vStrength * smoothstep(1.0, 0.15, dot(vCorner, vCorner));
  outColor = vec4(vec3(1.0 - shade), 1.0);
}
`;

  const FULLSCREEN_VS = `${HEADER}
out vec2 vUv;

void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;

  const BLOOM_DOWN_FS = `${HEADER}
in vec2 vUv;
uniform sampler2D uSrc;
uniform vec2 uTexel;
uniform float uThreshold;
out vec4 outColor;

vec3 prefilter(vec3 c) {
  float brightness = max(c.r, max(c.g, c.b));
  float knee = uThreshold * 0.5;
  float soft = clamp(brightness - uThreshold + knee, 0.0, 2.0 * knee);
  soft = soft * soft / (4.0 * knee + 1e-4);
  return c * max(soft, brightness - uThreshold) / max(brightness, 1e-4);
}

void main() {
  vec3 a = texture(uSrc, vUv + uTexel * vec2(-2.0, 2.0)).rgb;
  vec3 b = texture(uSrc, vUv + uTexel * vec2(0.0, 2.0)).rgb;
  vec3 c = texture(uSrc, vUv + uTexel * vec2(2.0, 2.0)).rgb;
  vec3 d = texture(uSrc, vUv + uTexel * vec2(-2.0, 0.0)).rgb;
  vec3 e = texture(uSrc, vUv).rgb;
  vec3 f = texture(uSrc, vUv + uTexel * vec2(2.0, 0.0)).rgb;
  vec3 g = texture(uSrc, vUv + uTexel * vec2(-2.0, -2.0)).rgb;
  vec3 h = texture(uSrc, vUv + uTexel * vec2(0.0, -2.0)).rgb;
  vec3 i = texture(uSrc, vUv + uTexel * vec2(2.0, -2.0)).rgb;
  vec3 j = texture(uSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb;
  vec3 k = texture(uSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  vec3 l = texture(uSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb;
  vec3 m = texture(uSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb;
  vec3 color = e * 0.125 + (a + c + g + i) * 0.03125 + (b + d + f + h) * 0.0625 + (j + k + l + m) * 0.125;
  // The first pass can meet NaN/huge values from specular spikes; clamp before they smear.
  color = min(color, vec3(64.0));
  outColor = vec4(uThreshold >= 0.0 ? prefilter(color) : color, 1.0);
}
`;

  const BLOOM_UP_FS = `${HEADER}
in vec2 vUv;
uniform sampler2D uSrc;
uniform vec2 uTexel;
uniform float uWeight;
out vec4 outColor;

void main() {
  vec3 color = texture(uSrc, vUv).rgb * 4.0;
  color += texture(uSrc, vUv + uTexel * vec2(-1.0, 0.0)).rgb * 2.0;
  color += texture(uSrc, vUv + uTexel * vec2(1.0, 0.0)).rgb * 2.0;
  color += texture(uSrc, vUv + uTexel * vec2(0.0, -1.0)).rgb * 2.0;
  color += texture(uSrc, vUv + uTexel * vec2(0.0, 1.0)).rgb * 2.0;
  color += texture(uSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb;
  color += texture(uSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb;
  color += texture(uSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb;
  color += texture(uSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  outColor = vec4(color / 16.0 * uWeight, 1.0);
}
`;

  const COMPOSITE_FS = `${HEADER}
in vec2 vUv;
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform vec2 uResolution;
uniform float uTime;
uniform float uExposure;
uniform float uBloomStrength;
uniform float uChromatic;
uniform float uVignette;
uniform float uGrain;
uniform vec4 uFlash;
uniform float uDerez;
uniform float uBlack;
out vec4 outColor;

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec2 centered = vUv - 0.5;
  float r2 = dot(centered, centered);
  vec2 shift = centered * r2 * uChromatic;
  // The frame's death: the picture is rebuilt from fewer and fewer blocks, and rows of it drop out.
  vec2 uv = vUv;
  float dropout = 0.0;
  if (uDerez > 0.0) {
    float rows = mix(150.0, 16.0, uDerez);
    vec2 blocks = vec2(rows * uResolution.x / uResolution.y, rows);
    uv = (floor(vUv * blocks) + 0.5) / blocks;
    dropout = step(hash(vec2(floor(vUv.y * rows * 0.5), floor(uTime * 24.0))), uDerez * 0.3);
  }
  vec3 scene = vec3(
    texture(uScene, uv + shift).r,
    texture(uScene, uv).g,
    texture(uScene, uv - shift).b
  );
  vec3 color = scene + texture(uBloom, uv).rgb * uBloomStrength;
  color *= uExposure;
  color *= 1.0 - uVignette * smoothstep(0.08, 0.62, r2);
  color = aces(color);
  // Cool the shadows slightly so warm furnace light has something to push against.
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color = mix(color * vec3(0.94, 0.96, 1.1), color, smoothstep(0.0, 0.35, luma));
  color = pow(color, vec3(1.0 / 2.2));
  // Dying drains the colour to ember.
  float glow = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color = mix(color, glow * vec3(1.25, 0.52, 0.16), uDerez * 0.85);
  color *= (1.0 - dropout * 0.75) * (1.0 - uBlack);
  color = mix(color, uFlash.rgb, uFlash.a * (0.35 + r2 * 2.2));
  color += (hash(vUv * uResolution + fract(uTime) * 517.0) - 0.5) * uGrain;
  outColor = vec4(color, 1.0);
}
`;

  RC.render.shaders = {
    MAX_DYNAMIC_LIGHTS,
    TEXTURE_SIZE,
    WORLD_VS,
    WORLD_FS,
    PRIM_VS,
    PRIM_FS,
    GHOST_VS,
    GHOST_FS,
    PARTICLE_VS,
    PARTICLE_FS,
    SHADOW_VS,
    SHADOW_FS,
    FULLSCREEN_VS,
    BLOOM_DOWN_FS,
    BLOOM_UP_FS,
    COMPOSITE_FS,
  };
})();
