import * as T from 'three'
import { orbit, project } from '../cameras/orbit.js'

// Light cards are visible in specular reflections only. The environment is
// generated locally in linear light, so highlights can exceed display white.
function softboxes(renderer, tint) {
  const set = new T.Scene()
  set.background = new T.Color(0x151822)
  function panel(pos, size, brightness, color = 0xffffff) {
    const m = new T.MeshBasicMaterial({
      color: new T.Color(color).multiplyScalar(brightness),
      side: T.DoubleSide,
    })
    const card = new T.Mesh(new T.PlaneGeometry(...size), m)
    card.position.set(...pos)
    card.lookAt(0, 0, 0)
    set.add(card)
  }
  panel([-5, 5, 2], [4, 6], 5.6)
  panel([4, 1, -3], [2, 7], 8, tint)
  panel([-3, 0, -4], [0.65, 10], 12)
  panel([0, 6, -1], [7, 2], 4)
  panel([4, -2, 4], [3, 1], 1.8)
  panel([0, -5, -1], [6, 4], 0.38, tint)
  const gen = new T.PMREMGenerator(renderer)
  const env = gen.fromScene(set, 0, 0.1, 40, { size: 256 })
  gen.dispose()
  set.children.forEach((k) => {
    k.material.dispose()
    k.geometry.dispose()
  })
  return env.texture
}

// Multisample the 3D pass. Apply small depth-dependent discs BEFORE compositing
// type. Reject near samples at background edges to keep the silhouette clean.
function lensPass(w, h, camera) {
  const target = new T.WebGLRenderTarget(w, h, {
    type: T.HalfFloatType,
    samples: 4,
    depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType),
  })
  const quad = new T.Scene(),
    eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const uniforms = {
    beauty: { value: target.texture },
    depth: { value: target.depthTexture },
    pixel: { value: new T.Vector2(1 / w, 1 / h) },
    planes: { value: new T.Vector2(camera.near, camera.far) },
    focus: { value: 1 },
    blur: { value: 0 },
  }
  const mat = new T.ShaderMaterial({
    uniforms,
    vertexShader: `varying vec2 vUv;
    void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `uniform sampler2D beauty,depth;
    uniform float focus,blur;
    uniform vec2 pixel, planes;
    varying vec2 vUv;
    float z(vec2 p) {
      float d=texture2D(depth,p).r;
      return planes.x*planes.y/(planes.y-d*(planes.y-planes.x));
    }
    void main() {
      float center=z(vUv);
      vec4 col=texture2D(beauty,vUv);
      float radius=min(9.,abs(center-focus)*blur);
      if(radius>.48 && col.a>.05) {
        float total=1.;
        for(int i=0;i<22;i++) {
          float k=float(i)+.5, a=k*2.399963;
          vec2 pos=vUv+vec2(cos(a),sin(a))*pixel*radius*sqrt(k/22.);
          float weight=1.-smoothstep(.12,1.5,abs(center-z(pos)));
          total+=weight; col+=texture2D(beauty,pos)*weight;
        }
        col/=total;
      }
      gl_FragColor=vec4(col.rgb/max(.001,col.a),col.a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  quad.add(new T.Mesh(new T.PlaneGeometry(2, 2), mat))
  return {
    target,
    finish(renderer, focus, blur) {
      uniforms.focus.value = focus
      uniforms.blur.value = (blur * w) / 1080
      renderer.setRenderTarget(null)
      renderer.render(quad, eye)
    },
  }
}
export function studio(
  c,
  { tint = 0x94e5ff, exposure = 1.05, key = 2.3, rim = 3, fill = 0.55, shadows = true } = {},
) {
  const { width: w, height: h } = c.canvas
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, premultipliedAlpha: false })
  renderer.setSize(w, h, false)
  renderer.setClearColor(0, 0)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = exposure
  renderer.shadowMap.enabled = shadows
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(26, 9 / 16, 0.2, 100)
  scene.environment = softboxes(renderer, tint)
  scene.environmentIntensity = 0.62
  scene.add(new T.HemisphereLight(0xc1dbff, 0x6d8ba3, fill))
  const light = (color, strength, pos) => {
    const l = new T.DirectionalLight(color, strength)
    l.position.set(...pos)
    scene.add(l)
    return l
  }
  const main = light(0xfff5e7, key, [-5, 8, 5]),
    edge = light(tint, rim, [3, 4, -6])
  main.castShadow = shadows
  Object.assign(main.shadow.camera, { left: -6, right: 6, top: 7, bottom: -7, near: 0.25, far: 24 })
  main.shadow.mapSize.set(2048, 2048)
  main.shadow.normalBias = 0.012
  main.shadow.bias = -0.00018
  main.shadow.radius = 3
  const lens = renderer.extensions.has('EXT_color_buffer_float') ? lensPass(w, h, camera) : null
  return {
    scene,
    camera,
    renderer,
    main,
    edge,
    project: (...args) => project(camera, ...args),
    draw(pose, { focus = 0, blur = 0 } = {}) {
      const d = orbit(camera, pose)
      if (lens) renderer.setRenderTarget(lens.target)
      renderer.render(scene, camera)
      if (lens) lens.finish(renderer, d + focus, blur)
      if (renderer.getContext().isContextLost()) throw Error('WebGL context lost')
      c.drawImage(renderer.domElement, 0, 0, 1080, 1920)
    },
  }
}
