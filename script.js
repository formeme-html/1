import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { AfterimagePass } from 'three/addons/postprocessing/AfterimagePass.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030308);
scene.fog = new THREE.FogExp2(0x030308, 0.016);
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(4.5, 2.2, 11);
camera.lookAt(0, 0.2, 0);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ReinhardToneMapping;
renderer.toneMappingExposure = 1.1;
document.body.appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.04;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.6;
controls.enableZoom = true;
controls.enablePan = false;
controls.maxPolarAngle = Math.PI / 1.6;
controls.minDistance = 3.8;
controls.maxDistance = 20.0;
controls.target.set(0, 0.3, 0);
const renderScene = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.2, 0.4, 0.7);
bloomPass.threshold = 0.25;
bloomPass.strength = 0.65;
bloomPass.radius = 0.5;
const afterimagePass = new AfterimagePass(0.45);
afterimagePass.uniforms['damp'].value = 0.96;
const composer = new EffectComposer(renderer);
composer.addPass(renderScene);
composer.addPass(afterimagePass);
composer.addPass(bloomPass);
const ambient = new THREE.AmbientLight(0x2a3a5a, 0.3);
scene.add(ambient);
const keyLight = new THREE.PointLight(0x5a7db0, 1.0, 22);
keyLight.position.set(3, 4, 7);
scene.add(keyLight);
const fillLight = new THREE.PointLight(0x6a5a9a, 0.6, 20);
fillLight.position.set(-5, 2, 5);
scene.add(fillLight);
const backLight = new THREE.PointLight(0x2a4a7a, 0.8, 26);
backLight.position.set(-1, -1, -10);
scene.add(backLight);
const accent1 = new THREE.PointLight(0x7799dd, 0.5, 18);
accent1.position.set(4, 1, -6);
scene.add(accent1);
const accent2 = new THREE.PointLight(0xaa77cc, 0.4, 16);
accent2.position.set(-4, 3, 6);
scene.add(accent2);
const bottomLight = new THREE.PointLight(0x3a5e8a, 0.25, 15);
bottomLight.position.set(0, -5, 2);
scene.add(bottomLight);
const flickerLights = [];
for (let i = 0; i < 6; i++) {
    const l = new THREE.PointLight(0x88aadd, 0.3, 14);
    l.position.set((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 5 + 1, (Math.random() - 0.5) * 8);
    scene.add(l);
    flickerLights.push(l);
}

function chaoticNoise(p, time = 0) {
    return Math.sin(p.x * 2.3 + time) * Math.cos(p.y * 2.7 + time * 0.7) * Math.sin(p.z * 2.1) * 0.7
        + Math.sin(p.x * 5.0 + time * 1.2) * Math.cos(p.z * 4.5) * 0.4
        + Math.sin(p.y * 6.0 + time * 0.9) * 0.35
        + Math.cos(p.x * 3.5 + p.z * 2.9) * 0.3;
}

const organismGroup = new THREE.Group();
const baseGeo = new THREE.SphereGeometry(1.7, 90, 70);
const positions = baseGeo.attributes.position.array;
const originalPositions = positions.slice();
function deformMesh(geo, timeOffset = 0, strength = 1.0) {
    const pos = geo.attributes.position.array;
    const orig = originalPositions;
    for (let i = 0; i < pos.length; i += 3) {
        const ox = orig[i], oy = orig[i + 1], oz = orig[i + 2];
        const len = Math.sqrt(ox * ox + oy * oy + oz * oz);
        const ux = ox / len, uy = oy / len, uz = oz / len;
        const n = chaoticNoise({ x: ux * 2.8, y: uy * 2.4, z: uz * 3.0 }, timeOffset);
        const r = (1.7 + n * 0.9) * strength;
        pos[i] = ux * r;
        pos[i + 1] = uy * r * 0.92;
        pos[i + 2] = uz * r;
    }
    geo.computeVertexNormals();
}
deformMesh(baseGeo, 0, 1.0);
const skinMat = new THREE.MeshStandardMaterial({ color: 0x4e6e8a, emissive: new THREE.Color(0x14253a), roughness: 0.6, metalness: 0.05, transparent: true, opacity: 0.68, side: THREE.DoubleSide });
const mainBody = new THREE.Mesh(baseGeo, skinMat);
organismGroup.add(mainBody);
const coreGeo = new THREE.SphereGeometry(1.0, 60, 50);
const corePos = coreGeo.attributes.position.array;
for (let i = 0; i < corePos.length; i += 3) {
    const x = corePos[i], y = corePos[i + 1], z = corePos[i + 2];
    const len = Math.sqrt(x * x + y * y + z * z);
    const ux = x / len, uy = y / len, uz = z / len;
    const n = chaoticNoise({ x: ux * 3.2, y: uy * 2.9, z: uz * 3.5 }, 0.5);
    const r = 1.0 + n * 0.5;
    corePos[i] = ux * r; corePos[i + 1] = uy * r; corePos[i + 2] = uz * r;
}
coreGeo.computeVertexNormals();
const coreMat = new THREE.MeshStandardMaterial({ color: 0x7a9ab0, emissive: new THREE.Color(0x1a2f4a), roughness: 0.4, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending });
const innerCore = new THREE.Mesh(coreGeo, coreMat);
organismGroup.add(innerCore);
const ghostGeo = new THREE.SphereGeometry(1.85, 70, 55);
const ghostMat = new THREE.MeshPhongMaterial({ color: 0x9a7fc0, emissive: new THREE.Color(0x281a3a), transparent: true, opacity: 0.2, wireframe: true, blending: THREE.AdditiveBlending });
const ghostShell = new THREE.Mesh(ghostGeo, ghostMat);
organismGroup.add(ghostShell);
const ghostGeo2 = new THREE.SphereGeometry(2.0, 60, 50);
const ghostMat2 = new THREE.MeshStandardMaterial({ color: 0x6a8fc0, emissive: new THREE.Color(0x15253a), transparent: true, opacity: 0.12, wireframe: true, blending: THREE.AdditiveBlending });
const ghostShell2 = new THREE.Mesh(ghostGeo2, ghostMat2);
organismGroup.add(ghostShell2);
const tendrilGroup = new THREE.Group();
const tendrilMat = new THREE.MeshStandardMaterial({ color: 0x5a7a9a, emissive: new THREE.Color(0x1a2a40), roughness: 0.7, transparent: true, opacity: 0.45 });
const curves = [
    [[1.8, 0.6, 0.3], [2.8, 1.5, -0.9], [3.8, 0.2, -1.8], [4.5, -0.8, -2.5]],
    [[-1.5, 1.9, 1.2], [-2.8, 3.0, 2.0], [-3.9, 2.2, 2.8], [-4.8, 1.0, 3.2]],
    [[0.8, -2.0, 1.5], [2.2, -3.0, 2.2], [3.5, -2.5, 3.0], [4.2, -1.8, 3.8]],
    [[-2.0, -0.5, -1.8], [-3.5, -1.8, -2.8], [-4.5, -0.8, -3.5], [-5.0, 0.5, -2.8]],
    [[1.2, 1.8, -2.0], [2.5, 3.0, -2.8], [3.8, 2.2, -3.5], [4.5, 1.0, -4.0]],
    [[-1.8, -1.8, 1.0], [-3.0, -2.8, 1.8], [-4.0, -2.0, 2.5], [-4.8, -0.5, 3.0]]
];
curves.forEach(pts => {
    const vecs = pts.map(p => new THREE.Vector3(p[0], p[1], p[2]));
    const curve = new THREE.CatmullRomCurve3(vecs);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.09, 8, false), tendrilMat);
    tendrilGroup.add(tube);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6), new THREE.MeshStandardMaterial({ color: 0x8aacd0, emissive: new THREE.Color(0x2a4060), transparent: true, opacity: 0.6 }));
    tip.position.copy(vecs[vecs.length - 1]);
    tendrilGroup.add(tip);
});
organismGroup.add(tendrilGroup);
const veinGroup = new THREE.Group();
const veinMat = new THREE.LineBasicMaterial({ color: 0x6a8fb0 });
for (let k = 0; k < 20; k++) {
    const pts = [];
    for (let t = 0; t <= 1.0; t += 0.04) {
        const ang = t * Math.PI * 5 + k;
        const rad = 2.0 + Math.sin(t * 15) * 0.5;
        pts.push(new THREE.Vector3(Math.sin(ang * 1.7) * rad * 0.9, Math.cos(ang * 2.3) * rad * 0.8, Math.sin(ang * 1.9) * rad));
    }
    veinGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), veinMat));
}
organismGroup.add(veinGroup);
scene.add(organismGroup);
const particleCount = 4500;
const particlesGeo = new THREE.BufferGeometry();
const posArray = new Float32Array(particleCount * 3);
const colorArray = new Float32Array(particleCount * 3);
const col1 = new THREE.Color(0x7a9ec0), col2 = new THREE.Color(0x9a80c0), col3 = new THREE.Color(0x5a7aaa);
for (let i = 0; i < particleCount; i++) {
    const r = 3.5 + Math.pow(Math.random(), 2.0) * 11.0;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos((Math.random() * 2) - 1);
    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.sin(phi) * Math.sin(theta) * 0.65;
    const z = r * Math.cos(phi);
    posArray[i * 3] = x + (Math.random() - 0.5) * 1.5;
    posArray[i * 3 + 1] = y + (Math.random() - 0.5) * 1.5;
    posArray[i * 3 + 2] = z + (Math.random() - 0.5) * 1.5;
    let mix = col1.clone().lerp(col2, Math.random());
    if (Math.random() > 0.6) mix.lerp(col3, Math.random());
    mix.multiplyScalar(0.5 + Math.random() * 0.8);
    colorArray[i * 3] = mix.r; colorArray[i * 3 + 1] = mix.g; colorArray[i * 3 + 2] = mix.b;
}
particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
particlesGeo.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));
const particlesMat = new THREE.PointsMaterial({ size: 0.06, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
const particles = new THREE.Points(particlesGeo, particlesMat);
scene.add(particles);
const starsGeo = new THREE.BufferGeometry();
const starsPos = new Float32Array(800 * 3);
for (let i = 0; i < 800; i++) {
    const r = 15 + Math.random() * 20;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos((Math.random() * 2) - 1);
    starsPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starsPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    starsPos[i * 3 + 2] = r * Math.cos(phi);
}
starsGeo.setAttribute('position', new THREE.BufferAttribute(starsPos, 3));
const starsMat = new THREE.PointsMaterial({ color: 0x8a9fc0, size: 0.12, transparent: true, blending: THREE.AdditiveBlending, opacity: 0.5 });
const stars = new THREE.Points(starsGeo, starsMat);
scene.add(stars);
const eyesGroup = new THREE.Group();
const eyeMat = new THREE.MeshStandardMaterial({ color: 0xddeeff, emissive: new THREE.Color(0x446688), transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending });
const eyePositions = [[2.5, 1.2, 2.0], [-2.8, 2.0, -1.5], [3.0, -1.5, -2.2], [-2.2, -1.8, 2.8], [1.8, 2.5, -2.5], [-3.0, -0.5, -3.0], [3.5, 0.8, 1.0], [-1.5, -2.5, -1.8]];
eyePositions.forEach(pos => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8), eyeMat.clone());
    eye.position.set(pos[0], pos[1], pos[2]);
    eye.userData.basePos = new THREE.Vector3(pos[0], pos[1], pos[2]);
    eye.userData.phase = Math.random() * 10;
    eyesGroup.add(eye);
});
scene.add(eyesGroup);

