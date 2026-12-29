import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from 'react'
import {
  CircleGeometry, Color, Mesh, OrthographicCamera, PlaneGeometry, Scene,
  ShaderMaterial, WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { floorIndex, pottery } from '../domain/pottery'
import type { Glaze } from '../domain/profile'

export type StageHandle = { capture: () => string | null; reset: () => void }
type Props = {
  profile: number[]
  glaze: Glaze
  autoRotate?: boolean
  onFallback?: (fallback: boolean) => void
  className?: string
}
const colors = { celadon: '#80ad9d', white: '#d3d3cb', clay: '#bf7251' }

// 使用世界坐标计算展柜顶光、侧光和两扇柔光箱的倒影，纹理锚定在器表。
function porcelain(glaze: Glaze) {
  return new ShaderMaterial({
    uniforms: {
      pigment: { value: new Color(colors[glaze]) },
      shine: { value: glaze === 'clay' ? .15 : 1 },
    },
    vertexShader: `
      varying vec3 p, n;
      varying float inner;
      void main(){
        p = (modelMatrix * vec4(position,1.)).xyz;
        n = mat3(modelMatrix) * normal;
        inner = float(dot(n.xz,p.xz) < 0. || (p.y < .03 && n.y > .9999));
        gl_Position = projectionMatrix * viewMatrix * vec4(p,1.);
      }`,
    fragmentShader: `
      uniform vec3 pigment;
      uniform float shine;
      varying vec3 p, n;
      varying float inner;
      float hash(vec2 uv){
        vec3 a = fract(vec3(uv.xyx) * vec3(.1031,.103,.0973));
        a += dot(a, a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+1.),f.x), f.y);
      }
      void main(){
        vec2 uv = vec2(p.x+.6*p.z,p.y);
        float grain = noise(vec2(p.x-p.z, p.y)*435.)*.55 + noise(uv*490.)*.45 - .5;
        float clouds = noise(uv*16.)-.5;
        float rings = noise(vec2(uv.x*4., p.y*218.+clouds))-.5;
        vec3 N = normalize(n+vec3(grain,rings,clouds)*.018);
        vec3 V = vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z);
        // 展柜主灯跟随视角，保留少量方位差供转动时观察反光。
        vec2 front = normalize(vec2(V.x,V.z+.26));
        mat2 studio = mat2(front.y,front.x,-front.x,front.y);
        N.xz = studio*N.xz;
        V.xz = studio*V.xz;
        vec3 R = reflect(-V,N);
        float fresnel = pow(1.-clamp(dot(N,V),0.,1.),3.);
        vec3 key = normalize(vec3(-.86,.98,.64));
        float light = max(0.,dot(N,key));
        float sky = max(N.y,0.);
        vec3 base = pigment*(.26 - .08*shine + .94*light + .25*sky);
        base += vec3(.085,.075,.047)*max(0.,-N.y);
        base += pigment*(.14*clouds+.021*rings+grain*(.18-.068*shine));
        base *= .58+.42*smoothstep(.0,.065,p.y);
        base *= mix(1.,.12+.65*exp(19.*(p.y-1.)),inner);
        float band = length((R.xy-vec2(-.8,.47))*vec2(4.6,2.5));
        float box = (1.-smoothstep(.02,.94,band))*smoothstep(-.1,.22,R.z);
        float sheen = .18*pow(max(dot(R,key),0.),10.) + .41*box;
        sheen += .19*pow(max(dot(R,normalize(vec3(.95,.28,-.28))),0.),15.);
        sheen += .33*pow(max(0.,R.y),10.);
        base += (sheen*shine + fresnel*(.046+.18*shine))*(1.-inner*.85);
        base += vec3(.057,.035,.019) * pow(abs(N.y),3.);
        base += vec3(.28,.23,.155)*smoothstep(.999,1.006,p.y);
        gl_FragColor=vec4(max(base,vec3(.006)),1.);
        #include <colorspace_fragment>
      }`,
  })
}

function ground() {
  return new Mesh(new PlaneGeometry(3,3), new ShaderMaterial({
    uniforms: { foot: { value: .14 } },
    transparent: true, depthWrite: false,
    vertexShader: `
      varying vec2 q;
      void main(){
        q=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform float foot;
      varying vec2 q;
      void main(){
        float d=max(length(q)-foot*.82,0.);
        vec2 offset=(q-vec2(.16,-.06))*vec2(3.4,3.);
        float opacity=.47*exp(-d*32.)+.22*exp(-dot(offset,offset));
        gl_FragColor=vec4(.18,.15,.09,opacity);
      }`,
  }))
}

function createStage(canvas: HTMLCanvasElement, current: { current: Props }, lost: () => void) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return null
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.debug.onShaderError = lost
  const scene = new Scene()
  const camera = new OrthographicCamera(-1,1,1,-1,.1,24)
  camera.position.set(0,2.15,9)
  const controls = new OrbitControls(camera, canvas)
  controls.target.set(0,.5,0)
  controls.enablePan = false
  controls.minPolarAngle = .41
  controls.maxPolarAngle = Math.PI / 2 - .035
  controls.minZoom = .65
  controls.maxZoom = 2.1
  controls.autoRotateSpeed = .55
  controls.update()
  controls.saveState()
  const mobile = matchMedia('(pointer: coarse)').matches
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const segments = mobile ? 64 : 96
  const lathe = pottery(current.current.profile, segments)
  const material = porcelain(current.current.glaze)
  const body = new Mesh(lathe.geometry, material)
  const disc = new CircleGeometry(1, segments)
  const bottom = new Mesh(disc, material)
  const floor = new Mesh(disc, material)
  bottom.rotation.x = Math.PI / 2
  floor.rotation.x = -Math.PI / 2
  floor.position.y = floorIndex / 127
  const shadow = ground()
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = -.001
  scene.add(body, floor, bottom, shadow)
  let lastProfile = current.current.profile
  let aspect = 1
  function shape(profile: number[]) {
    if (profile !== lastProfile) lathe.reshape(profile)
    lastProfile = profile
    bottom.scale.setScalar(profile[0])
    floor.scale.setScalar(profile[floorIndex] - .012)
    const spread = Math.max(1, profile[0])
    shadow.scale.setScalar(spread)
    shadow.material.uniforms.foot.value = profile[0] / spread
    fit()
  }
  shape(lastProfile)
  function fit() {
    const r = Math.max(...lastProfile)
    const half = Math.max(.62, Math.hypot(.506, r) * 1.05, .546 / aspect, r * 1.12 / aspect)
    camera.top = half
    camera.bottom = -half
    camera.right = half * aspect
    camera.left = -camera.right
    camera.updateProjectionMatrix()
  }
  function size(w: number, h: number, ratio: number) {
    aspect = w/h
    fit()
    renderer.setDrawingBufferSize(w,h,ratio)
  }
  function resize(){
    size(canvas.clientWidth || 1, canvas.clientHeight || 1, Math.min(devicePixelRatio, mobile ? 1.5 : 2))
    refresh()
  }

  const pigment = material.uniforms.pigment
  const shine = material.uniforms.shine
  const target = new Color()
  let frame = 0
  let previous = 0
  let visible = true
  function refresh() {
    if (!frame && visible) frame = requestAnimationFrame(render)
  }
  function render(now: number) {
    const { profile, glaze, autoRotate } = current.current
    const dt = Math.min(.05,(now-previous)/1000)
    previous = now
    if (lastProfile !== profile) shape(profile)
    const step = motion.matches ? 1 : 1 - Math.exp(-dt * 21)
    pigment.value.lerp(target.set(colors[glaze]), step)
    shine.value += ((glaze === 'clay' ? .15 : 1) - shine.value) * step
    const fading = Math.abs(pigment.value.g - target.g) > .001 || Math.abs(pigment.value.r - target.r) > .001
    if (!fading) pigment.value.copy(target)
    controls.autoRotate = Boolean(autoRotate && !motion.matches)
    controls.update(dt)
    shadow.rotation.z = controls.getAzimuthalAngle()
    renderer.render(scene,camera)
    frame = 0
    if (controls.autoRotate || fading) refresh()
  }
  function key(event: KeyboardEvent) {
    const { key } = event
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(key)) return
    event.preventDefault()
    if (key === 'Home') controls.reset()
    else if (key.startsWith('Arrow')) {
      if (key === 'ArrowLeft' || key === 'ArrowRight') controls.rotateLeft(key === 'ArrowLeft' ? .14 : -.14)
      else controls.rotateUp(key === 'ArrowUp' ? .14 : -.14)
    } else {
      camera.zoom = Math.max(.65, Math.min(2.1, camera.zoom * (key === '-' ? .9 : 1.1)))
      camera.updateProjectionMatrix()
    }
    refresh()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) refresh()
  })
  visibility.observe(canvas)
  canvas.addEventListener('keydown',key)
  controls.addEventListener('change',refresh)
  motion.addEventListener('change', refresh)
  resize()
  return {
    refresh,
    reset: () => { controls.reset(); refresh() },
    capture() {
      if (context.isContextLost()) return null
      try {
        const { profile, glaze } = current.current
        if (profile !== lastProfile) shape(profile)
        size(1100,1100,1)
        const still = camera.clone()
        still.zoom = 1
        still.position.set(0,2.15,9)
        still.lookAt(controls.target)
        still.updateProjectionMatrix()
        pigment.value.set(colors[glaze])
        shine.value = glaze === 'clay' ? .15 : 1
        shadow.rotation.z = 0
        renderer.render(scene,still)
        return canvas.toDataURL('image/png')
      } finally {
        resize()
        shadow.rotation.z = controls.getAzimuthalAngle()
        renderer.render(scene,camera)
      }
    },
    dispose() {
      observer.disconnect()
      visibility.disconnect()
      controls.removeEventListener('change', refresh)
      motion.removeEventListener('change', refresh)
      canvas.removeEventListener('keydown',key)
      controls.dispose()
      cancelAnimationFrame(frame)
      lathe.geometry.dispose()
      material.dispose()
      disc.dispose()
      shadow.geometry.dispose()
      shadow.material.dispose()
      renderer.dispose()
      if (!canvas.isConnected && !context.isContextLost()) renderer.forceContextLoss()
    },
  }
}

