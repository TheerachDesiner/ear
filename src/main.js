import "./style.css";
import * as THREE from "three";

document.querySelector("#app").innerHTML = `
  <a class="skip-link" href="#hero-title">Skip to headline</a>
  <main id="experience" aria-label="Earphones product experience">
    <div
      id="scene"
      role="img"
      aria-label="Animated earphones sequence controlled by page scrolling"
    ></div>
    <header class="site-header" aria-label="Main navigation">
      <div class="brand">Auralis</div>
      <nav class="top-nav" aria-label="Primary">
        <a href="#story">Story</a>
        <a href="#features">Features</a>
        <a href="#specs">Specs</a>
      </nav>
      <button class="cta-button" type="button" aria-label="Pre-order your earphones">Pre-order</button>
    </header>

    <section class="hero" aria-labelledby="hero-title" aria-describedby="hero-description scroll-instruction">
      <p class="eyebrow">Your Earphones, Reimagined</p>
      <h1 id="hero-title">Premium Sound In Motion</h1>
      <p id="hero-description" class="subheadline">
        Scroll down to reveal your earphones in a cinematic 3D sequence. Scroll up to reverse the story.
      </p>
      <p id="scroll-instruction" class="sr-only">
        This page is interactive. As you scroll down, the earphones timeline moves forward.
        Scrolling up moves the timeline backward.
      </p>
    </section>

    <section id="story" class="story-panel" aria-label="Product story">
      <div class="section-heading">
        <p class="kicker">Design Story</p>
        <h2>Crafted Like Jewelry. Tuned Like Studio Gear.</h2>
      </div>
      <article>
        <h2>Precision-Crafted Form</h2>
        <p>
          Aerospace-grade curves and matte ceramic finish create a minimalist silhouette designed for all-day comfort.
        </p>
      </article>
      <article>
        <h2>Studio-Level Detail</h2>
        <p>
          Dual-driver architecture delivers deep bass and crystal highs, tuned for immersive listening in any environment.
        </p>
      </article>
      <article>
        <h2>Intelligent Isolation</h2>
        <p>
          Adaptive noise cancellation analyzes surroundings in real-time to keep your soundstage clean and uninterrupted.
        </p>
      </article>
    </section>

    <section id="features" class="feature-grid" aria-label="Key features">
      <div class="section-heading section-heading-full">
        <p class="kicker">Technology</p>
        <h2>Flagship Features, Seamlessly Integrated</h2>
      </div>
      <article class="feature-card">
        <h3>48-Hour Battery</h3>
        <p>Long-play battery with rapid USB-C top-up.</p>
      </article>
      <article class="feature-card">
        <h3>Spatial Audio</h3>
        <p>Head-tracked listening for cinematic immersion.</p>
      </article>
      <article class="feature-card">
        <h3>Hi-Res Wireless</h3>
        <p>Low-latency transmission with rich fidelity.</p>
      </article>
      <article class="feature-card">
        <h3>IPX5 Ready</h3>
        <p>Sweat and splash resistance for daily movement.</p>
      </article>
    </section>

    <section id="specs" class="spec-band" aria-label="Product specifications">
      <div class="section-heading section-heading-full">
        <p class="kicker">Specifications</p>
        <h2>Precision Specs For Daily Excellence</h2>
      </div>
      <div><span>Driver</span><strong>11mm Dynamic + Balanced Armature</strong></div>
      <div><span>Latency</span><strong>45ms Gaming Mode</strong></div>
      <div><span>Bluetooth</span><strong>5.4 Multipoint</strong></div>
      <div><span>Weight</span><strong>4.6g per bud</strong></div>
    </section>

    <footer class="site-footer" aria-label="Footer">
      <p>Built for people who hear every detail.</p>
      <button class="cta-button" type="button" aria-label="Buy your earphones now">Buy Now</button>
    </footer>

    <section class="final-chapter" aria-label="Final chapter call to action">
      <img
        class="final-visual"
        src="${import.meta.env.BASE_URL}images/final-chapter.png"
        alt="Exploded view of premium earphone internals"
        loading="lazy"
      />
      <div class="final-overlay">
        <p class="kicker">The Final Note</p>
        <h2>Hear What Others Miss.</h2>
        <p>Engineered detail, luxury comfort, and studio-grade clarity in one signature pair.</p>
        <div class="final-actions">
          <button class="ghost-button" type="button" aria-label="Watch product film">Watch Film</button>
        </div>
        <ul class="trust-row" aria-label="Customer benefits">
          <li>Free express shipping</li>
          <li>2-year warranty</li>
          <li>30-day returns</li>
        </ul>
      </div>
      <button class="cta-button final-preorder" type="button" aria-label="Pre-order Auralis now">
        Pre-order
      </button>
    </section>

    <div class="scroll-progress" aria-hidden="true"><span id="scroll-progress-bar"></span></div>
    <div id="scroll-track" aria-hidden="true" role="presentation"></div>
  </main>
`;