function createGothicTextTexture(text, color = '#aaccdd') {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 512;
    canvas.height = 256;
    ctx.fillStyle = 'transparent';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = 'bold 60px "Times New Roman", "Georgia", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(100,150,220,0.7)';
    ctx.shadowBlur = 15;
    ctx.fillStyle = color;
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#223344';
    ctx.lineWidth = 2;
    ctx.strokeText(text, canvas.width / 2, canvas.height / 2);
    for (let i = 0; i < 30; i++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
        ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
        ctx.strokeStyle = `rgba(80,120,180,${0.1 + Math.random() * 0.3})`;
        ctx.lineWidth = 1;
        ctx.stroke();
    }
    return new THREE.CanvasTexture(canvas);
}

const phrases = ["РАСКОЛ", "ПОРАЖЕНИЕ", "ТЕНИ", "ПАРАНОЙЯ", "ШЁПОТ", "УЕБИЩЕ", "УМРИ", "СТРАДАЙ", "ЛОШАРА", "МЕРТВОРОЖДЕННЫЙ"];
const textSprites = [];
phrases.forEach((phrase, idx) => {
    const tex = createGothicTextTexture(phrase, idx % 2 === 0 ? '#b8ccee' : '#c0a0d0');
    const material = new THREE.SpriteMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthTest: true, depthWrite: false });
    const sprite = new THREE.Sprite(material);
    const angle = (idx / phrases.length) * Math.PI * 2;
    const radius = 5.5 + Math.random() * 3;
    sprite.position.set(
        Math.cos(angle) * radius,
        (Math.random() - 0.5) * 3.5,
        Math.sin(angle) * radius
    );
    sprite.scale.set(2.0, 1.0, 1);
    sprite.userData = {
        basePos: sprite.position.clone(),
        speed: 0.002 + Math.random() * 0.005,
        angle: angle,
        radius: radius,
        floatAmp: 0.5 + Math.random() * 0.8,
        phase: Math.random() * 10
    };
    scene.add(sprite);
    textSprites.push(sprite);
});

