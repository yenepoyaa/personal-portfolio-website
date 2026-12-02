import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { portfolioData } from './data.js';

document.addEventListener('DOMContentLoaded', () => {
  hydrateContent();
  initNavigation();
  initTabs();
  initProjectFilters();
  initModal();
  initContactForm();
  initScrollReveal();
  initHero3D();
  initTech3D();
});

/* ---------------------------------------------------------
   1. DATA HYDRATION
--------------------------------------------------------- */
function hydrateContent() {
  const { profile, experience, education, certifications, projects, skillGroups } = portfolioData;

  document.getElementById('heroName').textContent = profile.name;
  document.getElementById('heroRole').textContent = profile.role;
  document.getElementById('heroBio').textContent = profile.bio;
  document.getElementById('year').textContent = new Date().getFullYear();

  // Render Experience
  const expContainer = document.getElementById('experienceList');
  expContainer.innerHTML = experience
    .map(
      (item) => `
      <article class="glass-card timeline-item">
        <span class="timeline-period">${item.period}</span>
        <h3 class="timeline-title">${item.title}</h3>
        <p class="timeline-org">${item.organization}</p>
        <p class="timeline-desc">${item.description}</p>
      </article>
    `
    )
    .join('');

  // Render Education
  const eduContainer = document.getElementById('educationList');
  eduContainer.innerHTML = education
    .map(
      (item) => `
      <article class="glass-card timeline-item">
        <span class="timeline-period">${item.period}</span>
        <h3 class="timeline-title">${item.title}</h3>
        <p class="timeline-org">${item.organization}</p>
        <p class="timeline-desc">${item.description}</p>
      </article>
    `
    )
    .join('');

  // Render Certifications
  const certContainer = document.getElementById('certificationsList');
  certContainer.innerHTML = certifications
    .map(
      (cert) => `
      <article class="glass-card cert-card">
        <span class="cert-issuer">${cert.issuer}</span>
        <h3 class="cert-title">${cert.title}</h3>
      </article>
    `
    )
    .join('');

  // Render Projects
  renderProjects(projects);

  // Render Skills Matrix
  const matrixContainer = document.getElementById('skillsMatrix');
  matrixContainer.innerHTML = skillGroups
    .map(
      (group) => `
      <article class="glass-card skill-group-card">
        <h3 class="skill-group-title">${group.category}</h3>
        <div class="skill-pills">
          ${group.skills.map((skill) => `<span class="skill-pill">${skill}</span>`).join('')}
        </div>
      </article>
    `
    )
    .join('');
}

function renderProjects(projectList) {
  const grid = document.getElementById('projectsGrid');
  grid.innerHTML = projectList
    .map(
      (proj) => `
      <article class="glass-card project-card" data-number="${proj.number}" tabindex="0" role="button" aria-label="View details for ${proj.title}">
        <div>
          <div class="project-top">
            <span class="project-num">${proj.number}</span>
            <span class="project-badge">${proj.category}</span>
          </div>
          <h3 class="project-title">${proj.title}</h3>
          <p class="project-meta">${proj.year} • ${proj.subtitle}</p>
          <p class="project-summary">${proj.summary}</p>
        </div>
        <div>
          <div class="project-tags">
            ${proj.tags.map((t) => `<span class="tag">${t}</span>`).join('')}
          </div>
          <span class="project-cta">Inspect Architecture →</span>
        </div>
      </article>
    `
    )
    .join('');

  // Attach 3D tilt + modal triggers
  grid.querySelectorAll('.project-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });

    const openHandler = () => {
      const proj = portfolioData.projects.find((p) => p.number === card.dataset.number);
      if (proj) openProjectModal(proj);
    };

    card.addEventListener('click', openHandler);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openHandler();
      }
    });
  });
}

/* ---------------------------------------------------------
   2. NAVIGATION, TABS, FILTERS, MODAL & FORM
--------------------------------------------------------- */
function initNavigation() {
  const toggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  toggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

function initTabs() {
  const buttons = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.tab-panel');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      panels.forEach((p) => {
        p.classList.remove('active');
        p.hidden = true;
      });

      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      const target = document.getElementById(btn.dataset.tab);
      if (target) {
        target.classList.add('active');
        target.hidden = false;
      }
    });
  });
}

