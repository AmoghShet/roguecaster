"use strict";

// Loaded before the game (dev/shot.html?run=iso&pre=1), for the isometric spike's see-through
// walls: it adds a cut to the two lit fragment shaders as the game compiles them. With
// uCutScreen.z at 0, which is what a program starts with, the cut does nothing.
//   uCutScreen: the player's place on the picture in pixels, and the cut's radius in pixels
//   uCutAt, uCutDir: the player's place in the world, and the way the lens looks
// A fragment inside the circle that stands between the lens and the player is thrown away: all
// of it near the middle, every other pixel block at the rim. The floor is never cut, and of the
// primitives only what stands at a wall's top (the spike's stand-in wall tops), so no hostile is.
(function () {
  const shaderSource = WebGL2RenderingContext.prototype.shaderSource;
  WebGL2RenderingContext.prototype.shaderSource = function (shader, source) {
    const lit = source.includes("uAlbedoTex") && source.includes("in vec3 vPos;") && source.includes("out vec4 outColor;");
    if (!lit) {
      return shaderSource.call(this, shader, source);
    }
    const floor = source.includes("in vec4 vFx;") ? "1.44" : "0.04";
    const cut = `uniform vec3 uCutScreen;
uniform vec3 uCutAt;
uniform vec3 uCutDir;
void main() {
  if (uCutScreen.z > 0.0 && vPos.y > ${floor}) {
    float away = distance(gl_FragCoord.xy, uCutScreen.xy);
    if (away < uCutScreen.z && dot(vPos - uCutAt, uCutDir) < -0.3) {
      if (away < uCutScreen.z * 0.74 || mod(floor(gl_FragCoord.x * 0.5) + floor(gl_FragCoord.y * 0.5), 2.0) < 1.0) {
        discard;
      }
    }
  }`;
    return shaderSource.call(this, shader, source.replace("void main() {", cut));
  };
})();
