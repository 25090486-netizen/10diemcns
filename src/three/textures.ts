import * as THREE from 'three';

export interface ProceduralTextureSet {
  velvetBump: THREE.CanvasTexture;
  velvetRoughness: THREE.CanvasTexture;
  brushedBump: THREE.CanvasTexture;
  satinBump: THREE.CanvasTexture;
  marbleColor: THREE.CanvasTexture;
  marbleBump: THREE.CanvasTexture;
  parchmentColor: THREE.CanvasTexture;
  waxSealColor: THREE.CanvasTexture;
  waxSealBump: THREE.CanvasTexture;
  glowSprite: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function pseudoNoise(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function configureRepeat(
  tex: THREE.CanvasTexture,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number,
  isColor: boolean,
): THREE.CanvasTexture {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(
  maxAnisotropy: number,
): ProceduralTextureSet {
  const textures: THREE.CanvasTexture[] = [];

  // 1. Velvet micro-pile bump & roughness
  const [vCanvas, vCtx] = makeCanvas(256);
  const vImg = vCtx.createImageData(256, 256);
  for (let y = 0; y < 256; y += 1) {
    for (let x = 0; x < 256; x += 1) {
      const i = (y * 256 + x) * 4;
      const grain = pseudoNoise(x * 0.7, y * 0.7);
      const weave =
        Math.sin(x * 0.14 + Math.sin(y * 0.08) * 1.4) * 0.5 + 0.5;
      const val = Math.floor(110 + grain * 90 + weave * 35);
      vImg.data[i] = val;
      vImg.data[i + 1] = val;
      vImg.data[i + 2] = val;
      vImg.data[i + 3] = 255;
    }
  }
  vCtx.putImageData(vImg, 0, 0);
  const velvetBump = configureRepeat(
    new THREE.CanvasTexture(vCanvas),
    3,
    3,
    maxAnisotropy,
    false,
  );
  textures.push(velvetBump);

  const [vrCanvas, vrCtx] = makeCanvas(256);
  const vrImg = vrCtx.createImageData(256, 256);
  for (let y = 0; y < 256; y += 1) {
    for (let x = 0; x < 256; x += 1) {
      const i = (y * 256 + x) * 4;
      const swirl =
        Math.sin((x + y) * 0.04) * 0.5 +
        Math.cos((x - y * 0.6) * 0.06) * 0.5;
      const grain = pseudoNoise(x, y);
      const val = Math.max(
        130,
        Math.min(235, Math.floor(180 + swirl * 28 + grain * 24)),
      );
      vrImg.data[i] = val;
      vrImg.data[i + 1] = val;
      vrImg.data[i + 2] = val;
      vrImg.data[i + 3] = 255;
    }
  }
  vrCtx.putImageData(vrImg, 0, 0);
  const velvetRoughness = configureRepeat(
    new THREE.CanvasTexture(vrCanvas),
    2,
    2,
    maxAnisotropy,
    false,
  );
  textures.push(velvetRoughness);

  // 2. Brushed metal anisotropy bump
  const [bCanvas, bCtx] = makeCanvas(256);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 1) {
    const shade = Math.floor(108 + pseudoNoise(y * 1.3, 4.2) * 40);
    bCtx.strokeStyle = `rgb(${shade},${shade},${shade})`;
    bCtx.lineWidth = 1;
    bCtx.beginPath();
    bCtx.moveTo(0, y + 0.5);
    bCtx.lineTo(256, y + 0.5);
    bCtx.stroke();
  }
  const brushedBump = configureRepeat(
    new THREE.CanvasTexture(bCanvas),
    2,
    4,
    maxAnisotropy,
    false,
  );
  textures.push(brushedBump);

  // 3. Quilted satin diamond-tuft bump
  const [sCanvas, sCtx] = makeCanvas(256);
  sCtx.fillStyle = '#d8d8d8';
  sCtx.fillRect(0, 0, 256, 256);
  const step = 64;
  for (let gy = -step; gy <= 256 + step; gy += step) {
    for (let gx = -step; gx <= 256 + step; gx += step) {
      const grad = sCtx.createRadialGradient(
        gx + step * 0.5,
        gy + step * 0.5,
        4,
        gx + step * 0.5,
        gy + step * 0.5,
        step * 0.6,
      );
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.7, '#bdbdbd');
      grad.addColorStop(1, '#444444');
      sCtx.fillStyle = grad;
      sCtx.beginPath();
      sCtx.moveTo(gx + step * 0.5, gy);
      sCtx.lineTo(gx + step, gy + step * 0.5);
      sCtx.lineTo(gx + step * 0.5, gy + step);
      sCtx.lineTo(gx, gy + step * 0.5);
      sCtx.closePath();
      sCtx.fill();
    }
  }
  sCtx.strokeStyle = '#383838';
  sCtx.lineWidth = 2.5;
  for (let i = -256; i <= 512; i += step) {
    sCtx.beginPath();
    sCtx.moveTo(i, 0);
    sCtx.lineTo(i + 256, 256);
    sCtx.stroke();
    sCtx.beginPath();
    sCtx.moveTo(i, 256);
    sCtx.lineTo(i + 256, 0);
    sCtx.stroke();
  }
  const satinBump = configureRepeat(
    new THREE.CanvasTexture(sCanvas),
    2.5,
    2.5,
    maxAnisotropy,
    false,
  );
  textures.push(satinBump);

  // 4. Subtle dark rose marble floor / pedestal texture
  const [mCanvas, mCtx] = makeCanvas(512);
  const mGrad = mCtx.createLinearGradient(0, 0, 512, 512);
  mGrad.addColorStop(0, '#230b14');
  mGrad.addColorStop(0.5, '#19060d');
  mGrad.addColorStop(1, '#2a0e18');
  mCtx.fillStyle = mGrad;
  mCtx.fillRect(0, 0, 512, 512);

  for (let v = 0; v < 22; v += 1) {
    mCtx.strokeStyle =
      v % 3 === 0
        ? 'rgba(230, 184, 92, 0.12)'
        : 'rgba(244, 212, 200, 0.06)';
    mCtx.lineWidth = v % 3 === 0 ? 1.4 : 0.8 + (v % 4) * 0.5;
    mCtx.beginPath();
    let py = (v / 22) * 512;
    mCtx.moveTo(0, py);
    for (let x = 0; x <= 512; x += 24) {
      py +=
        Math.sin(x * 0.018 + v * 1.1) * 9 +
        (pseudoNoise(x * 0.05, v * 3.7) - 0.5) * 6;
      mCtx.lineTo(x, py);
    }
    mCtx.stroke();
  }
  const marbleColor = configureRepeat(
    new THREE.CanvasTexture(mCanvas),
    2,
    2,
    maxAnisotropy,
    true,
  );
  textures.push(marbleColor);

  const [mbCanvas, mbCtx] = makeCanvas(256);
  mbCtx.fillStyle = '#909090';
  mbCtx.fillRect(0, 0, 256, 256);
  for (let v = 0; v < 14; v += 1) {
    mbCtx.strokeStyle = 'rgba(220,220,220,0.3)';
    mbCtx.lineWidth = 1.5;
    mbCtx.beginPath();
    let py = (v / 14) * 256;
    mbCtx.moveTo(0, py);
    for (let x = 0; x <= 256; x += 16) {
      py += Math.sin(x * 0.03 + v) * 8;
      mbCtx.lineTo(x, py);
    }
    mbCtx.stroke();
  }
  const marbleBump = configureRepeat(
    new THREE.CanvasTexture(mbCanvas),
    2,
    2,
    maxAnisotropy,
    false,
  );
  textures.push(marbleBump);

  // 5. Parchment letter texture with heartfelt Vietnamese note & delicate gold border
  const [pCanvas, pCtx] = makeCanvas(1024);
  const pGrad = pCtx.createLinearGradient(0, 0, 1024, 1024);
  pGrad.addColorStop(0, '#f5e7ce');
  pGrad.addColorStop(0.5, '#ecd9b9');
  pGrad.addColorStop(1, '#dfc59c');
  pCtx.fillStyle = pGrad;
  pCtx.fillRect(0, 0, 1024, 1024);

  // Subtle fiber speckles
  for (let i = 0; i < 1200; i += 1) {
    const x = pseudoNoise(i, 1.3) * 1024;
    const y = pseudoNoise(i, 9.7) * 1024;
    pCtx.fillStyle =
      i % 2 === 0 ? 'rgba(130, 92, 50, 0.06)' : 'rgba(255, 250, 240, 0.09)';
    pCtx.fillRect(x, y, 3, 3);
  }

  // Ornate gilded hairline border
  pCtx.strokeStyle = 'rgba(155, 110, 48, 0.48)';
  pCtx.lineWidth = 4;
  pCtx.strokeRect(46, 46, 932, 932);
  pCtx.strokeStyle = 'rgba(155, 110, 48, 0.28)';
  pCtx.lineWidth = 2;
  pCtx.strokeRect(62, 62, 900, 900);

  // Letter copy (sharp Vietnamese serif script)
  pCtx.fillStyle = '#4e2522';
  pCtx.textAlign = 'center';
  pCtx.font = 'italic 52px "Cormorant Garamond", Georgia, serif';
  pCtx.fillText('Kính gửi Thầy / Cô,', 512, 185);

  pCtx.font = 'italic 34px "Cormorant Garamond", Georgia, serif';
  pCtx.fillStyle = '#5a302b';
  const lines = [
    'Từng góc nhỏ trong trang web này',
    'đều được em gói ghém bằng cả',
    'sự chỉn chu, lòng biết ơn và chút',
    'mơ mộng của riêng mình.',
    '',
    'Cảm ơn Thầy / Cô đã dành thời gian',
    'lắng nghe và xem bài thi của em.',
    'Nếu có một điều ước thật khẽ cho',
    'học phần này, mong rằng sự cố gắng',
    'ấy sẽ được thương bằng một con điểm',
    'thật tròn trịa và rực rỡ ạ!',
  ];
  lines.forEach((line, idx) => {
    pCtx.fillText(line, 512, 278 + idx * 48);
  });

  pCtx.strokeStyle = 'rgba(158, 23, 52, 0.36)';
  pCtx.lineWidth = 2.2;
  pCtx.beginPath();
  pCtx.moveTo(312, 818);
  pCtx.lineTo(712, 818);
  pCtx.stroke();

  pCtx.fillStyle = '#8d1934';
  pCtx.font = 'italic 46px "Cormorant Garamond", Georgia, serif';
  pCtx.fillText('Thân mến, học trò nhỏ', 512, 892);

  const parchmentColor = new THREE.CanvasTexture(pCanvas);
  parchmentColor.colorSpace = THREE.SRGBColorSpace;
  parchmentColor.anisotropy = maxAnisotropy;
  parchmentColor.needsUpdate = true;
  textures.push(parchmentColor);

  // 6. Embossed wax seal texture & bump
  const [wsCanvas, wsCtx] = makeCanvas(256);
  wsCtx.fillStyle = '#b41d3c';
  wsCtx.fillRect(0, 0, 256, 256);
  const wsGrad = wsCtx.createRadialGradient(112, 108, 12, 128, 128, 120);
  wsGrad.addColorStop(0, '#d94563');
  wsGrad.addColorStop(0.55, '#9d1431');
  wsGrad.addColorStop(1, '#61091d');
  wsCtx.fillStyle = wsGrad;
  wsCtx.beginPath();
  wsCtx.arc(128, 128, 124, 0, Math.PI * 2);
  wsCtx.fill();

  wsCtx.strokeStyle = '#f1cb78';
  wsCtx.lineWidth = 5;
  wsCtx.beginPath();
  wsCtx.arc(128, 128, 92, 0, Math.PI * 2);
  wsCtx.stroke();

  // Embossed heart inside seal
  wsCtx.fillStyle = '#f1cb78';
  wsCtx.beginPath();
  wsCtx.moveTo(128, 166);
  wsCtx.bezierCurveTo(78, 134, 72, 92, 104, 88);
  wsCtx.bezierCurveTo(118, 86, 125, 98, 128, 106);
  wsCtx.bezierCurveTo(131, 98, 138, 86, 152, 88);
  wsCtx.bezierCurveTo(184, 92, 178, 134, 128, 166);
  wsCtx.closePath();
  wsCtx.fill();

  const waxSealColor = new THREE.CanvasTexture(wsCanvas);
  waxSealColor.colorSpace = THREE.SRGBColorSpace;
  waxSealColor.anisotropy = maxAnisotropy;
  waxSealColor.needsUpdate = true;
  textures.push(waxSealColor);

  const [wsbCanvas, wsbCtx] = makeCanvas(256);
  wsbCtx.fillStyle = '#555555';
  wsbCtx.fillRect(0, 0, 256, 256);
  wsbCtx.strokeStyle = '#f0f0f0';
  wsbCtx.lineWidth = 10;
  wsbCtx.beginPath();
  wsbCtx.arc(128, 128, 92, 0, Math.PI * 2);
  wsbCtx.stroke();
  wsbCtx.fillStyle = '#ffffff';
  wsbCtx.beginPath();
  wsbCtx.moveTo(128, 166);
  wsbCtx.bezierCurveTo(78, 134, 72, 92, 104, 88);
  wsbCtx.bezierCurveTo(118, 86, 125, 98, 128, 106);
  wsbCtx.bezierCurveTo(131, 98, 138, 86, 152, 88);
  wsbCtx.bezierCurveTo(184, 92, 178, 134, 128, 166);
  wsbCtx.closePath();
  wsbCtx.fill();
  const waxSealBump = new THREE.CanvasTexture(wsbCanvas);
  waxSealBump.colorSpace = THREE.NoColorSpace;
  waxSealBump.anisotropy = maxAnisotropy;
  waxSealBump.needsUpdate = true;
  textures.push(waxSealBump);

  // 7. Soft radial gold dust glow sprite
  const [gCanvas, gCtx] = makeCanvas(64);
  const gGrad = gCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gGrad.addColorStop(0, 'rgba(255, 240, 200, 1)');
  gGrad.addColorStop(0.28, 'rgba(242, 198, 112, 0.72)');
  gGrad.addColorStop(0.65, 'rgba(218, 142, 82, 0.18)');
  gGrad.addColorStop(1, 'rgba(218, 142, 82, 0)');
  gCtx.fillStyle = gGrad;
  gCtx.fillRect(0, 0, 64, 64);
  const glowSprite = new THREE.CanvasTexture(gCanvas);
  glowSprite.colorSpace = THREE.SRGBColorSpace;
  glowSprite.needsUpdate = true;
  textures.push(glowSprite);

  // 8. Soft contact shadow beneath heart/pedestal
  const [csCanvas, csCtx] = makeCanvas(256);
  const csGrad = csCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
  csGrad.addColorStop(0, 'rgba(6, 1, 4, 0.78)');
  csGrad.addColorStop(0.5, 'rgba(6, 1, 4, 0.36)');
  csGrad.addColorStop(1, 'rgba(6, 1, 4, 0)');
  csCtx.fillStyle = csGrad;
  csCtx.fillRect(0, 0, 256, 256);
  const contactShadow = new THREE.CanvasTexture(csCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;
  contactShadow.needsUpdate = true;
  textures.push(contactShadow);

  return {
    velvetBump,
    velvetRoughness,
    brushedBump,
    satinBump,
    marbleColor,
    marbleBump,
    parchmentColor,
    waxSealColor,
    waxSealBump,
    glowSprite,
    contactShadow,
    dispose: () => {
      textures.forEach((t) => t.dispose());
    },
  };
}