function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const category = btn.dataset.filter;
      const filtered =
        category === 'all'
          ? portfolioData.projects
          : portfolioData.projects.filter((p) => p.category === category);

      renderProjects(filtered);
    });
  });
}

function initModal() {
  const modal = document.getElementById('projectModal');
  const closeBtn = document.getElementById('modalClose');

  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
  };

  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });
}

function openProjectModal(project) {
  const modal = document.getElementById('projectModal');
  document.getElementById('modalNumber').textContent = project.number;
  document.getElementById('modalYear').textContent = project.year;
  document.getElementById('modalCategory').textContent = project.category;
  document.getElementById('modalTitle').textContent = project.title;
  document.getElementById('modalDesc').textContent = project.summary;
  document.getElementById('modalHighlights').innerHTML = project.highlights
    .map((h) => `<li>${h}</li>`)
    .join('');
  document.getElementById('modalTags').innerHTML = project.tags
    .map((t) => `<span class="tag">${t}</span>`)
    .join('');

  modal.hidden = false;
  document.body.style.overflow = 'hidden';
}

function initContactForm() {
  const form = document.getElementById('contactForm');
  const statusEl = document.getElementById('formStatus');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    statusEl.textContent = '';
    statusEl.className = 'form-status';

    const name = document.getElementById('senderName').value.trim();
    const email = document.getElementById('senderEmail').value.trim();
    const subject = document.getElementById('senderSubject').value.trim();
    const message = document.getElementById('senderMessage').value.trim();

    let valid = true;

    const setErr = (id, msg) => {
      document.getElementById(id).textContent = msg;
      if (msg) valid = false;
    };

    setErr('nameError', name.length < 2 ? 'Please enter your name.' : '');
    setErr(
      'emailError',
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Please enter a valid email address.'
    );
    setErr('subjectError', subject.length < 3 ? 'Please enter a subject.' : '');
    setErr('messageError', message.length < 10 ? 'Please write at least 10 characters.' : '');

    if (!valid) return;

    const mailtoUrl = `mailto:${portfolioData.profile.email}?subject=${encodeURIComponent(
      `[Portfolio] ${subject} — ${name}`
    )}&body=${encodeURIComponent(`From: ${name} (${email})

${message}`)}`;

    statusEl.textContent = 'Message validated! Opening your default email client...';
    statusEl.classList.add('success');
    window.location.href = mailtoUrl;
    form.reset();
  });
}

function initScrollReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

/* ---------------------------------------------------------
   3. THREE.JS HERO SCENE (STYLIZED AI CORE & ORBITAL RINGS)
--------------------------------------------------------- */
function initHero3D() {
  const container = document.getElementById('heroCanvasContainer');
  const canvas = document.getElementById('hero3dCanvas');
  const fallback = document.getElementById('heroFallback');

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    canvas.hidden = true;
    fallback.hidden = false;
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(0, 0.4, 6.2);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);

  // Lighting
  const ambientLight = new THREE.AmbientLight(0x8b5cf6, 0.8);
  scene.add(ambientLight);

  const pointLight1 = new THREE.PointLight(0xa78bfa, 22, 20);
  pointLight1.position.set(3, 3, 4);
  scene.add(pointLight1);

  const pointLight2 = new THREE.PointLight(0x38bdf8, 16, 20);
  pointLight2.position.set(-4, -2, 3);
  scene.add(pointLight2);

  // Sculptural Group
  const sculpture = new THREE.Group();
  scene.add(sculpture);

  // Inner Glowing Icosahedron Core
  const coreGeo = new THREE.IcosahedronGeometry(1.15, 1);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x6d28d9,
    emissive: 0x4c1d95,
    emissiveIntensity: 0.8,
    roughness: 0.2,
    metalness: 0.8
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  sculpture.add(coreMesh);

  // Wireframe Neural Cage
  const wireGeo = new THREE.IcosahedronGeometry(1.55, 2);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xa78bfa,
    wireframe: true,
    transparent: true,
    opacity: 0.26
  });
  const wireMesh = new THREE.Mesh(wireGeo, wireMat);
  sculpture.add(wireMesh);

  // Orbital Torus Rings
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xc4b5fd,
    metalness: 0.85,
    roughness: 0.15
  });

  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.025, 16, 100), ringMat);
  ring1.rotation.x = Math.PI / 2.6;
  sculpture.add(ring1);

  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.018, 16, 100), ringMat);
  ring2.rotation.y = Math.PI / 3;
  sculpture.add(ring2);

  // Floating Ambient Particles
  const particleCount = 140;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 9;
  }
  const particlesGeo = new THREE.BufferGeometry();
  particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particlesMat = new THREE.PointsMaterial({
    color: 0xc4b5fd,
    size: 0.035,
    transparent: true,
    opacity: 0.75
  });
  const particles = new THREE.Points(particlesGeo, particlesMat);
  scene.add(particles);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enableZoom = false;
  controls.enablePan = false;

  // Mouse Parallax
  let mouseX = 0;
  let mouseY = 0;
  container.addEventListener('pointermove', (e) => {
    const rect = container.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.6;
    mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.6;
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    coreMesh.rotation.y = t * 0.35;
    coreMesh.rotation.x = t * 0.2;
    wireMesh.rotation.y = -t * 0.22;
    ring1.rotation.z = t * 0.4;
    ring2.rotation.x = t * 0.3;
    particles.rotation.y = t * 0.05;

    sculpture.position.y = Math.sin(t * 1.4) * 0.12;
    sculpture.rotation.y += (mouseX - sculpture.rotation.y) * 0.05;
    sculpture.rotation.x += (mouseY - sculpture.rotation.x) * 0.05;

    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    if (!container.clientWidth) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });
}

