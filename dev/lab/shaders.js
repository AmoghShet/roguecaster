"use strict";

// Dev only: the look-dev lab (dev/shot.html?lab=1). Loaded after js/render/shaders.js, before the
// lab's renderer. Replaces RC.render.shaders with a set in which the model shader (PRIM) and the
// fog are forked. Every fork is behind a switch (uLab, uLab2), and with every switch at 0 each
// shader computes what the game's computes.
//   uLab.x  detail   procedural surface on rig parts: noise, worn and bevelled edges, panel seams,
//                    a derived normal, roughness by material
//   uLab.y  ao       occlusion on models: the world's distance-to-wall field, the floor, and an
//                    ambient that is darker from below
//   uLab.z  rim      strength added to the rim light, which then takes the room's light for colour
//   uLab.w  fog      light carried by the air: marched through the baked light field, plus a halo
//                    round each live light
//   uLab2.x shadow   a shadow map from one soft key light (lab renderer)
//   uLab2.y contact  screen-space occlusion from the models' own depth (lab renderer): a model's
//                    parts on each other, and models on the floor and walls beside them
(function () {
  const game = window.RC.render.shaders;
  const { MAX_DYNAMIC_LIGHTS } = game;

  const LAB_COMMON = `
uniform vec4 uLab;
uniform vec4 uLab2;
uniform sampler2D uShadowTex;
uniform mat4 uShadowMatrix;
uniform sampler2D uPrimDepthTex;
// The lens: its place and axes in the world; near, far, tan(half its field) across and up;
// 1 / the picture's width and height, and how far the contact occlusion reaches in the world.
uniform mat4 uLabCam;
uniform vec4 uLabLens;
uniform vec4 uLabScreen;

float labHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float labNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(labHash(i), labHash(i + vec2(1.0, 0.0)), f.x), mix(labHash(i + vec2(0.0, 1.0)), labHash(i + vec2(1.0, 1.0)), f.x), f.y);
}

// Light the air carries between the eye and P. The site's lamps: the baked light field sampled
// along the line of sight, inside the storey (the lens of the overhead view is far above it).
// Live lights: the closed form for a point light seen along a ray.
vec3 labInscatter(vec3 P) {
  vec3 ro = uCamPos;
  vec3 rd = P - ro;
  float len = length(rd);
  rd /= max(len, 1e-4);
  float near = ro.y > uWallHeight && rd.y < 0.0 ? (uWallHeight - ro.y) / rd.y : 0.0;
  float far = min(len, near + 26.0);
  vec3 sum = vec3(0.0);
  const int STEPS = 10;
  float dt = (far - near) / float(STEPS);
  float jitter = labHash(gl_FragCoord.xy);
  for (int i = 0; i < STEPS; i += 1) {
    float t = near + (float(i) + jitter) * dt;
    vec3 p = ro + rd * t;
    vec4 baked = texture(uLightColorTex, p.xz * uLightGridInvSize);
    // Thickest under the lamps, thinning toward the floor.
    float hang = mix(0.35, 1.0, smoothstep(0.0, 1.2, p.y));
    // The air shows where the light is strong: round the lamps, not evenly through the room.
    float strong = min(max(baked.r, max(baked.g, baked.b)), 2.5);
    sum += baked.rgb * strong * hang * dt * exp(-(t - near) * 0.06);
  }
  sum *= uSiteLight * 0.009;
  for (int i = 0; i < uDynCount; i += 1) {
    vec3 toLight = uDynPos[i].xyz - ro;
    float b = dot(toLight, rd);
    float c = sqrt(max(dot(toLight, toLight) - b * b, 1e-4));
    float along = (atan((len - b) / c) - atan(-b / c)) / c;
    float reach = clamp(1.0 - c / uDynPos[i].w, 0.0, 1.0);
    sum += uDynColor[i] * along * reach * reach * 0.012;
  }
  return sum;
}

// 1 where the key light reaches P, less where a model stands in its way. Twenty-five taps over a
// patch about a hand wide, so its edge is soft.
float labShadow(vec3 P, vec3 Ng) {
  vec4 at = uShadowMatrix * vec4(P + Ng * 0.03, 1.0);
  vec3 uvz = at.xyz * 0.5 + 0.5;
  if (uvz.x <= 0.0 || uvz.x >= 1.0 || uvz.y <= 0.0 || uvz.y >= 1.0 || uvz.z >= 1.0) {
    return 1.0;
  }
  float lit = 0.0;
  vec2 texel = vec2(1.0 / 1024.0);
  for (int y = -2; y <= 2; y += 1) {
    for (int x = -2; x <= 2; x += 1) {
      float depth = texture(uShadowTex, uvz.xy + vec2(float(x), float(y)) * texel * 1.5).r;
      lit += uvz.z - 0.0035 > depth ? 0.0 : 1.0;
    }
  }
  return lit / 25.0;
}

// How much of the half-space over P the models' parts close off, close by. The models' depth is
// read at sixteen points round this pixel; each is put back in the world, and counts by how far
// above the surface it stands and how near it is.
float labContact(vec3 P, vec3 Ng) {
  float reach = uLabScreen.z;
  float mine = dot(P - uLabCam[3].xyz, -uLabCam[2].xyz);
  float radius = clamp(reach / (max(mine, 1e-3) * uLabLens.w * 2.0 * uLabScreen.y), 3.0, 72.0);
  float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
  float closed = 0.0;
  const int TAPS = 16;
  for (int i = 0; i < TAPS; i += 1) {
    float a = turn + float(i) * 2.3999632;
    float r = radius * sqrt((float(i) + 0.5) / float(TAPS));
    vec2 uv = (gl_FragCoord.xy + vec2(cos(a), sin(a)) * r) * uLabScreen.xy;
    float depth = texture(uPrimDepthTex, uv).r;
    if (depth >= 1.0) {
      continue;
    }
    float away = 2.0 * uLabLens.x * uLabLens.y / (uLabLens.y + uLabLens.x - (depth * 2.0 - 1.0) * (uLabLens.y - uLabLens.x));
    vec2 ndc = uv * 2.0 - 1.0;
    vec3 there = (uLabCam * vec4(ndc.x * uLabLens.z * away, ndc.y * uLabLens.w * away, -away, 1.0)).xyz;
    vec3 v = there - P;
    float dist = length(v);
    closed += max(dot(Ng, v) / max(dist, 1e-4) - 0.14, 0.0) * (1.0 - smoothstep(reach * 0.55, reach * 1.5, dist));
  }
  return 1.0 - min(closed / float(TAPS) * 2.6, 0.62);
}
`;

  const LIGHTING = game.PRIM_FS.slice(game.PRIM_FS.indexOf("uniform sampler2D uLightColorTex;"), game.PRIM_FS.indexOf("in vec3 vPos;"));
  const HEADER = game.PRIM_FS.slice(0, game.PRIM_FS.indexOf("uniform sampler2D uLightColorTex;"));

  // The world as the game draws it, with the lab's fog and shadow laid over it.
  const WORLD_FS = game.WORLD_FS
    .replace("in vec3 vPos;", `${LAB_COMMON}\nin vec3 vPos;`)
    .replace(
      "vec3 color = shadeSurface(vPos, N, Ng, albedo.rgb, normalSample.a, surfaceAo(vPos, Ng));",
      "vec3 color = shadeSurface(vPos, N, Ng, albedo.rgb, normalSample.a, surfaceAo(vPos, Ng) * mix(1.0, mix(0.42, 1.0, labShadow(vPos, Ng)), uLab2.x) * mix(1.0, labContact(vPos, Ng), uLab2.y));",
    )
    .replace("outColor = vec4(applyFog(color, vPos), 1.0);", "outColor = vec4(applyFog(color, vPos) + labInscatter(vPos) * uLab.w, 1.0);");
  if (WORLD_FS === game.WORLD_FS || !WORLD_FS.includes("labShadow(vPos, Ng)") || !WORLD_FS.includes("labInscatter(vPos) * uLab.w")) {
    throw new Error("The lab could not fork the world shader: the game's has changed.");
  }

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
// Where this point is in the part's own box (-0.5 to 0.5 each way; the distance to an edge is
// worked out per pixel from it, since |x| does not interpolate across a face); the part's size;
// which of its axes this face looks along; its material.
out vec3 vLocal;
flat out vec3 vSize;
flat out vec3 vFaceAxis;
flat out float vMaterial;
// The part's own three axes, in the world.
flat out vec3 vAxisX;
flat out vec3 vAxisY;
flat out vec3 vAxisZ;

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
  // The rim number carries the material: 10 x material + rim (dev/lab/materials.js).
  float material = floor(aFx.y / 10.0 + 0.001);
  vFx = vec4(aFx.x, aFx.y - material * 10.0, aFx.z, aFx.w);
  vMaterial = material;
  vSize = sqrt(scale2);
  vAxisX = aM0.xyz / vSize.x;
  vAxisY = aM1.xyz / vSize.y;
  vAxisZ = aM2.xyz / vSize.z;
  vLocal = aPos;
  vFaceAxis = an;
  gl_Position = uViewProj * world;
}
`;

  const PRIM_FS = `${HEADER}
${LIGHTING}
${LAB_COMMON}
in vec3 vPos;
in vec3 vNormal;
in vec2 vUv;
in vec4 vColor;
in vec4 vFx;
in vec3 vLocal;
flat in vec3 vSize;
flat in vec3 vFaceAxis;
flat in float vMaterial;
flat in vec3 vAxisX;
flat in vec3 vAxisY;
flat in vec3 vAxisZ;
uniform sampler2DArray uAlbedoTex;
uniform sampler2DArray uNormalTex;
uniform float uRigLayer;
uniform float uEmissiveBoost;
uniform float uTexelDensity;
out vec4 outColor;

// shadeSurface with a highlight whose width and strength are the surface's own, an ambient that
// can be shaped, and the baked light handed back for the rim. With power 28, hemi 1 and ao 1 it
// is shadeSurface.
vec3 shadeModel(vec3 P, vec3 N, vec3 Ng, vec3 albedo, float power, float spec, float ao, float hemi, out vec3 roomLight) {
  vec3 V = normalize(uCamPos - P);
  vec2 gridUv = (P.xz + Ng.xz * 0.3) * uLightGridInvSize;
  vec4 baked = texture(uLightColorTex, gridUv);
  baked.rgb *= uSiteLight;
  vec2 bakedDir = texture(uLightDirTex, gridUv).rg;
  roomLight = baked.rgb;

  vec3 toLight = vec3(bakedDir.x, (baked.a - P.y) * 0.9, bakedDir.y);
  float directionality = clamp(length(toLight), 0.0, 1.0);
  vec3 L = toLight / max(length(toLight), 1e-4);
  float ndl = max(dot(N, L), 0.0);
  vec3 diffuse = baked.rgb * mix(1.0, 0.3 + 1.35 * ndl, directionality);
  vec3 H = normalize(L + V);
  // A tighter highlight is a brighter one: the same light in a smaller patch.
  float gain = (power + 8.0) / 36.0;
  vec3 specular = baked.rgb * pow(max(dot(N, H), 0.0), power) * gain * spec * directionality * 1.4;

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
    specular += uDynColor[i] * atten * pow(max(dot(N, Hd), 0.0), power) * gain * spec;
  }

  return albedo * (uAmbient * mix(0.4, 1.0, uSiteLight) * hemi + diffuse) * ao + specular * ao;
}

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
  float power = 28.0;
  float spec = normalSample.a;

  // ---- Surface detail, for parts that have a material (paint 1, steel 2, dark 3, bone 4).
  float material = vMaterial;
  float detail = uLab.x * step(0.5, material) * step(material, 4.5);
  // A texel of this model, in the world's units and as a grid over the face.
  float texel = 1.0 / (64.0 * uTexelDensity);
  vec2 tuv = vUv * 64.0;
  vec2 cell = floor(tuv);
  // The two of the part's axes that lie in this face, in the order its texture runs along them.
  bool faceX = vFaceAxis.x > vFaceAxis.y && vFaceAxis.x > vFaceAxis.z;
  bool faceY = !faceX && vFaceAxis.y > vFaceAxis.z;
  vec3 axisU = faceX ? vAxisZ : vAxisX;
  vec3 axisV = faceY ? vAxisZ : vAxisY;
  float localU = faceX ? vLocal.z : vLocal.x;
  float localV = faceY ? vLocal.z : vLocal.y;
  float sizeU = faceX ? vSize.z : vSize.x;
  float sizeV = faceY ? vSize.z : vSize.y;
  // Texels in from the face's edge along each, and the way inward along each.
  float qu = (0.5 - abs(localU)) * sizeU / texel;
  float qv = (0.5 - abs(localV)) * sizeV / texel;
  vec3 inU = -sign(localU) * axisU;
  vec3 inV = -sign(localV) * axisV;
  float edge = min(qu, qv);
  vec3 inward = qu < qv ? inU : inV;
  float narrow = min(sizeU, sizeV) / texel;
  // How many texels a pixel covers here. A line is drawn with an edge that soft; what is finer
  // than a pixel fades out, since far off it would only shimmer.
  float lod = max(fwidth(tuv.x), fwidth(tuv.y));
  float soft = max(lod, 0.05) * 0.8;
  float fine = 1.0 - smoothstep(0.9, 2.2, lod);
  float near = 1.0 - smoothstep(1.3, 3.2, lod);
  float blotch = labNoise(tuv / 6.0 + material * 13.0);
  float cloud = labNoise(tuv / 22.0 + 31.0);
  float grit = mix(0.5, labHash(cell), fine);
  // The outermost texel of a face is its edge, and the wear on it goes further in here and there.
  float rimLine = 1.0 - smoothstep(1.0 - soft, 1.0 + soft, edge);
  float worn = 0.65 * labNoise(tuv / 14.0 + material * 5.0) + 0.35 * blotch;
  float wearWide = 3.6 * smoothstep(0.56, 0.8, worn);
  float wear = 1.0 - smoothstep(wearWide - soft, wearWide + soft, edge);
  // Dirt lies in broad patches, and more of it low down.
  float grime = smoothstep(0.55, 0.9, cloud) * mix(1.0, 0.5, smoothstep(0.1, 0.7, vPos.y));
  // A face wide enough carries a panel: a line cut a few texels in from its edge and, on the
  // widest, a bolt in each corner.
  float wide = step(28.0, narrow);
  float inset = mix(2.5, 4.0, wide);
  float panel = step(14.0, narrow) * near;
  float seam = panel * (smoothstep(inset - soft, inset + soft, edge) - smoothstep(inset + 1.0 - soft, inset + 1.0 + soft, edge));
  vec2 fromBolt = vec2(qu, qv) - 8.5;
  float boltR = length(fromBolt);
  float bolt = panel * wide * (1.0 - smoothstep(1.1 - soft, 1.1 + soft, boltR));
  // How much the casting's own unevenness turns the normal.
  float uneven = 0.0;
  if (detail > 0.5) {
    if (material < 1.5) {
      vec3 bare = mix(vec3(0.3, 0.31, 0.34), base, 0.25) * (0.85 + 0.3 * grit);
      base *= 0.93 + 0.1 * cloud + 0.05 * (grit - 0.5);
      base = mix(base, base * 0.6, grime * 0.7);
      base *= 1.0 - 0.5 * seam;
      base = mix(base, base * 1.22 + 0.015, rimLine * 0.55);
      base = mix(base, bare, wear * 0.85);
      base = mix(base, bare * 1.1, bolt);
      float metal = max(wear, bolt);
      power = mix(28.0, 72.0, metal);
      spec *= mix(1.0, 1.7, metal) * (1.0 - 0.4 * grime);
      uneven = 0.07;
    } else if (material < 2.5) {
      // Brushed: fine streaks along the face.
      float brush = mix(0.5, labHash(vec2(floor(cell.x / 7.0), cell.y)), fine);
      base *= 0.9 + 0.14 * brush + 0.06 * cloud;
      base = mix(base, base * 0.6, grime * 0.6);
      base *= 1.0 - 0.45 * seam;
      base = mix(base, base * 1.35 + 0.03, rimLine * 0.6);
      base = mix(base, base * 0.7, bolt);
      power = mix(64.0, 28.0, grime);
      spec = spec * mix(1.5, 0.6, grime) + 0.4 * rimLine;
      uneven = 0.1;
    } else if (material < 3.5) {
      base *= 0.9 + 0.18 * grit;
      base = mix(base, base * 1.3 + 0.012, rimLine * 0.5);
      power = 12.0;
      spec *= 0.35;
      uneven = 0.05;
    } else {
      base *= 0.93 + 0.1 * cloud + 0.05 * (grit - 0.5);
      base = mix(base, base * 0.7, grime * 0.5);
      base = mix(base, base * 1.15 + 0.03, rimLine * 0.5);
      power = 20.0;
      spec *= 0.6;
      uneven = 0.09;
    }
  }
  // The normal, turned by the slope of what the surface is taken to be: its edge rounded over,
  // the panel line cut in, a bolt's head domed, the casting uneven. Each slope is worked out as
  // it is (not from one pixel to the next, which breaks a slanted line into steps).
  float bevel = 0.8 * (1.0 - smoothstep(0.0, 1.7, edge)) * near;
  float across = (edge - inset - 0.5) * 2.0;
  float groove = panel * 0.75 * clamp(across * 2.5, -1.0, 1.0) * (1.0 - smoothstep(0.9, 1.25, abs(across)));
  float dome = panel * wide * 0.8 * smoothstep(0.15, 0.9, boltR) * (1.0 - smoothstep(1.0, 1.7, boltR));
  vec3 domeDir = (fromBolt.x * inU + fromBolt.y * inV) / max(boltR, 1e-3);
  vec2 grain = tuv / 3.0 + material * 7.0;
  vec2 slope = vec2(labNoise(grain + vec2(0.34, 0.0)), labNoise(grain + vec2(0.0, 0.34))) - labNoise(grain);
  vec3 tilt = -inward * (bevel + groove) + domeDir * dome - (slope.x * axisU + slope.y * axisV) * uneven * near;
  N = normalize(N + tilt * detail);

  // ---- Occlusion on models.
  float wallDist = texture(uWallDistTex, (vPos.xz + Ng.xz * 0.2) * uLightGridInvSize).r * 0.5;
  float ao = mix(0.72, 1.0, smoothstep(0.0, 0.42, wallDist)) * mix(0.6, 1.0, smoothstep(0.0, 0.28, vPos.y)) * mix(1.0, 0.8, max(-N.y, 0.0));
  float hemi = mix(0.6, 1.12, N.y * 0.5 + 0.5);
  ao = mix(1.0, ao, uLab.y);
  hemi = mix(1.0, hemi, uLab.y);
  ao *= mix(1.0, mix(0.62, 1.0, labShadow(vPos, Ng)), uLab2.x);
  ao *= mix(1.0, labContact(vPos, Ng), uLab2.y);

  vec3 roomLight;
  vec3 color = shadeModel(vPos, N, Ng, base, power, spec, ao, hemi, roomLight);
  vec3 V = normalize(uCamPos - vPos);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  // The rim as the game has it is the part's own colour. The lab's takes the room's light.
  vec3 roomTint = roomLight / (max(roomLight.r, max(roomLight.g, roomLight.b)) + 0.3);
  color += vColor.rgb * rim * vFx.y;
  color += (vColor.rgb * 0.7 + roomTint * 0.5) * rim * uLab.z;
  color += vColor.rgb * vColor.a * uEmissiveBoost;
  color += vec3(1.0, 0.3, 0.06) * vFx.z * 5.0;
  color = applyFog(color, vPos) + labInscatter(vPos) * uLab.w;
  color = mix(color, vec3(1.7, 1.55, 1.4), vFx.x);
  outColor = vec4(color, 1.0);
}
`;

  // Depth alone, from the key light: what the shadow map is made of.
  const SHADOW_MAP_VS = `${HEADER}
in vec3 aPos;
in vec4 aM0;
in vec4 aM1;
in vec4 aM2;
in vec4 aM3;
uniform mat4 uViewProj;

void main() {
  gl_Position = uViewProj * (mat4(aM0, aM1, aM2, aM3) * vec4(aPos, 1.0));
}
`;
  const SHADOW_MAP_FS = `${HEADER}
out vec4 outColor;

void main() {
  outColor = vec4(1.0);
}
`;

  window.RC.render.shaders = { ...game, WORLD_FS, PRIM_VS, PRIM_FS, SHADOW_MAP_VS, SHADOW_MAP_FS };
})();
