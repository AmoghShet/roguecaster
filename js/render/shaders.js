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
// How much of a room's own light its fog takes on.
uniform float uFogGlow;

// Left by shadeSurface for what comes after it: the site's light where the surface is.
vec3 roomLight;

// gloss: the highlight's power (28 is the plain surface). sky: how much of the ambient the
// surface is open to (1 is all of it).
vec3 shadeSurface(vec3 P, vec3 N, vec3 Ng, vec3 albedo, float specMask, float gloss, float ao, float sky) {
  vec3 V = normalize(uCamPos - P);
  vec2 gridUv = (P.xz + Ng.xz * 0.3) * uLightGridInvSize;
  vec4 baked = texture(uLightColorTex, gridUv);
  baked.rgb *= uSiteLight;
  vec2 bakedDir = texture(uLightDirTex, gridUv).rg;
  roomLight = baked.rgb;
  // A tighter highlight is a brighter one: the same light in a smaller patch.
  float shine = specMask * (gloss + 8.0) / 36.0;

  vec3 toLight = vec3(bakedDir.x, (baked.a - P.y) * 0.9, bakedDir.y);
  float directionality = clamp(length(toLight), 0.0, 1.0);
  vec3 L = toLight / max(length(toLight), 1e-4);
  float ndl = max(dot(N, L), 0.0);
  vec3 diffuse = baked.rgb * mix(1.0, 0.3 + 1.35 * ndl, directionality);
  vec3 H = normalize(L + V);
  vec3 specular = baked.rgb * pow(max(dot(N, H), 0.0), gloss) * shine * directionality * 1.4;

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
    specular += uDynColor[i] * atten * pow(max(dot(N, Hd), 0.0), gloss) * shine;
  }

  return albedo * (uAmbient * mix(0.4, 1.0, uSiteLight) * sky + diffuse) * ao + specular * ao;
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
// It carries light: it takes on the light of the room the surface is in, most where that light is
// strong, round the lamps. Called after shadeSurface, whose light it is.
vec3 applyFog(vec3 color, vec3 P) {
  float dist = length(P - uFogFrom);
  float fog = 1.0 - exp(-pow(dist * uFogDensity, 1.5));
  float strong = min(max(roomLight.r, max(roomLight.g, roomLight.b)), 2.5);
  return mix(color, uFogColor + roomLight * (strong * uFogGlow), fog);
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
  vec3 color = shadeSurface(vPos, N, Ng, albedo.rgb, normalSample.a, 28.0, surfaceAo(vPos, Ng), 1.0);
  // The site's own lamps, vents and grates dim with it; what hostiles carry does not.
  color += albedo.rgb * albedo.a * uEmissiveBoost * mix(0.22, 1.0, uSiteLight);
  outColor = vec4(applyFog(color, vPos), 1.0);
}
`;

  // Instance layout: aM0..aM3 = model matrix columns, aColor = rgb + emissive strength,
  // aFx = (hit flash, rim strength, cast heat, surface). surface: the shape's material, plus
  // eight times its baked shade (render/rig.js): 0 is a plain shape.
  // aCorner0..3: the four corners of the vertex's face (render/primitives.js).
  const PRIM_VS = `${HEADER}
in vec3 aPos;
in vec3 aNormal;
in vec4 aM0;
in vec4 aM1;
in vec4 aM2;
in vec4 aM3;
in vec4 aColor;
in vec4 aFx;
in vec3 aCorner0;
in vec3 aCorner1;
in vec3 aCorner2;
in vec3 aCorner3;
uniform mat4 uViewProj;
uniform float uTexelDensity;
uniform float uRigLayer;
uniform float uRigSurface;
out vec3 vPos;
out vec3 vNormal;
out vec2 vUv;
out vec4 vColor;
out vec4 vFx;
// How far it is to each edge of this face, in texels: linear over the face. vEdge is read
// inside the face even at a pixel the face only partly covers (read at the pixel's middle, an
// edge's own line would come and go from pixel to pixel along it); vEdgeRun is the same, read
// at the middle, for its slope across the picture.
centroid out vec4 vEdge;
out vec4 vEdgeRun;
// The texture layer; the face's shorter side in texels (0 where the face is no rectangle); how
// much of the light the rig's other parts leave this side; the material.
flat out vec4 vSurface;
// 1 on a surface that keeps its material's full highlight, 0 on one whose highlight is dulled.
flat out float vSheen;

