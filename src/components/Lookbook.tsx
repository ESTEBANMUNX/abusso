import { useRef, useState } from 'react';
import { useDeferredEffect } from '@/lib/defer';
import { createPortal } from 'react-dom';
import { Renderer, Camera, Transform, Texture, Program, Mesh } from 'ogl';
import { gsap, prefersReducedMotion, scrollToId } from '@/lib/gsap';
import type { CameraAnimation, ParticleMesh, Perspective } from '@/lib/types';
import { drawImageCover, getPositionClasses, createCylinderGeometry, createParticleGeometry } from '@/lib/utils';
import { cylinderVertex, cylinderFragment, particleVertex, particleFragment } from '@/lib/shaders';

const images = Array.from({ length: 12 }, (_, i) => `./lookbook/img${i + 1}.webp`);
// En celular el atlas mide 2048 px: cada foto ocupa ~170 px, así que basta la versión pequeña.
const atlasImages = typeof window !== 'undefined' && window.innerWidth < 768 ? images.map((s) => s.replace('/img', '/sm/img')) : images;
const nextTask = () => new Promise<void>((r) => setTimeout(r, 0));

const perspectives: (Perspective & { cta?: boolean })[] = [
  { title: 'Abusa del estilo', description: 'Ropa urbana · Jeans, gorras, bolsos, tracksuits, chaquetas, buzos y accesorios', position: 'top', cta: true },
  { title: 'Sin pedir permiso', description: 'Siete categorías, una sola actitud', position: 'center' },
  { title: 'Adentro del giro', description: 'Cada pieza se escoge, se arma y se pide por DM', position: 'center' },
  { title: 'Baja y escoge lo tuyo', position: 'bottom' },
];

const cylinderConfig = {
  radius: window.innerWidth > 768 ? 2.5 : 2.2,
  height: window.innerWidth > 768 ? 2 : 1.2,
  radialSegments: 64,
  heightSegments: 1,
};
const particleConfig = { numParticles: 14, particleRadius: 3.3, segments: 20, angleSpan: 0.3 };
const imageConfig = { width: 1024, height: 1024 };

