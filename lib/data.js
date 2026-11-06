import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";

const ser = (d) => (d ? JSON.parse(JSON.stringify(d)) : d);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function getPaths() {
  const db = await getDb();
  const paths = await db.collection("paths").find().sort({ order: 1, title: 1 }).toArray();
  const counts = await db.collection("resources").aggregate([
    { $match: { published: true } },
    { $group: { _id: "$pathId", n: { $sum: 1 } } },
  ]).toArray();
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  return ser(paths).map((p) => ({ ...p, count: map[p._id] || 0 }));
}

export async function getLibraryNavigation() {
  const db = await getDb();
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
}

export async function getPath(slug) {
  const db = await getDb();
  return ser(await db.collection("paths").findOne({ slug }));
}

export async function getPathResources(pathId, { drafts = false } = {}) {
  const db = await getDb();
  const filter = { pathId: String(pathId), ...(drafts ? {} : { published: true }) };
  const list = await db.collection("resources").find(filter, { projection: { content: 0 } }).sort({ order: 1, title: 1 }).toArray();
  return ser(list);
}

export async function getResource(slug) {
  const db = await getDb();
  return ser(await db.collection("resources").findOne({ slug }));
}

export async function getResourceById(id) {
  if (!ObjectId.isValid(id)) return null;
  const db = await getDb();
  return ser(await db.collection("resources").findOne({ _id: new ObjectId(id) }));
}

export async function getAllResources() {
  const db = await getDb();
  return ser(await db.collection("resources").find({}, { projection: { content: 0 } }).sort({ updatedAt: -1 }).toArray());
}

export async function searchResources(q) {
  const term = (q || "").trim();
  if (!term) return [];
  const db = await getDb();
  const rx = new RegExp(esc(term), "i");
  const list = await db.collection("resources")
    .find({ published: true, $or: [{ title: rx }, { summary: rx }, { tags: rx }, { content: rx }] }, { projection: { content: 0 } })
    .limit(40).toArray();
  return ser(list);
}

export async function getPathById(id) {
  if (!id || !ObjectId.isValid(id)) return null;
  const db = await getDb();
  return ser(await db.collection("paths").findOne({ _id: new ObjectId(id) }));
}