const float FOUR[6] = float[6](1.0, 4.0, 16.0, 64.0, 256.0, 1024.0);

float toEdge(vec3 p, vec3 a, vec3 b) {
  vec3 run = b - a;
  float run2 = dot(run, run);
  return run2 > 1e-10 ? length(cross(p - a, run)) * inversesqrt(run2) : 1e3;
}

void main() {
  mat4 M = mat4(aM0, aM1, aM2, aM3);
  mat3 turn = mat3(M);
  vec4 world = M * vec4(aPos, 1.0);
  vec3 scale2 = vec3(dot(aM0.xyz, aM0.xyz), dot(aM1.xyz, aM1.xyz), dot(aM2.xyz, aM2.xyz));
  vNormal = turn * (aNormal / scale2);
  vec3 sized = aPos * sqrt(scale2);
  vec3 an = abs(aNormal);
  vec2 uv = (an.x > an.y && an.x > an.z) ? sized.zy : (an.y > an.z ? sized.xz : sized.xy);
  vUv = uv * uTexelDensity;
  vPos = world.xyz;
  vColor = aColor;
  vFx = aFx;

  float texels = ${TEXTURE_SIZE}.0 * uTexelDensity;
  vec3 p = turn * aPos;
  vec3 c0 = turn * aCorner0;
  vec3 c1 = turn * aCorner1;
  vec3 c2 = turn * aCorner2;
  vec3 c3 = turn * aCorner3;
  vEdge = min(vec4(toEdge(p, c0, c1), toEdge(p, c1, c2), toEdge(p, c2, c3), toEdge(p, c3, c0)) * texels, 1e3);
  vEdgeRun = vEdge;
  // A triangle gives its last corner twice: only a face of four sides can carry a panel.
  vec3 side0 = c1 - c0;
  vec3 side1 = c2 - c1;
  vec3 side2 = c3 - c2;
  float wide = step(1e-10, dot(side2, side2)) * sqrt(min(dot(side0, side0), dot(side1, side1))) * texels;
  float shade = floor(aFx.w / 8.0);
  float material = aFx.w - shade * 8.0;
  vSheen = step(4095.5, shade);
  // Which of the part's six sides this face is: +x -x +y -y +z -z.
  int axis = (an.x > an.y && an.x > an.z) ? 0 : (an.y > an.z ? 1 : 2);
  int side = axis * 2 + (aNormal[axis] < 0.0 ? 1 : 0);
  float level = mod(floor(shade / FOUR[side]), 4.0);
  vSurface = vec4(material < 0.5 ? uRigLayer : uRigSurface + material, wide, 1.0 - level * 0.14, material);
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

  // A shape with a material is drawn as that material: the layer it reads gives its tone, dirt,
  // roughness and where its paint is worn; what is drawn from the face's own edges (a lighter,
  // worn, rounded edge; a panel line and its bolts on a face wide enough) is worked out here
  // from vEdge. It reads the same two textures as a plain shape and nothing else.
  const PRIM_FS = `${HEADER}
${LIGHTING}
in vec3 vPos;
in vec3 vNormal;
in vec2 vUv;
in vec4 vColor;
in vec4 vFx;
centroid in vec4 vEdge;
in vec4 vEdgeRun;
flat in vec4 vSurface;
flat in float vSheen;
uniform sampler2DArray uAlbedoTex;
uniform sampler2DArray uNormalTex;
uniform float uTexelDensity;
uniform float uEmissiveBoost;
// The rim light: how much of it is the shape's own colour, how much the room's light.
uniform vec2 uRim;
out vec4 outColor;

// The highlight of each material (none, paint, steel, dark, bone): its power with sheen, and
// without sheen its power and how much of its strength it keeps.
const float GLOSS[5] = float[5](28.0, 28.0, 64.0, 12.0, 20.0);
const float DULL_GLOSS[5] = float[5](28.0, 20.0, 28.0, 12.0, 16.0);
const float DULL[5] = float[5](1.0, 0.5, 0.55, 0.8, 0.714);

void main() {
  vec3 Ng = normalize(vNormal);
  vec3 T;
  vec3 B;
  tangentFrame(Ng, T, B);
  vec2 uv = crispUv(vUv);
  vec2 dx = dFdx(vUv);
  vec2 dy = dFdy(vUv);
  vec4 albedo = textureGrad(uAlbedoTex, vec3(uv, vSurface.x), dx, dy);
  vec4 normalSample = textureGrad(uNormalTex, vec3(uv, vSurface.x), dx, dy);
  vec3 tn = normalSample.xyz * 2.0 - 1.0;
  vec3 N = T * tn.x + B * tn.y + Ng * tn.z;
  vec3 base = albedo.rgb * vColor.rgb;
  float spec = normalSample.a;
  float gloss = 28.0;
  float ao = 1.0;
  float sky = 1.0;
  // How each edge's distance changes across the picture. The distances are linear over the
  // face, so this is the same all over it: a line drawn from it does not break into steps.
  vec4 edgeDx = dFdx(vEdgeRun);
  vec4 edgeDy = dFdy(vEdgeRun);
  vec3 posDx = dFdx(vPos);
  vec3 posDy = dFdy(vPos);
  if (vSurface.w > 0.5) {
    float edge = min(min(vEdge.x, vEdge.y), min(vEdge.z, vEdge.w));
    // Texels to a pixel here. A line is drawn with an edge that soft, and what is drawn from
    // the edges fades out where a texel is finer than a pixel: far off it would only shimmer.
    float lod = max(max(abs(dx.x), abs(dx.y)), max(abs(dy.x), abs(dy.y))) * ${TEXTURE_SIZE}.0;
    float soft = max(lod, 0.05) * 0.8;
    float near = 1.0 - smoothstep(1.0, 2.2, lod);
    // The outermost texel of a face is lighter; paint is worn to the metal further in here and there.
    float rimLine = (1.0 - smoothstep(1.0 - soft, 1.0 + soft, edge)) * near;
    float worn = 3.6 * smoothstep(0.56, 0.8, albedo.a);
    float wear = (1.0 - smoothstep(worn - soft, worn + soft, edge)) * step(vSurface.w, 1.5) * near;
    // A face 14 texels wide carries a panel line; one 28 wide carries it further in, and a bolt
    // in each corner.
    float bolted = step(27.5, vSurface.y);
    float inset = mix(2.5, 4.0, bolted);
    float panel = step(13.5, vSurface.y) * near;
    float seam = panel * (smoothstep(inset - soft, inset + soft, edge) - smoothstep(inset + 1.0 - soft, inset + 1.0 + soft, edge));
    vec4 fromBolt = vEdge - 8.5;
    vec4 bolt2 = fromBolt * fromBolt + fromBolt.yzwx * fromBolt.yzwx;
    float boltR2 = min(min(bolt2.x, bolt2.y), min(bolt2.z, bolt2.w));
    float boltR = sqrt(boltR2);
    float bolt = panel * bolted * (1.0 - smoothstep(1.1 - soft, 1.1 + soft, boltR));
    float metal = max(wear, bolt);
    base *= 1.0 - 0.5 * seam;
    base = mix(base, base * 1.25 + 0.015, rimLine * 0.55);
    base = mix(base, mix(vec3(0.3, 0.31, 0.34), base, 0.25), metal * 0.85);
    // With sheen, worn paint and a bolt shine as bare metal; without, they are as dull as the rest.
    int made = int(vSurface.w);
    gloss = mix(DULL_GLOSS[made], mix(GLOSS[made], 72.0, metal), vSheen);
    spec *= mix(DULL[made], 1.0 + 0.7 * metal, vSheen);

    // The normal leans by the slope of what the face is taken to be, edge by edge: rounded over
    // at the edge, cut in along the panel line, domed over a bolt.
    vec4 slope = 0.8 * (1.0 - smoothstep(0.0, 1.7, vEdge)) * near;
    vec4 across = (vEdge - inset - 0.5) * 2.0;
    slope += panel * 0.75 * clamp(across * 2.5, -1.0, 1.0) * (1.0 - smoothstep(0.9, 1.25, abs(across))) * step(vEdge, vec4(edge + 0.01));
    vec4 dome = step(bolt2, vec4(boltR2 + 1e-4)) * (panel * bolted * 0.8 * smoothstep(0.15, 0.9, boltR) * (1.0 - smoothstep(1.0, 1.7, boltR)) / max(boltR, 1e-3));
    slope -= (dome + dome.wxyz) * fromBolt;
    vec3 r1 = cross(posDy, Ng);
    vec3 r2 = cross(Ng, posDx);
    float det = dot(posDx, r1);
    N -= (r1 * dot(slope, edgeDx) + r2 * dot(slope, edgeDy)) * (det / (max(det * det, 1e-16) * ${TEXTURE_SIZE}.0 * uTexelDensity));

    // What the rig's other parts and the floor keep off it, and an ambient that is dimmer from below.
    ao = vSurface.z * mix(0.6, 1.0, smoothstep(0.0, 0.28, vPos.y));
    sky = mix(0.6, 1.12, normalize(N).y * 0.5 + 0.5);
  }
  N = normalize(N);
  vec3 color = shadeSurface(vPos, N, Ng, base, spec, gloss, ao, sky);
  vec3 V = normalize(uCamPos - vPos);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  vec3 roomTint = roomLight / (max(roomLight.r, max(roomLight.g, roomLight.b)) + 0.3);
  color += (vColor.rgb * uRim.x + roomTint * uRim.y) * rim * vFx.y;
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

  // Soft shadows under bodies. Instance: aBlob = (x, z, radius, strength). Drawn with multiply blending.
  // A shadow lies away from where the room's light comes from: it is read from the baked light
  // at the body, and the blob is drawn out that way as far as a body uShadowLean times as tall
  // as the blob's radius would throw it. A radius given negative is a stain on the floor, not
  // the shadow of a body: it is that size and lies where it is put.
  const SHADOW_VS = `${HEADER}
in vec2 aCorner;
in vec4 aBlob;
uniform mat4 uViewProj;
uniform vec3 uFogFrom;
uniform float uFogDensity;
uniform sampler2D uLightColorTex;
uniform sampler2D uLightDirTex;
uniform vec2 uLightGridInvSize;
uniform float uShadowLean;
out vec2 vCorner;
out float vStrength;

void main() {
  vec2 gridUv = aBlob.xy * uLightGridInvSize;
  vec2 toLight = textureLod(uLightDirTex, gridUv, 0.0).rg;
  float lightHeight = max(textureLod(uLightColorTex, gridUv, 0.0).a, 0.8);
  float radius = abs(aBlob.z);
  vec2 lean = aBlob.z < 0.0 ? vec2(0.0) : -toLight * (radius * uShadowLean / (lightHeight * 0.9));
  float thrown = length(lean);
  vec2 along = thrown > 1e-4 ? lean / thrown : vec2(1.0, 0.0);
  vec2 place = aBlob.xy + lean * 0.5 + along * (aCorner.x * (radius + thrown * 0.5)) + vec2(-along.y, along.x) * (aCorner.y * radius);
  vec3 world = vec3(place.x, 0.012, place.y);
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
