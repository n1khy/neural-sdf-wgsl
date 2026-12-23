# neural-sdf-wgsl

WebGPU/WGSL signed distance field (SDF) raymarching utilities, shader modules, and a CPU reference sphere tracer written in TypeScript.

## Install

```bash
npm install neural-sdf-wgsl
```

Requires Node `>=20` and `@webgpu/types` as a peer dependency when compiling against WebGPU types.

## API

Everything is exported from `neural-sdf-wgsl`:

### Classes

- **`SDFRenderer`** — Compiles the bundled WGSL compute shader (`sdfPrimitivesShader` + `sdfOperatorsShader` + `sdfNormalsShader` + `sdfRaymarchShader`), manages a 64-byte `CameraParams` uniform buffer and `rgba8unorm` storage texture, and dispatches 16×16 workgroups.
  - `init(device: GPUDevice, width?: number, height?: number): Promise<void>`
  - `resize(width: number, height: number): void`
  - `render(uniforms?: Partial<CameraUniforms>): void`
  - `getOutputTexture(): GPUTexture | null`
- **`SDFScene`** — Lightweight scene container storing `SceneNode` entries and computing a conservative bounding sphere.
  - `add(id, primitive, operation?, blendRadius?): this`
  - `getNodes(): readonly SceneNode[]`
  - `clear(): void`
  - `computeBoundingSphere(): BoundingSphere`
  - `intersectsRay(ro, rd, bs): boolean`
- **`CPUReferenceRaymarcher`** — Headless CPU sphere tracer for tests and environments without a GPU.
  - `raymarch(mapFn, ro, rd, config?): RaymarchHit`
  - `calcSoftShadow(mapFn, ro, lightDir, mint?, maxt?, k?): number`
  - `calcAmbientOcclusion(mapFn, point, normal, stepSize?, sampleCount?): number`
- **`SDFMath`** — Static SDF evaluation, polynomial smooth CSG operators, and 4-point tetrahedron normal estimation.
  - `sdSphere`, `sdBox`, `sdTorus`, `sdGyroid`
  - `opSmoothUnion`, `opSmoothIntersection`, `opSmoothSubtraction`
  - `sminWithWeight`, `smaxWithWeight`
  - `calcTetrahedronNormal`
- **`SDFPrimitives`** — Static analytical distance functions.
  - `sdSphere`, `sdBox`, `sdTorus`, `sdCylinder`, `sdCapsule`, `sdPlane`, `sdEllipsoid`
- **`ThreeSDFMaterial`** — Three.js-compatible uniform dictionary builder and 32-byte `Float32Array` uniform packer.
  - `createShaderDefinition(initialParams?)`
  - `packUniformBuffer(params): Float32Array`

### WGSL Shader Strings

- `sdfPrimitivesShader` — `sdSphere`, `sdBox`, `sdRoundBox`, `sdTorus`, `sdCylinder`, `sdCapsule`, `sdGyroid`, `sdMandelbulb`
- `sdfOperatorsShader` — `opUnion`, `opIntersection`, `opSubtraction`, `opSmoothUnion`, `opSmoothIntersection`, `opSmoothSubtraction`, `opTwist`, `opBend`, `opRepetition`, `opElongate`
- `sdfNormalsShader` — `calcNormalTetrahedron`, `calcNormalCentral`
- `sdfRaymarchShader` — `CameraParams` uniform struct (64 bytes), `mapScene`, `calcNormal`, `raymarch`, `calcSoftShadow`, `calcAO`, and `@compute @workgroup_size(16, 16, 1) fn main`

### Types

`CSGOperationType`, `SDFSphere`, `SDFBox`, `SDFTorus`, `SDFGyroid`, `SDFPrimitive`, `RaymarchConfig`, `CameraUniforms`, `RaymarchHit`, `SceneNode`, `BoundingSphere`, `ThreeShaderUniforms`, `SDFMaterialParams`.

## Quick Start

```ts
import { SDFRenderer } from 'neural-sdf-wgsl';

const adapter = await navigator.gpu.requestAdapter();
const device = await adapter!.requestDevice();

const renderer = new SDFRenderer();
await renderer.init(device, 1280, 720);

renderer.render({
  cameraPos: [0.0, 1.2, 3.8],
  lightPos: [3.0, 4.5, 3.5],
  time: performance.now() * 0.001,
  omega: 1.4,
  shadowSoftness: 32.0,
  epsilon: 0.001,
});
```

## Development

```bash
npm run build   # Compile TypeScript to dist/
npm test        # Run Vitest suite (tests/sdf.test.ts, tests/primitives.test.ts)
```

## Layout

```text
src/
  index.ts                      Public exports
  core/
    SDFRenderer.ts              WebGPU compute pipeline manager
    SDFScene.ts                 Scene graph & bounding sphere
    CPUReferenceRaymarcher.ts   Headless CPU sphere tracer
    ThreeSDFMaterial.ts         Three.js uniform helper & packer
  shaders/
    sdfPrimitives.wgsl.ts       WGSL primitive SDFs
    sdfOperators.wgsl.ts        WGSL CSG & deformation ops
    sdfNormals.wgsl.ts          WGSL normal estimators
    sdfRaymarch.wgsl.ts         WGSL compute raymarcher
  types/index.ts                TypeScript interfaces
  utils/
    math.ts                     SDFMath
    sdfPrimitives.ts            SDFPrimitives
tests/
  sdf.test.ts                   Unit tests for math, raymarcher, scene, shaders, material
  primitives.test.ts            Unit tests for SDFPrimitives
examples/
  index.html                    Standalone interactive browser demo
scripts/
  benchmark.ts                  CPU SDF evaluation micro-benchmark
```

## License

Apache License 2.0 © 2026 n1khy. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
