import type { SpeckleObject } from "./host";
import type { ViewerInstance } from "./viewer-setup";

// The Vertex export uses fixed ARGB swatches for the framing, boards and slab.
// Keep custom colors, transparent surfaces and unrelated Speckle projects intact.
const palette = new Map([
  [0xfff6b580, 0xff9f7158],
  [0xffeaaf80, 0xff966950],
  [0xfff7f293, 0xffad8062],
  [0xff4d4d51, 0xffa49e96],
]);

export function archiveObjects(root: SpeckleObject, objects: SpeckleObject[]): SpeckleObject[] | undefined {
  const project = root.project as { nummer?: string } | undefined;
  if (!/^VO[FR]\d+$/.test(project?.nummer ?? "") || !root.bouwvolgorde) return;

  // A DataChunk can also hold coordinates or indices. Only follow mesh color references.
  const chunks = new Set<string>();
  const roofing = new Set<string>();
  const roofColors = new Set<string>();
  const otherColors = new Set<string>();
  for (const object of objects) {
    const props = object.properties as { Montage?: { Materiaal?: string } } | undefined;
    if (/^EPDM/i.test(props?.Montage?.Materiaal ?? "") && Array.isArray(object.displayValue)) {
      for (const ref of object.displayValue) if (ref?.referencedId) roofing.add(ref.referencedId);
    }
  }
  for (const mesh of objects) {
    if (mesh.speckle_type !== "Objects.Geometry.Mesh" || !Array.isArray(mesh.colors)) continue;
    for (const ref of mesh.colors) {
      if (!ref?.referencedId) continue;
      chunks.add(ref.referencedId);
      (roofing.has(mesh.id) ? roofColors : otherColors).add(ref.referencedId);
    }
  }
  return objects.map(object => {
    if (!chunks.has(object.id) || !Array.isArray(object.data)) return object;
    // Speckle deduplicates equal chunks. Never darken a shared non-roof surface.
    const roof = roofColors.has(object.id) && !otherColors.has(object.id);
    const data = object.data.map(color =>
      roof && color === 0xffe5ebec ? 0xff383637 : palette.get(color) ?? color
    );
    return { ...object, data };
  });
}

// Z-up. Project all eight corners onto the camera axes to fit a wide or tall
// building without putting its near edge behind the timeline or side controls.
export function archiveOffset(x: number, y: number, z: number, fov: number, aspect: number) {
  if (![x,y,z,fov,aspect].every(Number.isFinite) || Math.max(x,y,z) <= 0 || aspect <= 0 || fov <= 0) return;
  const [a,b] = x >= y ? [0.52,-1] : [1,0.52];
  const c = 0.24;
  const h = Math.hypot(a,b), d = Math.hypot(h,c);
  const slope = Math.tan(fov * Math.PI / 360);
  let distance = 0;
  for (const i of [-x/2,x/2]) for (const j of [-y/2,y/2]) for (const k of [-z/2,z/2]) {
    const horizontal = (a*i + b*j)/h;
    const depth = (horizontal*h + c*k)/d;
    const width = Math.abs(b*i - a*j)/h;
    const height = Math.abs(h*k - c*horizontal)/d;
    distance = Math.max(distance, depth + Math.max(width/(0.79*aspect),height/0.60)/slope);
  }
  return [a,b,c].map(value => value * distance/d) as [number,number,number];
}

export function setupArchiveView(instance: ViewerInstance, container: HTMLElement) {
  const renderer = instance.viewer.getRenderer();
  container.classList.add("archive-view");
  renderer.setSunLightConfiguration({
    enabled: true, castShadow: true, shadowcatcher: true,
    color: 0xfff3e5, intensity: 3.15, indirectLightIntensity: 1.48,
    azimuth: -0.56, elevation: 2.26,
  });

  instance.resetArchiveView = (transition) => {
    const camera = instance.camera.renderingCamera;
    const size = renderer.sceneBox.getSize(renderer.sceneCenter.clone());
    const offset = "fov" in camera && archiveOffset(size.x, size.y, size.z, camera.fov, camera.aspect);
    if (!offset) return instance.camera.setCameraView([], transition);
    // Aim a little below center to keep the near edge above the timeline.
    const target = renderer.sceneCenter.clone();
    target.z -= Math.max(size.z, size.length() * 0.1) * 0.08;
    const position = target.clone().set(...offset).add(target);
    // Speckle 2.25 ignores an inline view when only the eye moved (orbit).
    // In that case first recenter on the bounds, then restore our framing.
    if (instance.camera.getTarget().distanceTo(target) < 1e-7) {
      instance.camera.setCameraView([], false);
    }
    instance.camera.setCameraView({ position, target }, transition);
  };
}