const sceneContainer = document.querySelector("#scene");
const scrollTrack = document.querySelector("#scroll-track");
const progressBar = document.querySelector("#scroll-progress-bar");
const root = document.documentElement;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobileViewport = window.matchMedia("(max-width: 900px)").matches;
const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
const isMobile = isMobileViewport || isTouchDevice;
const damp = (current, target, lambda, delta) =>
  THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * delta));

const createSharedTimeline = () => {
  let maxScrollable = 1;
  let targetProgress = 0;
  let smoothProgress = 0;
  let isAnimating = false;
  let lastFrameTs = performance.now();

  const setTrackHeight = () => {
    const screens = window.innerWidth <= 760 ? 8 : 12;
    scrollTrack.style.height = `${window.innerHeight * screens}px`;
    maxScrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  };

  const updateTargetProgress = () => {
    targetProgress = Math.min(Math.max(window.scrollY / maxScrollable, 0), 1);
    return targetProgress;
  };

  return {
    get targetProgress() {
      return targetProgress;
    },
    get smoothProgress() {
      return smoothProgress;
    },
    set smoothProgress(value) {
      smoothProgress = value;
    },
    get isAnimating() {
      return isAnimating;
    },
    set isAnimating(value) {
      isAnimating = value;
    },
    get lastFrameTs() {
      return lastFrameTs;
    },
    set lastFrameTs(value) {
      lastFrameTs = value;
    },
    setTrackHeight,
    updateTargetProgress,
  };
};

