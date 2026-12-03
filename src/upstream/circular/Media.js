import { Mesh, Program, Texture } from 'ogl'

import fragment from './shaders/image-fragment.glsl'
import vertex from './shaders/image-vertex.glsl'


export default class {
  constructor ({ geometry, gl, image, index, length, renderer, scene, screen, text, viewport }) {
    this.geometry = geometry
    this.gl = gl
    this.image = image
    this.index = index
    this.length = length
    this.renderer = renderer
    this.scene = scene
    this.screen = screen
    this.text = text
    this.viewport = viewport

    this.createShader()
    this.createMesh()

    this.onResize()
  }

  createShader () {
    const texture = new Texture(this.gl, {
      generateMipmaps: false
    })

    this.program = new Program(this.gl, {
      depthTest: true,
      depthWrite: true,
      fragment,
      vertex,
      uniforms: {
        tMap: { value: texture },
        uPlaneSizes: { value: [0, 0] },
        uImageSizes: { value: [1, 1] },
        uViewportSizes: { value: [this.viewport.width, this.viewport.height] },
        uSpeed: { value: 0 },
        uFocus: { value: 1 },
        uTime: { value: 100 * Math.random() }
      },
      transparent: true
    })

    const image = new Image()

    image.onload = _ => {
      texture.image = image

      this.program.uniforms.uImageSizes.value = [image.naturalWidth, image.naturalHeight]
      this.loaded = true
    }
    image.src = this.image
  }

  createMesh () {
    this.plane = new Mesh(this.gl, {
      geometry: this.geometry,
      program: this.program
    })

    this.plane.setParent(this.scene)
  }

  update (scroll) {
    const half = this.length / 2
    const offset = this.index - scroll.current
    const slot = ((offset + half) % this.length + this.length) % this.length - half
    const angle = slot * .7
    const distance = Math.abs(slot)
    const curve = Math.cos(angle)
    this.plane.position.x = Math.sin(angle) * this.radius
    this.plane.position.y = (curve - 1) * this.viewport.height * .31
    this.plane.position.z = (curve - 1) * this.radius * .48
    this.plane.rotation.y = angle * -.62
    this.plane.rotation.z = -slot * .075
    this.plane.visible = Boolean(this.loaded) && distance < 3
    this.program.uniforms.uFocus.value = Math.max(0, 1 - distance * .36)
    this.program.uniforms.uTime.value += .023
    this.program.uniforms.uSpeed.value = Math.min(.3, Math.abs(scroll.current - scroll.last))
  }

  /**
   * Events.
   */
  onResize ({ screen, viewport } = {}) {
    if (screen) {
      this.screen = screen
    }

    if (viewport) {
      this.viewport = viewport

      this.plane.program.uniforms.uViewportSizes.value = [this.viewport.width, this.viewport.height]
    }

    this.plane.scale.x = Math.min(this.viewport.width * .58, this.viewport.height * 1.08)
    this.plane.scale.y = this.plane.scale.x / 1.67
    this.radius = this.plane.scale.x * 1.24
    this.plane.program.uniforms.uPlaneSizes.value = [this.plane.scale.x, this.plane.scale.y]
  }
}
