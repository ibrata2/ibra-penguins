// Optional sprite-sheet characters (game-2d-animation pipeline). If src/assets/sprites/index.json
// names a sheet for a character, it replaces the code-drawn version; otherwise nothing changes.
export const SPRITES = { penguin: null, friend: null };

const ANIM_FOR = (p) => {
  if (p.state === 'walk') return 'walk';
  if (p.state === 'air') return p.spin ? 'fly' : p.floating > 0 ? 'float' : 'fall';
  return 'idle';
};

export async function loadSprites(base = 'src/assets/sprites/') {
  try {
    const idx = await (await fetch(base + 'index.json', { cache: 'no-store' })).json();
    for (const [name, file] of Object.entries(idx)) {
      if (!file || name.startsWith('_')) continue;
      const cfg = await (await fetch(base + file, { cache: 'no-store' })).json();
      const dir = file.includes('/') ? file.slice(0, file.lastIndexOf('/') + 1) : '';
      const img = new Image();
      img.src = base + dir + cfg.image;
      await img.decode();
      SPRITES[name] = { ...cfg, img };
    }
  } catch (e) { console.warn('sprites: using code-drawn characters', e?.message || e); }
}

// Draws one frame; returns false if the needed animation is missing (caller falls back).
export function drawSpritePenguin(S, ctx, p, hat, scale, fx, drawHat) {
  let a = S.anims[ANIM_FOR(p)] || S.anims.walk || S.anims.idle;
  if (!a) return false;
  const [cw, ch] = S.cell, [ax, ay] = S.anchor;
  const fps = a.fps || 12;
  const f = Math.floor(((p.anim || 0) / 60) * fps) % a.frames;
  const col = (a.col || 0) + f, row = a.row || 0;
  const k = (S.scale || 1) * scale;
  ctx.save();
  ctx.translate(p.x, p.y);
  if (fx.sx) ctx.scale(fx.sx, fx.sy);
  const flip = (S.facing === 'left' ? -1 : 1) * p.dir;
  ctx.scale(k * flip, k);
  if (p.state === 'air' && p.spin && !S.anims.fly) ctx.rotate((p.anim || 0) * 0.25);
  ctx.drawImage(S.img, col * cw, row * ch, cw, ch, -ax, -ay, cw, ch);
  if (hat && hat !== 'none' && S.hat) {
    ctx.translate(S.hat[0] - ax - 2, S.hat[1] - ay + 29.5);
    ctx.scale(1 / (S.scale || 1), 1 / (S.scale || 1));
    drawHat(ctx, hat, p.anim || 0);
  }
  ctx.restore();
  return true;
}