const mobileExperience = () => {
  sceneContainer.style.background = "linear-gradient(160deg, #081025 0%, #121f4f 50%, #47285f 100%)";
  const timeline = createSharedTimeline();
  const video = document.createElement("video");
  video.src = `${import.meta.env.BASE_URL}video/source.mp4`;
  video.preload = "auto";
  video.muted = true;
  video.playsInline = true;
  video.pause();
  video.setAttribute("aria-hidden", "true");
  video.style.width = "100%";
  video.style.height = "100%";
  video.style.objectFit = "cover";
  video.style.display = "block";
  sceneContainer.appendChild(video);

  let videoDuration = 0;
  let metadataReady = false;
  let pendingSeek = false;
  let lastSeekTs = 0;

  video.addEventListener("loadedmetadata", () => {
    videoDuration = video.duration || 0;
    metadataReady = videoDuration > 0;
    timeline.updateTargetProgress();
    startRenderLoop();
  });

  video.addEventListener("seeked", () => {
    pendingSeek = false;
    startRenderLoop();
  });

  const frame = (nowTs) => {
    const delta = Math.min((nowTs - timeline.lastFrameTs) / 1000, 0.05);
    timeline.lastFrameTs = nowTs;

    timeline.smoothProgress = damp(timeline.smoothProgress, timeline.targetProgress, prefersReducedMotion ? 22 : 12, delta);
    progressBar.style.transform = `scaleX(${timeline.smoothProgress})`;
    root.style.setProperty("--scroll-progress", timeline.smoothProgress.toFixed(4));

    if (metadataReady) {
      const targetTime = timeline.smoothProgress * videoDuration;
      const nowMs = performance.now();
      const minSeekIntervalMs = 150;
      const frameStep = 1 / 12;

      if (
        !pendingSeek &&
        nowMs - lastSeekTs >= minSeekIntervalMs &&
        Math.abs(video.currentTime - targetTime) > frameStep
      ) {
        pendingSeek = true;
        lastSeekTs = nowMs;
        video.currentTime = targetTime;
      }
    }

    const progressDelta = Math.abs(timeline.targetProgress - timeline.smoothProgress);
    const needsMore =
      progressDelta > 0.0014 || pendingSeek || (metadataReady && Math.abs(video.currentTime - timeline.smoothProgress * videoDuration) > 1 / 12);

    if (needsMore) {
      requestAnimationFrame(frame);
    } else {
      timeline.isAnimating = false;
    }
  };

  const startRenderLoop = () => {
    if (timeline.isAnimating) {
      return;
    }
    timeline.isAnimating = true;
    timeline.lastFrameTs = performance.now();
    requestAnimationFrame(frame);
  };

  window.addEventListener(
    "scroll",
    () => {
      timeline.updateTargetProgress();
      startRenderLoop();
    },
    { passive: true }
  );

  window.addEventListener("resize", () => {
    timeline.setTrackHeight();
    timeline.updateTargetProgress();
    startRenderLoop();
  });

  timeline.setTrackHeight();
  timeline.updateTargetProgress();
  startRenderLoop();
};

