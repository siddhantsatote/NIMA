import qrcode from './qrcode.js';

/**
 * Render a crisp square QR code PNG data URL (300px default = 300 DPI at 1x1 inch).
 */
export function generateQrPngDataUrl(text, sizePx = 300) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();

  const count = qr.getModuleCount();
  const quietModules = 2;
  const totalModules = count + quietModules * 2;
  const moduleSize = Math.max(1, Math.floor(sizePx / totalModules));
  const actualSize = totalModules * moduleSize;

  const canvas = document.createElement('canvas');
  canvas.width = actualSize;
  canvas.height = actualSize;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, actualSize, actualSize);

  ctx.fillStyle = '#000000';
  for (let r = 0; r < count; r += 1) {
    for (let c = 0; c < count; c += 1) {
      if (qr.isDark(r, c)) {
        ctx.fillRect(
          (c + quietModules) * moduleSize,
          (r + quietModules) * moduleSize,
          moduleSize,
          moduleSize
        );
      }
    }
  }

  return canvas.toDataURL('image/png');
}