/* ---------------------------------------------------------
   4. THREE.JS TECHSTACK (INTERACTIVE 3D SKILL SPHERES)
--------------------------------------------------------- */
function initTech3D() {
  const container = document.getElementById('techCanvasContainer');
  const canvas = document.getElementById('tech3dCanvas');
  const tooltip = document.getElementById('techTooltip');

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    container.style.display = 'none';
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 10.5);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);

  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const dirLight = new THREE.DirectionalLight(0xc4b5fd, 2.2);
  dirLight.position.set(5, 8, 7);
  scene.add(dirLight);

  const nodesGroup = new THREE.Group();
  scene.add(nodesGroup);

  const meshes = [];
  const nodes = portfolioData.tech3dNodes;

  nodes.forEach((node, idx) => {
    // Create dynamic canvas texture for each 3D sphere label
    const texCanvas = document.createElement('canvas');
    texCanvas.width = 512;
    texCanvas.height = 256;
    const ctx = texCanvas.getContext('2d');

    ctx.fillStyle = '#151129';
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = node.color;
    ctx.lineWidth = 14;
    ctx.strokeRect(8, 8, 496, 240);

    ctx.fillStyle = '#f5f3ff';
    ctx.font = 'bold 40px Space Grotesk, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(node.name, 256, 128);

    const texture = new THREE.CanvasTexture(texCanvas);
    const geometry = new THREE.SphereGeometry(0.78, 32, 32);
    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.3,
      metalness: 0.4
    });

    const sphere = new THREE.Mesh(geometry, material);

    // Fibonacci sphere distribution
    const phi = Math.acos(-1 + (2 * idx) / nodes.length);
    const theta = Math.sqrt(nodes.length * Math.PI) * phi;
    const radius = 3.5;

    sphere.position.setFromSphericalCoords(radius, phi, theta);
    sphere.userData = {
      name: node.name,
      baseY: sphere.position.y,
      phase: idx * 0.7
    };

    nodesGroup.add(sphere);
    meshes.push(sphere);
  });

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enableZoom = false;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(-99, -99);

  container.addEventListener('pointermove', (e) => {
    const rect = container.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(meshes);

    if (hits.length > 0) {
      const hitObj = hits[0].object;
      tooltip.textContent = hitObj.userData.name;
      tooltip.style.left = `${e.clientX - rect.left}px`;
      tooltip.style.top = `${e.clientY - rect.top}px`;
      tooltip.hidden = false;
      canvas.style.cursor = 'pointer';
    } else {
      tooltip.hidden = true;
      canvas.style.cursor = 'grab';
    }
  });

  container.addEventListener('pointerleave', () => {
    tooltip.hidden = true;
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    nodesGroup.rotation.y = t * 0.18;
    meshes.forEach((m) => {
      m.position.y = m.userData.baseY + Math.sin(t * 2 + m.userData.phase) * 0.14;
      m.lookAt(camera.position);
    });

    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    if (!container.clientWidth) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });
}