export function Lookbook({ onReady }: { onReady: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [noGL, setNoGL] = useState(false);

  // El 3D se monta en su propia tarea, separada del primer render
  useDeferredEffect(() => {
    const canvasEl = canvasRef.current!;
    const container = containerRef.current!;
    const reduce = prefersReducedMotion();
    let disposed = false;
    let raf = 0;
    const triggers: gsap.core.Timeline[] = [];

    let renderer: Renderer;
    try {
      renderer = new Renderer({
        canvas: canvasEl,
        width: window.innerWidth,
        height: window.innerHeight,
        dpr: Math.min(window.devicePixelRatio, 2),
        alpha: true,
        antialias: true,
      });
      if (!renderer.gl) throw new Error('sin WebGL');
    } catch {
      // Sin WebGL: mosaico de fotos en lugar del cilindro, y la tienda sigue funcionando.
      setNoGL(true);
      const fade = gsap.timeline({ scrollTrigger: { trigger: container, start: 'bottom bottom', end: 'bottom 70%', scrub: true } })
        .to(overlayRef.current, { autoAlpha: 0, duration: 1 }, 0);
      onReady();
      return () => {
        fade.scrollTrigger?.kill();
        fade.kill();
      };
    }
    const gl = renderer.gl;
    gl.clearColor(0.043, 0.043, 0.047, 1);
    gl.disable(gl.CULL_FACE);

    const dims = () => {
      const w = window.innerWidth;
      const isMobile = w < 768;
      const isTablet = w >= 768 && w < 1024;
      const maxRadius = isMobile ? 1.8 : isTablet ? 2.2 : 2.5;
      return { cylinderScale: maxRadius / cylinderConfig.radius, cameraZ: isMobile ? 6 : isTablet ? 7 : 8, fov: isMobile ? 50 : 45, isMobile };
    };
    const d = dims();
    const camera = new Camera(gl, { fov: d.fov, aspect: window.innerWidth / window.innerHeight });
    camera.position.set(0, 0, d.cameraZ);
    const cam: CameraAnimation = { x: 0, y: 0, z: d.cameraZ, rotY: 0 };
    // Al inicio miramos un poco abajo para que el cilindro quede sobre el título.
    const look = { y: reduce ? -0.45 : -0.55 };
    const scene = new Transform();
    const geometry = createCylinderGeometry(gl, cylinderConfig);

    const limit = d.isMobile ? 2048 : Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), 8192);
    const atlas = document.createElement('canvas');
    const ctx = atlas.getContext('2d', { alpha: false })!;
    const totalW = imageConfig.width * images.length;
    const scale = Math.min(1, limit / totalW);
    atlas.width = Math.floor(totalW * scale);
    atlas.height = Math.floor(imageConfig.height * scale);

    const circumference = 2 * Math.PI * cylinderConfig.radius;
    const heightCorrection = (circumference * (imageConfig.height / totalW)) / cylinderConfig.height;

    let cylinder: Mesh | null = null;
    const particles: ParticleMesh[] = [];
    let lastRotation = 0;
    let lastWidth = window.innerWidth;
    let visible = true;
    let lastKey = '';

    const applyScale = () => {
      if (!cylinder) return;
      const nd = dims();
      if (nd.isMobile) cylinder.scale.set(nd.cylinderScale, nd.cylinderScale * heightCorrection, nd.cylinderScale);
      else cylinder.scale.set(nd.cylinderScale, nd.cylinderScale, nd.cylinderScale);
    };

    const onResize = () => {
      const w = window.innerWidth;
      const nd = dims();
      if (nd.isMobile && w === lastWidth) return; // barra del navegador móvil
      lastWidth = w;
      renderer.setSize(w, window.innerHeight);
      camera.perspective({ fov: nd.fov, aspect: w / window.innerHeight });
      applyScale();
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        lastKey = '';
        // Fuera del lookbook el lienzo se oculta: en iPhone libera memoria gráfica.
        canvasEl.style.visibility = visible ? '' : 'hidden';
      },
      { rootMargin: '0px 0px 0px 0px' }
    );

    Promise.all(
      atlasImages.map(async (src) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
        try {
          await img.decode(); // decodifica fuera del hilo principal
          return img;
        } catch {
          return null;
        }
      })
    ).then(async (imgs) => {
      if (disposed) return;
      // Una foto por tarea, para no bloquear la página en un solo golpe largo
      for (let i = 0; i < imgs.length; i++) {
        const img = imgs[i];
        const x0 = Math.floor((i / images.length) * atlas.width);
        const x1 = Math.floor(((i + 1) / images.length) * atlas.width);
        if (img) drawImageCover(ctx, img, x0, 0, x1 - x0, atlas.height);
        else {
          ctx.fillStyle = '#1C2A5E';
          ctx.fillRect(x0, 0, x1 - x0, atlas.height);
        }
        await nextTask();
        if (disposed) return;
      }

      const texture = new Texture(gl, { wrapS: gl.CLAMP_TO_EDGE, wrapT: gl.CLAMP_TO_EDGE, minFilter: gl.LINEAR, magFilter: gl.LINEAR, generateMipmaps: false });
      texture.image = atlas;
      texture.needsUpdate = true;
      const program = new Program(gl, { vertex: cylinderVertex, fragment: cylinderFragment, uniforms: { tMap: { value: texture }, uDarkness: { value: 0.28 } }, cullFace: null });
      cylinder = new Mesh(gl, { geometry, program });
      cylinder.setParent(scene);
      cylinder.rotation.y = 0.5;
      applyScale();
      await nextTask();
      if (disposed) return;

      for (let i = 0; i < particleConfig.numParticles; i++) {
        const { geometry: g, userData } = createParticleGeometry(gl, particleConfig, i, cylinderConfig.height);
        const p = new Mesh(gl, {
          geometry: g,
          program: new Program(gl, { vertex: particleVertex, fragment: particleFragment, uniforms: { uColor: { value: [0.93, 0.93, 0.91] }, uOpacity: { value: 0 } }, transparent: true, depthTest: true }),
          mode: gl.LINE_STRIP,
        }) as ParticleMesh;
        p.userData = userData;
        p.setParent(scene);
        particles.push(p);
      }

      // Cámara cinematográfica, igual que el diseño original
      const tl = gsap.timeline({ scrollTrigger: { trigger: container, start: 'top top', end: 'bottom bottom', scrub: 1 } });
      if (!reduce) {
        tl.to(cam, { x: 0, y: 0, z: d.cameraZ, duration: 1, ease: 'cinematicSilk' })
          .to(cam, { x: 0, y: 5, z: 5, duration: 1, ease: 'cinematicFlow' })
          .to(cam, { x: 1.5, y: 2, z: 2, duration: 2, ease: 'cinematicLinear' })
          .to(cam, { x: 0.5, y: 0, z: 0.8, duration: 3.5, ease: 'power1.inOut' })
          .to(cam, { x: -6, y: -1, z: d.cameraZ, duration: 1, ease: 'cinematicSmooth' });
        tl.to(cylinder.rotation, { y: '+=28.27', duration: 8.5, ease: 'none' }, 0);
        tl.to(look, { y: 0, duration: 1.2, ease: 'cinematicSilk' }, 0);
      } else {
        tl.to(cylinder.rotation, { y: '+=3.14', duration: 1, ease: 'none' }, 0);
      }
      triggers.push(tl);

      textRefs.current.forEach((el, index) => {
        if (!el) return;
        const span = 100 / perspectives.length;
        const ttl = gsap.timeline({ scrollTrigger: { trigger: container, start: `${index * span}% top`, end: `${(index + 1) * span}% top`, scrub: 0.8 } });
        if (index === 0) {
          // El primer texto ya está visible al cargar: solo se va.
          ttl.to(el, { autoAlpha: 1, duration: 0.7, ease: 'none' }).to(el, { autoAlpha: 0, y: -30, duration: 0.3, ease: 'cinematicSmooth' });
        } else {
          ttl.fromTo(el, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.2, ease: 'cinematicSmooth' })
            .to(el, { opacity: 1, duration: 0.6, ease: 'none' })
            .to(el, { opacity: 0, duration: 0.2, ease: 'cinematicSmooth' });
        }
        triggers.push(ttl);
      });

      // Al terminar el lookbook, el telón de color tapa el cilindro
      triggers.push(
        gsap.timeline({ scrollTrigger: { trigger: container, start: 'bottom bottom', end: 'bottom 70%', scrub: true } })
          .to(overlayRef.current, { autoAlpha: 0, duration: 1 }, 0)
      );

      window.addEventListener('resize', onResize);
      io.observe(container);

      const loop = () => {
        raf = requestAnimationFrame(loop);
        if (!visible || !cylinder) return;
        // Solo redibuja si algo cambió: quieto no gasta batería ni bloquea la página
        const key = `${cam.x},${cam.y},${cam.z},${look.y},${cylinder.rotation.y},${cylinder.scale.x},${window.innerWidth},${window.innerHeight}`;
        const fading = particles.some((p) => (p.program.uniforms.uOpacity.value as number) > 0.002);
        if (key === lastKey && !fading) return;
        lastKey = key;
        camera.position.set(cam.x, cam.y, cam.z);
        camera.lookAt([0, look.y, 0]);
        const rot = cylinder.rotation.y;
        const vel = rot - lastRotation;
        lastRotation = rot;
        const speed = Math.abs(vel) * 100;
        const rotating = Math.abs(vel) > 0.0001;
        for (const p of particles) {
          const target = rotating ? Math.min(speed * 3, 0.95) : 0;
          const cur = p.program.uniforms.uOpacity.value as number;
          p.program.uniforms.uOpacity.value = cur + (target - cur) * 0.15;
          if (rotating) {
            const u = p.userData;
            u.baseAngle += vel * u.speed * 1.5;
            const pos = p.geometry.attributes.position.data as Float32Array;
            for (let j = 0; j <= particleConfig.segments; j++) {
              const a = u.baseAngle + (u.angleSpan * j) / particleConfig.segments;
              pos[j * 3] = Math.cos(a) * u.radius;
              pos[j * 3 + 1] = u.baseY;
              pos[j * 3 + 2] = Math.sin(a) * u.radius;
            }
            p.geometry.attributes.position.needsUpdate = true;
          }
        }
        renderer.render({ scene, camera });
      };
      loop();
      onReady();
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', onResize);
      triggers.forEach((t) => {
        t.scrollTrigger?.kill();
        t.kill();
      });
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  });

  return (
    <>
      {createPortal(
        <>
      <div className="pointer-events-none fixed inset-0 z-0 h-svh w-full" aria-hidden>
        <canvas ref={canvasRef} className={`block h-full w-full ${noGL ? 'hidden' : ''}`} />
        {noGL && (
          <div className="grid h-full w-full grid-cols-3 gap-1 opacity-30 md:grid-cols-4">
            {atlasImages.map((src) => (
              <img key={src} src={src} alt="" className="h-full w-full object-cover" />
            ))}
          </div>
        )}
      </div>

      <div ref={overlayRef} className="pointer-events-none fixed inset-0 z-30 text-paper">
        {perspectives.map((p, i) => (
          <div
            key={p.title}
            ref={(el) => {
              textRefs.current[i] = el;
            }}
            className={`absolute ${i === 0 ? 'bottom-10 left-5 right-5 flex flex-col items-start text-left md:bottom-12 md:left-10' : `text-center max-md:w-full max-md:px-5 ${getPositionClasses(p.position)} opacity-0`}`}
          >
            {i === 0 ? (
              <h1 className="display text-[clamp(2.75rem,7vw,5.5rem)]">{p.title}</h1>
            ) : (
              <h2 className="display text-[clamp(2.25rem,6.5vw,5.5rem)]">{p.title}</h2>
            )}
            {p.description && <p className={`${i === 0 ? '' : 'mx-auto'} mt-4 max-w-[46ch] text-[clamp(1rem,1.6vw,1.35rem)] font-[350] text-paper/75`}>{p.description}</p>}
            {p.cta && (
              <button
                type="button"
                onClick={() => scrollToId('jeans')}
                className="btn pointer-events-auto mt-7 bg-paper text-ink hover:bg-white"
              >
                Ver catálogo
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                  <path d="M12 5v14M19 12l-7 7-7-7" />
                </svg>
              </button>
            )}
          </div>
        ))}

        <div className="absolute right-6 bottom-6 flex flex-col items-center gap-2 md:right-8 md:bottom-8">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className="animate-bounce text-paper/60" aria-hidden>
            <path d="M12 5v14M19 12l-7 7-7-7" />
          </svg>
          <span className="label text-paper/50">Scroll</span>
        </div>
      </div>
        </>,
        document.body
      )}
      <section ref={containerRef} aria-label="Lookbook" style={{ height: '460svh' }} />
    </>
  );
}
