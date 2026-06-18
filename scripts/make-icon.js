// Генерирует media/icon.png (128x128) — иконку расширения для списка Extensions.
// Без внешних зависимостей: рисуем по пикселям и кодируем PNG через zlib.
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const S = 128;
const buf = Buffer.alloc(S * S * 4); // RGBA

function px(x, y, r, g, b, a) {
  if (x < 0 || y < 0 || x >= S || y >= S) return;
  const i = (y * S + x) * 4;
  const af = a / 255;
  buf[i] = Math.round(buf[i] * (1 - af) + r * af);
  buf[i + 1] = Math.round(buf[i + 1] * (1 - af) + g * af);
  buf[i + 2] = Math.round(buf[i + 2] * (1 - af) + b * af);
  buf[i + 3] = Math.max(buf[i + 3], a);
}

function rrect(x0, y0, x1, y1, rad, col) {
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      let inside = true;
      const cx = x < x0 + rad ? x0 + rad : (x > x1 - 1 - rad ? x1 - 1 - rad : x);
      const cy = y < y0 + rad ? y0 + rad : (y > y1 - 1 - rad ? y1 - 1 - rad : y);
      const dx = x - cx, dy = y - cy;
      if (dx * dx + dy * dy > rad * rad) inside = false;
      if (inside) px(x, y, col[0], col[1], col[2], col[3] == null ? 255 : col[3]);
    }
  }
}

// Фон — акцентный скруглённый квадрат
rrect(4, 4, 124, 124, 26, [38, 128, 235, 255]);
// Внутренняя «форма» — белое окно
rrect(26, 30, 102, 98, 10, [255, 255, 255, 255]);
// Заголовок окна
rrect(26, 30, 102, 44, 10, [203, 210, 217, 255]);
rrect(26, 38, 102, 46, 0, [255, 255, 255, 255]); // подровнять низ заголовка
rrect(26, 30, 102, 44, 10, [203, 210, 217, 255]);
// Поля ввода / элементы
rrect(34, 54, 70, 62, 3, [228, 231, 235, 255]);
rrect(34, 68, 70, 76, 3, [228, 231, 235, 255]);
// Акцентная кнопка
rrect(34, 82, 64, 92, 4, [38, 128, 235, 255]);
// «Виджет» справа
rrect(78, 54, 94, 90, 3, [228, 231, 235, 255]);

// --- Кодирование PNG ---
function crc32(b) {
  let c = ~0;
  for (let i = 0; i < b.length; i++) {
    c ^= b[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1));
  }
  return ~c >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}

const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(S, 0);
ihdr.writeUInt32BE(S, 4);
ihdr[8] = 8;   // bit depth
ihdr[9] = 6;   // color type RGBA
// остальные нули (compression, filter, interlace)

// Фильтр 0 на каждую строку
const raw = Buffer.alloc(S * (S * 4 + 1));
for (let y = 0; y < S; y++) {
  raw[y * (S * 4 + 1)] = 0;
  buf.copy(raw, y * (S * 4 + 1) + 1, y * S * 4, (y + 1) * S * 4);
}
const idat = zlib.deflateSync(raw, { level: 9 });

const png = Buffer.concat([
  sig,
  chunk("IHDR", ihdr),
  chunk("IDAT", idat),
  chunk("IEND", Buffer.alloc(0)),
]);

const out = path.join(__dirname, "..", "media", "icon.png");
fs.writeFileSync(out, png);
console.log("Иконка записана: " + out + " (" + png.length + " байт)");
