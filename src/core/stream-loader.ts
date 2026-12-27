import { SpeckleLoader, LoaderEvent, type IViewer } from "@speckle/viewer";
import { SPECKLE_SERVER } from "./viewer-setup";
import { resolveModels, type StreamParams } from "./speckle-project";

export { parseStreamParams, type StreamParams } from "./speckle-project";

export interface LoadedModel {
  name: string;
  objectId: string;
  url: string;
}

/**
 * Load a single object into the viewer.
 */
async function loadObject(
  viewer: IViewer,
  projectId: string,
  objectId: string,
  onProgress?: (progress: number) => void
): Promise<void> {
  const url = `${SPECKLE_SERVER}/streams/${projectId}/objects/${objectId}`;
  console.log("Loading:", url);

  const loader = new SpeckleLoader(viewer.getWorldTree(), url, "");

  if (onProgress) {
    loader.on(LoaderEvent.LoadProgress, (args: { progress: number }) => {
      onProgress(args.progress);
    });
  }

  await viewer.loadObject(loader, true);
}

/** Load all resolved models, keeping progress proportional across the project. */
export async function loadStream(
  viewer: IViewer,
  params: StreamParams,
  onProgress?: (progress: number) => void
): Promise<LoadedModel[]> {
  const resolved = await resolveModels(SPECKLE_SERVER, params);
  const models: LoadedModel[] = [];
  for (const model of resolved) {
    await loadObject(viewer, params.projectId, model.objectId, (progress) => {
      onProgress?.((models.length + progress) / resolved.length);
    });
    models.push({
      ...model,
      url: `${SPECKLE_SERVER}/streams/${params.projectId}/objects/${model.objectId}`,
    });
    onProgress?.(models.length / resolved.length);
  }
  return models;
}
