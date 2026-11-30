import { cache } from "react";
import { unstable_cache } from "next/cache";
import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";

const ser = (d) => (d ? JSON.parse(JSON.stringify(d)) : d);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function getIndexedDb() {
  const db = await getDb();
  if (!globalThis._libraryIndexesPromise) {
    globalThis._libraryIndexesPromise = Promise.all([
      db.collection("paths").createIndex({ slug: 1 }),
      db.collection("paths").createIndex({ order: 1, title: 1 }),
      db.collection("resources").createIndex({ slug: 1 }),
      db.collection("resources").createIndex({ published: 1, pathId: 1, order: 1, title: 1 }),
      db.collection("resources").createIndex({ updatedAt: -1 }),
    ]).catch((err) => {
      globalThis._libraryIndexesPromise = null;
      throw err;
    });
  }
  await globalThis._libraryIndexesPromise;
  return db;
}

const fetchPathsCached = unstable_cache(
  async () => {
    const db = await getIndexedDb();
    const [paths, counts] = await Promise.all([
      db.collection("paths").find().sort({ order: 1, title: 1 }).toArray(),
      db.collection("resources").aggregate([
        { $match: { published: true } },
        { $group: { _id: "$pathId", n: { $sum: 1 } } },
      ]).toArray(),
    ]);
    const map = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
    return ser(paths).map((p) => ({ ...p, count: map[p._id] || 0 }));
  },
  ["library-paths"],
  { tags: ["library"], revalidate: 300 },
);

const fetchLibraryNavigationCached = unstable_cache(
  async () => {
    const db = await getIndexedDb();
    const [paths, resources] = await Promise.all([
      db.collection("paths").find().sort({ order: 1, title: 1 }).toArray(),
      db.collection("resources")
        .find({ published: true }, { projection: { content: 0 } })
        .sort({ order: 1, title: 1 })
        .toArray(),
    ]);
    const byPath = new Map(paths.map((path) => [String(path._id), { ...path, resources: [] }]));
    for (const resource of resources) byPath.get(String(resource.pathId))?.resources.push(resource);
    return ser([...byPath.values()]);
  },
  ["library-navigation"],
  { tags: ["library"], revalidate: 300 },
);

const fetchPathCached = unstable_cache(
  async (slug) => {
    const db = await getIndexedDb();
    return ser(await db.collection("paths").findOne({ slug }));
  },
  ["library-path-by-slug"],
  { tags: ["library"], revalidate: 300 },
);

const fetchPathResourcesCached = unstable_cache(
  async (pathId, drafts = false) => {
    const db = await getIndexedDb();
    const filter = { pathId: String(pathId), ...(drafts ? {} : { published: true }) };
    const list = await db
      .collection("resources")
      .find(filter, { projection: { content: 0 } })
      .sort({ order: 1, title: 1 })
      .toArray();
    return ser(list);
  },
  ["library-path-resources"],
  { tags: ["library"], revalidate: 300 },
);

async function hydrateReadmeContent(resource) {
  if (!resource) return resource;
  if ((!resource.content || !resource.content.trim()) && resource.readmeUrl) {
    try {
      const res = await fetch(resource.readmeUrl, { next: { revalidate: 300, tags: ["library"] } });
      if (res.ok) {
        return { ...resource, content: await res.text() };
      }
    } catch {
      // Fallback to whatever content is already in MongoDB
    }
  }
  return resource;
}

const fetchResourceCached = unstable_cache(
  async (slug) => {
    const db = await getIndexedDb();
    const resource = ser(await db.collection("resources").findOne({ slug }));
    return hydrateReadmeContent(resource);
  },
  ["library-resource-by-slug"],
  { tags: ["library"], revalidate: 300 },
);

const fetchAllResourcesCached = unstable_cache(
  async () => {
    const db = await getIndexedDb();
    return ser(
      await db
        .collection("resources")
        .find({}, { projection: { content: 0 } })
        .sort({ updatedAt: -1 })
        .toArray(),
    );
  },
  ["library-all-resources"],
  { tags: ["library"], revalidate: 300 },
);

export const getPaths = cache(() => fetchPathsCached());
export const getLibraryNavigation = cache(() => fetchLibraryNavigationCached());
export const getPath = cache((slug) => fetchPathCached(slug));
export const getPathResources = cache((pathId, { drafts = false } = {}) =>
  fetchPathResourcesCached(String(pathId), Boolean(drafts)),
);
export const getResource = cache((slug) => fetchResourceCached(slug));
export const getAllResources = cache(() => fetchAllResourcesCached());

export const getResourceById = cache(async (id) => {
  if (!ObjectId.isValid(id)) return null;
  const db = await getIndexedDb();
  const resource = ser(await db.collection("resources").findOne({ _id: new ObjectId(id) }));
  return hydrateReadmeContent(resource);
});

export async function searchResources(q) {
  const term = (q || "").trim();
  if (!term) return [];
  const db = await getIndexedDb();
  const rx = new RegExp(esc(term), "i");
  const list = await db
    .collection("resources")
    .find(
      { published: true, $or: [{ title: rx }, { summary: rx }, { tags: rx }, { content: rx }] },
      { projection: { content: 0 } },
    )
    .limit(40)
    .toArray();
  return ser(list);
}

export async function getPathById(id) {
  if (!id || !ObjectId.isValid(id)) return null;
  const db = await getIndexedDb();
  return ser(await db.collection("paths").findOne({ _id: new ObjectId(id) }));
}
