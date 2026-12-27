export interface StreamParams {
  projectId: string;
  /** A Speckle model ID or a legacy branch name. */
  modelId?: string;
  objectId?: string;
}

export interface ResolvedModel {
  name: string;
  objectId: string;
}

export function parseStreamParams(search = window.location.search): StreamParams | null {
  const params = new URLSearchParams(search);
  const projectId = params.get("project");
  if (projectId) {
    return {
      projectId,
      modelId: params.get("model") || undefined,
      objectId: params.get("object") || undefined,
    };
  }

  const fullUrl = params.get("url");
  if (!fullUrl) return null;
  try {
    const url = new URL(fullUrl);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    const match = url.pathname.match(/^\/projects\/([a-f0-9]+)(?:\/models\/([a-f0-9]+(?:@[a-f0-9]+)?))?\/?$/i);
    return match ? { projectId: match[1], modelId: match[2] } : null;
  } catch {
    return null;
  }
}

async function graphql<T>(server: string, query: string, variables: Record<string, unknown>): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${server}/graphql`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    throw new Error("De Speckle-server is niet bereikbaar of reageert te traag. Probeer het opnieuw.");
  }
  if (!response.ok) {
    throw new Error(`De Speckle-server geeft een fout (HTTP ${response.status}). Controleer of het project openbaar toegankelijk is.`);
  }
  const result = await response.json();
  if (result.errors?.length) {
    throw new Error(`Speckle: ${result.errors.map((error: { message: string }) => error.message).join("; ")}`);
  }
  if (!result.data) throw new Error("De Speckle-server heeft geen projectgegevens teruggegeven.");
  return result.data;
}

type Commit = { referencedObject: string };
type Branch = { name: string; commits: { items: Commit[] } };
type BranchPage = { cursor: string | null; items: Branch[] };

/** Resolve model IDs with the model API; retain branch-name links for existing clients. */
export async function resolveModels(server: string, params: StreamParams): Promise<ResolvedModel[]> {
  if (params.objectId) return [{ name: "Object", objectId: params.objectId }];

  if (params.modelId) {
    const id = params.modelId.match(/^([a-f0-9]{10})(?:@([a-f0-9]{10}))?$/i);
    if (id) {
      const data = await graphql<{ project: { model: {
        name: string; versions?: { items: Commit[] }; version?: Commit | null;
      } | null } | null }>(server, id[2]
        ? `query($projectId: String!, $modelId: String!, $versionId: String!) {
            project(id: $projectId) { model(id: $modelId) { name version(id: $versionId) { referencedObject } } }
          }`
        : `query($projectId: String!, $modelId: String!) {
            project(id: $projectId) { model(id: $modelId) { name versions(limit: 1) { items { referencedObject } } } }
          }`, { projectId: params.projectId, modelId: id[1], ...(id[2] ? { versionId: id[2] } : {}) });
      const model = data.project?.model;
      const objectId = id[2] ? model?.version?.referencedObject : model?.versions?.items[0]?.referencedObject;
      if (!objectId) throw new Error("Dit model of deze versie is niet gevonden of bevat nog geen objecten. Controleer of het project openbaar toegankelijk is.");
      return [{ name: model!.name, objectId }];
    }

    const data = await graphql<{ stream: { branch: Branch | null } | null }>(server, `
      query($projectId: String!, $branchName: String!) {
        stream(id: $projectId) { branch(name: $branchName) { name commits(limit: 1) { items { referencedObject } } } }
      }`, { projectId: params.projectId, branchName: params.modelId });
    const objectId = data.stream?.branch?.commits.items[0]?.referencedObject;
    if (!objectId) throw new Error(`Geen modelversie gevonden voor "${params.modelId}". Controleer de modelnaam en de toegang tot het project.`);
    return [{ name: data.stream!.branch!.name, objectId }];
  }

  const models: ResolvedModel[] = [];
  let cursor: string | null = null;
  do {
    const data: { stream: { branches: BranchPage } | null } = await graphql(server, `
      query($projectId: String!, $cursor: String) {
        stream(id: $projectId) { branches(limit: 100, cursor: $cursor) {
          cursor items { name commits(limit: 1) { items { referencedObject } } }
        } }
      }`, { projectId: params.projectId, cursor });
    if (!data.stream) throw new Error("Project niet gevonden. Controleer de projectlink en of het project openbaar toegankelijk is.");
    const page = data.stream.branches;
    for (const branch of page.items) {
      const objectId = branch.commits.items[0]?.referencedObject;
      if (objectId) models.push({ name: branch.name, objectId });
    }
    if (page.items.length < 100 || !page.cursor) break;
    if (page.cursor === cursor) throw new Error("De Speckle-server geeft dezelfde pagina terug. Probeer het opnieuw.");
    cursor = page.cursor;
  } while (true);

  if (models.length === 0) throw new Error("Geen modellen met een gepubliceerde versie gevonden in dit project.");
  return models;
}
