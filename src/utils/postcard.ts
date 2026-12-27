import type { HeartConfig } from '../types/valentime';

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

export function downloadPostcardPng(
  snapshotDataUrl: string,
  config: HeartConfig,
): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const w = 1200;
      const h = 1500;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(false);
        return;
      }

      // Deep velvet crimson backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#16040b');
      bg.addColorStop(0.55, '#1d050e');
      bg.addColorStop(1, '#100308');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Draw centered square-cropped 3D snapshot
      const artTop = 100;
      const artWidth = 1040;
      const artHeight = 960;
      const artLeft = (w - artWidth) * 0.5;

      const srcRatio = img.width / img.height;
      const dstRatio = artWidth / artHeight;
      let sx = 0;
      let sy = 0;
      let sw = img.width;
      let sh = img.height;
      if (srcRatio > dstRatio) {
        sw = img.height * dstRatio;
        sx = (img.width - sw) * 0.5;
      } else {
        sh = img.width / dstRatio;
        sy = (img.height - sh) * 0.5;
      }

      ctx.save();
      ctx.beginPath();
      ctx.rect(artLeft, artTop, artWidth, artHeight);
      ctx.clip();
      ctx.drawImage(img, sx, sy, sw, sh, artLeft, artTop, artWidth, artHeight);
      ctx.restore();

      // Subtle vignette over lower edge of snapshot for seamless transition
      const scrim = ctx.createLinearGradient(
        0,
        artTop + artHeight - 190,
        0,
        artTop + artHeight,
      );
      scrim.addColorStop(0, 'rgba(18,4,9,0)');
      scrim.addColorStop(1, 'rgba(18,4,9,1)');
      ctx.fillStyle = scrim;
      ctx.fillRect(artLeft, artTop + artHeight - 190, artWidth, 190);

      // Outer antique gold hairline frames
      ctx.strokeStyle = 'rgba(230, 184, 92, 0.42)';
      ctx.lineWidth = 2;
      ctx.strokeRect(48, 48, w - 96, h - 96);
      ctx.strokeStyle = 'rgba(230, 184, 92, 0.18)';
      ctx.lineWidth = 1;
      ctx.strokeRect(62, 62, w - 124, h - 124);

      // Dedication typography
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(230, 184, 92, 0.85)';
      ctx.font = '500 22px "Lora", Georgia, serif';
      ctx.fillText(`For ${config.to || 'My Dearest'}`, w * 0.5, 1138);

      ctx.fillStyle = '#f8f1e7';
      ctx.font = '600 46px "Dancing Script", "Lora", Georgia, serif';
      const noteLines = wrapText(
        ctx,
        config.note || "You don't need a special occasion to say I love you.",
        860,
      );
      noteLines.forEach((line, idx) => {
        ctx.fillText(line, w * 0.5, 1212 + idx * 54);
      });

      ctx.strokeStyle = 'rgba(230, 184, 92, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - 90, 1368);
      ctx.lineTo(w * 0.5 + 90, 1368);
      ctx.stroke();

      ctx.fillStyle = '#d4b27a';
      ctx.font = 'italic 28px "Lora", Georgia, serif';
      ctx.fillText(`— ${config.from || 'Your Valentine'}`, w * 0.5, 1412);

      const link = document.createElement('a');
      link.download = `valentime-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      resolve(true);
    };
    img.onerror = () => resolve(false);
    img.src = snapshotDataUrl;
  });
}