const desktopExperience = () => {
  const isLowPowerDevice =
    prefersReducedMotion ||
    (typeof navigator.deviceMemory === "number" && navigator.deviceMemory <= 4);
  const getRenderScale = () => (isLowPowerDevice ? 0.85 : 1);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isLowPowerDevice,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isLowPowerDevice ? 1 : 1.5));
  renderer.setSize(window.innerWidth * getRenderScale(), window.innerHeight * getRenderScale(), false);
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.setAttribute("aria-hidden", "true");
  sceneContainer.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 1;

  const quadGeometry = new THREE.PlaneGeometry(2, 2);
  const backdropUniforms = {
    uScrollProgress: { value: 0 },
    uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
  };

  const backdropMaterial = new THREE.ShaderMaterial({
    uniforms: backdropUniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uScrollProgress;
      uniform vec2 uResolution;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453123); }
      float noise(vec2 p){
        vec2 i=floor(p); vec2 f=fract(p); vec2 u=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),u.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),u.x),u.y);
      }
      float fbm(vec2 p){
        float value=0.0; float amp=0.5;
        for(int i=0;i<3;i++){ value+=amp*noise(p); p*=2.02; amp*=0.5; }
        return value;
      }
      void main(){
        vec2 uv=vUv;
        float aspect=uResolution.x/max(uResolution.y,1.0);
        vec2 p=vec2((uv.x-0.5)*aspect, uv.y-0.5);
        float t=uScrollProgress*1.4;
        float n1=fbm(p*2.8+vec2(t,-t*0.7));
        float n2=fbm(p*4.2+vec2(-t*0.35,t*0.55));
        float wave=n1*0.75+n2*0.4;
        vec3 deepNavy=vec3(0.03,0.05,0.11);
        vec3 indigo=vec3(0.12,0.17,0.43);
        vec3 violet=vec3(0.39,0.20,0.51);
        vec3 cyanAccent=vec3(0.20,0.42,0.68);
        float verticalBlend=smoothstep(-0.55,0.55,p.y+wave*0.18);
        vec3 base=mix(deepNavy,indigo,verticalBlend);
        base=mix(base,violet,smoothstep(0.2,0.95,wave+uv.y*0.35));
        float accentMask=smoothstep(0.42,1.0,n2+uScrollProgress*0.45);
        vec3 color=mix(base,cyanAccent,accentMask*0.23);
        gl_FragColor=vec4(color,1.0);
      }
    `,
    depthTest: false,
    depthWrite: false,
  });
  const backdropPlane = new THREE.Mesh(quadGeometry, backdropMaterial);
  backdropPlane.position.z = -0.1;
  scene.add(backdropPlane);

  const video = document.createElement("video");
  video.src = `${import.meta.env.BASE_URL}video/source.mp4`;
  video.crossOrigin = "anonymous";
  video.preload = "auto";
  video.muted = true;
  video.playsInline = true;
  video.pause();
  const videoTexture = new THREE.VideoTexture(video);
  videoTexture.colorSpace = THREE.SRGBColorSpace;
  videoTexture.minFilter = THREE.LinearFilter;
  videoTexture.magFilter = THREE.LinearFilter;
  const videoPlane = new THREE.Mesh(
    quadGeometry,
    new THREE.MeshBasicMaterial({ map: videoTexture, toneMapped: false, transparent: false, opacity: 1 })
  );
  scene.add(videoPlane);

  const timeline = createSharedTimeline();
  let videoDuration = 0;
  let metadataReady = false;
  let pendingSeek = false;
  let lastSeekTs = 0;
  let lastRenderTs = 0;

  video.addEventListener("loadedmetadata", () => {
    videoDuration = video.duration || 0;
    metadataReady = videoDuration > 0;
    timeline.updateTargetProgress();
    startRenderLoop();
  });

  video.addEventListener("seeked", () => {
    pendingSeek = false;
    startRenderLoop();
  });

  const frame = (nowTs) => {
    const delta = Math.min((nowTs - timeline.lastFrameTs) / 1000, 0.05);
    timeline.lastFrameTs = nowTs;
    timeline.smoothProgress = damp(timeline.smoothProgress, timeline.targetProgress, prefersReducedMotion ? 26 : 14, delta);
    backdropUniforms.uScrollProgress.value = timeline.smoothProgress;
    progressBar.style.transform = `scaleX(${timeline.smoothProgress})`;
    root.style.setProperty("--scroll-progress", timeline.smoothProgress.toFixed(4));

    if (metadataReady) {
      const smoothTime = timeline.smoothProgress * videoDuration;
      const nowMs = performance.now();
      if (
        !pendingSeek &&
        nowMs - lastSeekTs >= (isLowPowerDevice ? 85 : 55) &&
        Math.abs(video.currentTime - smoothTime) > 1 / 24
      ) {
        pendingSeek = true;
        lastSeekTs = nowMs;
        video.currentTime = smoothTime;
      }
    }

    if (nowTs - lastRenderTs >= (isLowPowerDevice ? 1000 / 30 : 1000 / 60)) {
      renderer.render(scene, camera);
      lastRenderTs = nowTs;
    }

    const needsMore =
      Math.abs(timeline.targetProgress - timeline.smoothProgress) > 0.0009 ||
      pendingSeek ||
      (metadataReady && Math.abs(video.currentTime - timeline.smoothProgress * videoDuration) > 1 / 30);

    if (needsMore) {
      requestAnimationFrame(frame);
    } else {
      timeline.isAnimating = false;
    }
  };

  const startRenderLoop = () => {
    if (timeline.isAnimating) {
      return;
    }
    timeline.isAnimating = true;
    timeline.lastFrameTs = performance.now();
    requestAnimationFrame(frame);
  };

  window.addEventListener(
    "scroll",
    () => {
      timeline.updateTargetProgress();
      startRenderLoop();
    },
    { passive: true }
  );

  window.addEventListener("resize", () => {
    renderer.setSize(window.innerWidth * getRenderScale(), window.innerHeight * getRenderScale(), false);
    backdropUniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
    timeline.setTrackHeight();
    timeline.updateTargetProgress();
    startRenderLoop();
  });

  timeline.setTrackHeight();
  timeline.updateTargetProgress();
  startRenderLoop();
};

if (isMobile) {
  mobileExperience();
} else {
  desktopExperience();
}
