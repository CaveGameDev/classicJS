class Entity {
  constructor(level) {
    this.level = level;
    this.xo = 0; this.yo = 0; this.zo = 0;
    this.x = 0; this.y = 0; this.z = 0;
    this.xd = 0; this.yd = 0; this.zd = 0;
    this.yRot = 0; this.xRot = 0;
    this.bb = null;
    this.onGround = false;
    this.removed = false;
    this.heightOffset = 0.0;
    this.bbWidth = 0.6;
    this.bbHeight = 1.8;
    this.resetPos();
  }

  resetPos() {
    const x = Math.random() * this.level.width;
    const y = this.level.depth + 10;
    const z = Math.random() * this.level.height;
    this.setPos(x, y, z);
  }

  remove() {
    this.removed = true;
  }

  setSize(w, h) {
    this.bbWidth = w;
    this.bbHeight = h;
  }

  setPos(x, y, z) {
    this.x = x; this.y = y; this.z = z;
    const halfW = this.bbWidth / 2.0;
    const halfH = this.bbHeight / 2.0;
    this.bb = new AABB(x - halfW, y - halfH, z - halfW, x + halfW, y + halfH, z + halfW);
  }

  turn(xo, yo) {
    this.yRot = this.yRot + xo * 0.15;
    this.xRot = this.xRot - yo * 0.15;
    if (this.xRot < -90.0) this.xRot = -90.0;
    if (this.xRot > 90.0) this.xRot = 90.0;
  }

  tick() {
    this.xo = this.x; this.yo = this.y; this.zo = this.z;
  }

  move(xa, ya, za) {
    const xaOrg = xa, yaOrg = ya, zaOrg = za;
    const aabbs = this.level.getCubes(this.bb.expand(xa, ya, za));
    for (let i = 0; i < aabbs.length; i++) ya = aabbs[i].clipYCollide(this.bb, ya);
    this.bb.move(0.0, ya, 0.0);
    for (let i = 0; i < aabbs.length; i++) xa = aabbs[i].clipXCollide(this.bb, xa);
    this.bb.move(xa, 0.0, 0.0);
    for (let i = 0; i < aabbs.length; i++) za = aabbs[i].clipZCollide(this.bb, za);
    this.bb.move(0.0, 0.0, za);
    this.onGround = yaOrg !== ya && yaOrg < 0.0;
    if (xaOrg !== xa) this.xd = 0.0;
    if (yaOrg !== ya) this.yd = 0.0;
    if (zaOrg !== za) this.zd = 0.0;
    this.x = (this.bb.minX + this.bb.maxX) / 2.0;
    this.y = this.bb.minY + this.heightOffset;
    this.z = (this.bb.minZ + this.bb.maxZ) / 2.0;
  }

  moveRelative(xa, za, speed) {
    let dist = xa * xa + za * za;
    if (dist >= 0.01) {
      dist = speed / Math.sqrt(dist);
      xa *= dist; za *= dist;
      const sin = Math.sin(this.yRot * Math.PI / 180.0);
      const cos = Math.cos(this.yRot * Math.PI / 180.0);
      this.xd += xa * cos - za * sin;
      this.zd += za * cos + xa * sin;
    }
  }

  isLit() {
    const xTile = Math.floor(this.x), yTile = Math.floor(this.y), zTile = Math.floor(this.z);
    return (typeof this.level.isLit === "function") ? this.level.isLit(xTile, yTile, zTile) : true;
  }

  render(a) {
    // no-op by default
  }
}