function createGhostFigure() {
    const group = new THREE.Group();
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 1.6, 7), new THREE.MeshStandardMaterial({ color: 0x6a8aad, emissive: new THREE.Color(0x1a2a4a), transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, wireframe: true }));
    torso.position.y = 0.8;
    group.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 6), new THREE.MeshStandardMaterial({ color: 0x7a9ac0, emissive: new THREE.Color(0x1f3050), transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending }));
    head.position.y = 1.65;
    group.add(head);
    const armMat = new THREE.MeshStandardMaterial({ color: 0x5a7a9a, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending });
    const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.9), armMat);
    leftArm.position.set(-0.65, 1.1, 0);
    leftArm.rotation.z = 0.4;
    group.add(leftArm);
    const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.9), armMat);
    rightArm.position.set(0.65, 1.1, 0);
    rightArm.rotation.z = -0.4;
    group.add(rightArm);
    return group;
}

const ghosts = [];
for (let i = 0; i < 5; i++) {
    const ghost = createGhostFigure();
    const angle = (i / 5) * Math.PI * 2;
    const r = 4.0 + Math.random() * 2.5;
    ghost.position.set(Math.cos(angle) * r, Math.random() * 2 - 1, Math.sin(angle) * r);
    ghost.userData = {
        baseAngle: angle,
        radius: r,
        speed: 0.001 + Math.random() * 0.003,
        floatOffset: Math.random() * 10,
        scaleBase: 0.9 + Math.random() * 0.4
    };
    ghost.scale.setScalar(ghost.userData.scaleBase);
    scene.add(ghost);
    ghosts.push(ghost);
}
const metaGroup = new THREE.Group();
const metaMat = new THREE.LineBasicMaterial({ color: 0x3a5a8a });
for (let i = 0; i < 30; i++) {
    const pts = [];
    for (let j = 0; j < 15; j++) {
        const t = j / 14;
        const ang = t * Math.PI * 2 + i;
        const rad = 7.5;
        pts.push(new THREE.Vector3(Math.sin(ang * 1.4) * rad * 0.8 + (Math.random() - 0.5) * 1.5, Math.cos(ang * 2.1) * 2.5, Math.cos(ang * 1.8) * rad));
    }
    metaGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), metaMat));
}
scene.add(metaGroup);
const clock = new THREE.Clock();
function animate() {
    const delta = clock.getDelta();
    const elapsedTime = performance.now() * 0.001;
    controls.update();
    deformMesh(baseGeo, elapsedTime * 0.8, 1.0 + Math.sin(elapsedTime * 1.3) * 0.03);
    innerCore.scale.setScalar(1 + Math.sin(elapsedTime * 3.0) * 0.02);
    ghostShell.position.x = Math.sin(elapsedTime * 2.1) * 0.25;
    ghostShell.position.y = Math.cos(elapsedTime * 1.7) * 0.2;
    ghostShell.position.z = Math.sin(elapsedTime * 2.4) * 0.2;
    ghostShell.rotation.x += 0.005;
    ghostShell.rotation.y += 0.008;
    ghostShell2.position.x = Math.cos(elapsedTime * 1.9) * 0.3;
    ghostShell2.position.y = Math.sin(elapsedTime * 2.3) * 0.25;
    ghostShell2.position.z = Math.cos(elapsedTime * 2.0) * 0.25;
    ghostShell2.rotation.z += 0.006;
    ghostShell2.rotation.x += 0.007;
    tendrilGroup.rotation.y += 0.002;
    tendrilGroup.rotation.x = Math.sin(elapsedTime * 0.5) * 0.1;
    veinGroup.rotation.y += 0.0015;
    veinGroup.rotation.z += 0.001;
    const positions = particles.geometry.attributes.position.array;
    for (let i = 0; i < positions.length; i += 3) {
        if (i % 7 === 0) {
            positions[i] += (Math.random() - 0.5) * 0.008;
            positions[i + 1] += (Math.random() - 0.5) * 0.008;
            positions[i + 2] += (Math.random() - 0.5) * 0.008;
        }
    }
    particles.geometry.attributes.position.needsUpdate = true;
    particles.rotation.y += 0.0005;
    stars.rotation.y -= 0.0002;
    metaGroup.rotation.y += 0.0003;
    metaGroup.rotation.x += 0.0002;
    textSprites.forEach(sprite => {
        const data = sprite.userData;
        data.angle += data.speed;
        sprite.position.x = Math.cos(data.angle) * data.radius;
        sprite.position.z = Math.sin(data.angle) * data.radius;
        sprite.position.y = data.basePos.y + Math.sin(elapsedTime * 1.5 + data.phase) * 0.4;
        sprite.material.opacity = 0.5 + Math.sin(elapsedTime * 2.0 + data.phase) * 0.3;
    });
    ghosts.forEach(ghost => {
        const data = ghost.userData;
        data.baseAngle += data.speed;
        ghost.position.x = Math.cos(data.baseAngle) * data.radius;
        ghost.position.z = Math.sin(data.baseAngle) * data.radius;
        ghost.position.y = Math.sin(elapsedTime * 1.2 + data.floatOffset) * 1.2;
        ghost.rotation.y = data.baseAngle + Math.PI / 2;
        ghost.material?.forEach?.(mat => { if (mat) mat.opacity = 0.15 + Math.sin(elapsedTime * 2.5) * 0.1; });
        ghost.children.forEach(child => { if (child.material) child.material.opacity = 0.2 + Math.sin(elapsedTime * 3) * 0.1; });
        ghost.scale.setScalar(data.scaleBase * (0.9 + Math.sin(elapsedTime * 2) * 0.1));
    });
    flickerLights.forEach((l, idx) => {
        l.intensity = 0.2 + Math.sin(elapsedTime * 5.0 + idx) * 0.15 + Math.random() * 0.1;
        if (Math.random() < 0.02) l.position.x += (Math.random() - 0.5) * 0.3;
    });
    accent1.intensity = 0.4 + Math.sin(elapsedTime * 3.0) * 0.2;
    accent2.intensity = 0.3 + Math.cos(elapsedTime * 2.5) * 0.15;
    keyLight.intensity = 1.0 + Math.sin(elapsedTime * 1.5) * 0.15;
    eyesGroup.children.forEach((eye, i) => {
        const base = eye.userData.basePos;
        eye.position.x = base.x + Math.sin(elapsedTime * 1.2 + i) * 0.2;
        eye.position.y = base.y + Math.cos(elapsedTime * 1.5 + i) * 0.15;
        eye.position.z = base.z + Math.sin(elapsedTime * 1.8 + i) * 0.2;
        eye.material.opacity = 0.3 + Math.sin(elapsedTime * 3.0 + i) * 0.25;
        eye.scale.setScalar(0.8 + Math.sin(elapsedTime * 4.0 + i) * 0.3);
    });

    composer.render();
    requestAnimationFrame(animate);
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
});
setTimeout(() => { controls.autoRotate = true; }, 500);
console.log('Прости меня, Господь... если Ты есть');