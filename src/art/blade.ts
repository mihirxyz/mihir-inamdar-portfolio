import { InstancedBufferGeometry, Float32BufferAttribute } from 'three'

// Sweep a bevel around each rounded rectangular leaf. Position.xy is a
// stretchable pattern in the y-z plane, the third component is thickness.
export function blade(count: number) {
  const geometry = new InstancedBufferGeometry()
  const pattern: number[] = [],
    normals: number[] = [],
    faces: number[] = [],
    curve: number[] = []
  const rim: Array<[number, number, number, number]> = []
  for (let c = 0; c < 4; c++) {
    const signY = c === 0 || c === 3 ? 1 : -1,
      signZ = c < 2 ? 1 : -1
    for (let j = 0; j <= 8; j++) {
      const a = (c + j / 8) * Math.PI * 0.5
      rim.push([signY, signZ, Math.cos(a), Math.sin(a)])
    }
    const n = c % 2 ? 4 : 18
    for (let j = 1; j < n; j++) {
      const t = 1 - (2 * j) / n
      rim.push([signY * (c % 2 ? 1 : t), signZ * (c % 2 ? t : 1), c % 2 ? signY : 0, c % 2 ? 0 : signZ])
    }
  }
  const len = rim.length
  for (let j = 0; j <= 9; j++) {
    const a = (Math.PI / 2) * (j < 5 ? j / 4 - 1 : (j - 5) / 4)
    rim.forEach(([y, z, ny, nz], i) => {
      curve.push(ny, nz)
      pattern.push(y, z, j < 5 ? -1 : 1)
      normals.push(Math.sin(a), Math.cos(a) * ny, Math.cos(a) * nz)
      if (!j) return
      const u = j * len + i,
        v = j * len + ((i + 1) % len)
      faces.push(u - len, v - len, u, u, v - len, v)
    })
  }
  // Triangulate across the leaf, so each row can deform independently
  // when the rigid sides turn into a flowing strip.
  const reverse = (i: number) => (len - 4 - i + len) % len
  for (let i = -2; i < 36; i++) {
    const a = (i + len) % len,
      b = (a + 1) % len,
      c = reverse(a),
      d = reverse(b)
    for (const [v, w, z] of [
      [a, b, c],
      [b, d, c],
    ]) {
      if (v !== w && v !== z && w !== z) faces.push(z, w, v, 9 * len + v, 9 * len + w, 9 * len + z)
    }
  }
  geometry.setAttribute('position', new Float32BufferAttribute(pattern, 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3))
  geometry.setAttribute('curve', new Float32BufferAttribute(curve, 2))
  geometry.setIndex(faces)
  geometry.instanceCount = count
  return geometry
}
