/**
 * Neural SDF WGSL
 * Real-Time Neural Signed Distance Field (SDF) Raymarcher & Dynamic CSG Boolean Engine in WebGPU / WGSL
 * @packageDocumentation
 */

export * from './types/index.js';
export * from './utils/math.js';
export * from './core/SDFScene.js';
export * from './core/SDFRenderer.js';
export * from './core/CPUReferenceRaymarcher.js';
export * from './core/ThreeSDFMaterial.js';
export * from './utils/sdfPrimitives.js';

export { sdfPrimitivesShader } from './shaders/sdfPrimitives.wgsl.js';
export { sdfOperatorsShader } from './shaders/sdfOperators.wgsl.js';
export { sdfNormalsShader } from './shaders/sdfNormals.wgsl.js';
export { sdfRaymarchShader } from './shaders/sdfRaymarch.wgsl.js';