function Silhouette({profile,glaze}: Props) {
  const id = useId()
  const right = profile.map((r,i) => [r,1-i/127])
  const left = right.map(([r,y]) => [-r,y]).reverse()
  const edge = Math.max(.55, Math.max(...profile) * 1.12)
  return <svg viewBox={`${-edge} -.12 ${2*edge} 1.24`} width="100%" height="100%" aria-label="作品二维轮廓" role="img">
    <defs><linearGradient id={id}>
      <stop stopColor={colors[glaze]} />
      <stop offset=".3" stopColor="white" stopOpacity=".6" />
      <stop offset=".82" stopColor="#000" stopOpacity=".33" />
      <stop offset="1" stopColor={colors[glaze]} />
    </linearGradient></defs>
    <ellipse cx="0" cy="1" rx=".27" ry=".028" fill="#413827" opacity=".13"/>
    <polygon points={[...right,...left].join(' ')} fill={colors[glaze]}/>
    <polygon points={[...right,...left].join(' ')} fill={`url(#${id})`}/>
    <ellipse cy="0" rx={profile[127]} ry=".014" fill="#464d42" stroke={colors[glaze]} strokeWidth=".007"/>
  </svg>
}

export default forwardRef<StageHandle, Props>(function VesselStage(props, ref) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<ReturnType<typeof createStage>>(null)
  const current = useRef(props)
  const [fallback,setFallback] = useState(false)
  useImperativeHandle(ref, () => ({
    reset: () => stage.current?.reset(),
    capture: () => stage.current?.capture() ?? null,
  }),[])
  useEffect(() => {
    current.current = props
    stage.current?.refresh()
  },[props])
  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const lost = () => setFallback(true)
    el.addEventListener('webglcontextlost', lost)
    try {
      stage.current = createStage(el,current,lost)
      if (!stage.current) lost()
      else current.current.onFallback?.(false)
    } catch { lost() }
    return () => {
      el.removeEventListener('webglcontextlost', lost)
      stage.current?.dispose()
      stage.current = null
    }
  },[fallback])
  useEffect(() => {
    if (fallback) current.current.onFallback?.(true)
  },[fallback])

  return <div className={props.className} style={{width:'100%',height:'100%'}}>
    {fallback ? <Silhouette {...props}/> : <canvas ref={canvas} tabIndex={0}
      aria-label="三维陶瓶，拖动或方向键旋转，双指或加减键缩放，Home 键回正"
      style={{display:'block',width:'100%',height:'100%',cursor:'grab'}}/>}
  </div>
})
