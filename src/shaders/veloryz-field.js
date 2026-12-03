// Original VELORYZ shader. The layered, pointer-reactive treatment references
// GIATS' spatial art direction without using its imagery, brand or shader code.
export const vertex = `
  varying vec2 point;
  void main() {
    point = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const fragment = `
  uniform vec2 viewport;
  uniform vec2 pointer;
  uniform float time;
  varying vec2 point;

  float grain(vec2 p) {
    return fract(sin(dot(p, vec2(31.771, 83.129))) * 43758.57);
  }

  void main() {
    vec2 uv = (point - .5) * vec2(viewport.x / viewport.y, 1.);
    vec2 mouse = pointer * .16;
    float bent = uv.y + .12 * sin(uv.x * 3.2 + time * .65);
    bent += .18 * sin(length(uv - mouse) * 4.6 - time * .6);
    float bands = sin((bent * 5.8 + sin(uv.x * 3.8) * .28) * 5.8);
    float light = exp(-4.4 * dot(uv + vec2(.09, -.11), uv + vec2(.09, -.11)));
    float foil = smoothstep(.59, .94, bands) * light;
    vec3 color = mix(vec3(.052, .028, .10), vec3(.46, .18, .66), light * .76);
    color += vec3(.52, .27, .93) * foil * .27;
    color += vec3(.52,.30,.45) * pow(max(0.0, bands), 8.0) * .22;
    color += (grain(gl_FragCoord.xy) - .5) * .045;
    gl_FragColor = vec4(color, 1.);
  }
`;

// A second composite uses six ring-shaped afterimages behind the active cursor.
// The studio owns the shader and imagery. The layered direction refers to GIATS.
export const wakeFragment = fragment.replace('uniform float time;', 'uniform float time; uniform vec2 wake[6];')
  .replace('gl_FragColor = vec4(color, 1.);', `
    for (int i = 0; i < 6; i++) {
      float age = float(i) / 6.;
      float d = length(uv - wake[i] * .29);
      float ripple = exp(-170. * pow(d - .05 - age * .04, 2.));
      float falloff = exp(-11. * d) * (1. - age);
      color += vec3(.32, .15, .23) * ripple * falloff;
    }
    gl_FragColor = vec4(color, 1.);
  `);
