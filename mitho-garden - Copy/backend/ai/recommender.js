/**
 * Mitho Garden — Dish Recommendation Engine
 * -------------------------------------------------------------
 * Technique: Item-Based Collaborative Filtering (cosine similarity
 * over a user–item co-occurrence matrix built from real order
 * history), blended with a Content-Based fallback (category /
 * vegetarian / spice / price-bucket similarity) for cold-start
 * items and a Popularity fallback for cold-start (new/guest) users.
 *
 * This is the same nearest-neighbour idea behind KNN-style
 * recommenders: items are represented as vectors of "how often
 * each customer ordered them", and similarity between two items
 * is the cosine of the angle between their vectors. Two dishes
 * that tend to be ordered by the same customers end up with a
 * high similarity score.
 *
 * The model is intentionally dependency-free (no external ML
 * library) so it is easy to explain, defend, and unit test.
 * -------------------------------------------------------------
 */

/** Cosine similarity between two sparse vectors represented as Maps<key, number>. */
function cosineSimilarity(vecA, vecB) {
  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (const value of vecA.values()) normA += value * value;
  for (const value of vecB.values()) normB += value * value;

  const [smaller, larger] = vecA.size <= vecB.size ? [vecA, vecB] : [vecB, vecA];
  for (const [key, value] of smaller) {
    const otherValue = larger.get(key);
    if (otherValue) dot += value * otherValue;
  }

  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

/** Turns a numeric price into a coarse bucket so items of similar cost are "close". */
function priceBucket(price) {
  if (price < 150) return 0;
  if (price < 250) return 1;
  if (price < 350) return 2;
  return 3;
}

/** Builds a simple attribute vector for content-based similarity between menu items. */
function contentVector(item) {
  const vec = new Map();
  vec.set(`cat:${item.category}`, 1);
  vec.set('veg', item.isVegetarian ? 1 : 0);
  vec.set('spicy', item.isSpicy ? 1 : 0);
  vec.set(`price:${priceBucket(item.price)}`, 1);
  return vec;
}

class Recommender {
  constructor() {
    /** @type {Map<string, Map<string, number>>} itemId -> (itemId -> similarity) */
    this.itemSimilarity = new Map();
    /** @type {Map<string, Map<string, number>>} content-based fallback similarity */
    this.contentSimilarity = new Map();
    /** @type {Map<string, number>} itemId -> total quantity ordered (popularity) */
    this.popularity = new Map();
    /** @type {Set<string>} items with enough co-order signal to trust collaborative scores */
    this.itemsWithSignal = new Set();
    this.trainedAt = null;
    this.stats = { orders: 0, users: 0, items: 0 };
  }

  /**
   * Train the collaborative part of the model from raw order documents.
   * @param {Array<{user: string, items: Array<{menuItem: string, quantity: number}>}>} orders
   * @param {Array<{_id: string, category: string, isVegetarian: boolean, isSpicy: boolean, price: number}>} menuItems
   */
  train(orders, menuItems) {
    // 1. Build user -> item quantity vectors (the "interaction matrix").
    const userVectors = new Map(); // userId -> Map(itemId -> qty)
    for (const order of orders) {
      const userId = String(order.user);
      if (!userVectors.has(userId)) userVectors.set(userId, new Map());
      const uVec = userVectors.get(userId);
      for (const line of order.items) {
        const itemId = String(line.menuItem);
        uVec.set(itemId, (uVec.get(itemId) || 0) + line.quantity);
        this.popularity.set(itemId, (this.popularity.get(itemId) || 0) + line.quantity);
      }
    }

    // 2. Transpose to item -> user quantity vectors.
    const itemVectors = new Map(); // itemId -> Map(userId -> qty)
    for (const [userId, uVec] of userVectors) {
      for (const [itemId, qty] of uVec) {
        if (!itemVectors.has(itemId)) itemVectors.set(itemId, new Map());
        itemVectors.get(itemId).set(userId, qty);
      }
    }

    // An item only gets a trustworthy collaborative score once >=2 distinct
    // customers have ordered it — otherwise we lean on the content fallback.
    for (const [itemId, uVec] of itemVectors) {
      if (uVec.size >= 2) this.itemsWithSignal.add(itemId);
    }

    // 3. Pairwise cosine similarity between items (only for items that co-occur
    //    in at least one basket, to keep this cheap for a small restaurant menu).
    const itemIds = [...itemVectors.keys()];
    for (let i = 0; i < itemIds.length; i++) {
      const a = itemIds[i];
      const simRow = this.itemSimilarity.get(a) || new Map();
      for (let j = 0; j < itemIds.length; j++) {
        if (i === j) continue;
        const b = itemIds[j];
        const score = cosineSimilarity(itemVectors.get(a), itemVectors.get(b));
        if (score > 0) simRow.set(b, score);
      }
      if (simRow.size) this.itemSimilarity.set(a, simRow);
    }

    // 4. Content-based similarity (works even for items nobody has ordered yet).
    const vectors = menuItems.map((m) => [String(m._id), contentVector(m)]);
    for (let i = 0; i < vectors.length; i++) {
      const [a, vecA] = vectors[i];
      const row = this.contentSimilarity.get(a) || new Map();
      for (let j = 0; j < vectors.length; j++) {
        if (i === j) continue;
        const [b, vecB] = vectors[j];
        const score = cosineSimilarity(vecA, vecB);
        if (score > 0) row.set(b, score);
      }
      this.contentSimilarity.set(a, row);
    }

    this.trainedAt = new Date();
    this.stats = { orders: orders.length, users: userVectors.size, items: menuItems.length };
    return this.stats;
  }

  /** Top-K items similar to a given item ("Customers who ordered this also ordered"). */
  similarTo(itemId, k = 4, excludeIds = []) {
    const exclude = new Set([String(itemId), ...excludeIds.map(String)]);
    const id = String(itemId);

    const collab = this.itemSimilarity.get(id);
    const useCollab = this.itemsWithSignal.has(id) && collab && collab.size > 0;
    const source = useCollab ? collab : this.contentSimilarity.get(id);

    if (!source) return [];

    return [...source.entries()]
      .filter(([otherId]) => !exclude.has(otherId))
      .sort((a, b) => b[1] - a[1])
      .slice(0, k)
      .map(([otherId, score]) => ({
        itemId: otherId,
        score: Number(score.toFixed(4)),
        method: useCollab ? 'collaborative' : 'content'
      }));
  }

  /**
   * Personalized top-K recommendations for a user, given the item IDs (with
   * quantities) from their past orders. Aggregates similarity scores from
   * every item they've ordered, weighted by how often they ordered it.
   */
  recommendForUser(historyCounts, k = 6) {
    const historyIds = new Set(Object.keys(historyCounts).map(String));
    const scores = new Map(); // candidateId -> aggregated score

    for (const [itemId, qty] of Object.entries(historyCounts)) {
      const neighbours = this.similarTo(itemId, 10, [...historyIds]);
      for (const { itemId: candidate, score } of neighbours) {
        scores.set(candidate, (scores.get(candidate) || 0) + score * Math.log2(1 + qty));
      }
    }

    if (scores.size === 0) {
      // Cold-start user (no history, or nothing matched): fall back to popularity.
      return this.popular(k, [...historyIds]);
    }

    return [...scores.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, k)
      .map(([itemId, score]) => ({ itemId, score: Number(score.toFixed(4)), method: 'collaborative' }));
  }

  /** Popularity fallback for guests / brand-new customers (cold start). */
  popular(k = 6, excludeIds = []) {
    const exclude = new Set(excludeIds.map(String));
    return [...this.popularity.entries()]
      .filter(([itemId]) => !exclude.has(itemId))
      .sort((a, b) => b[1] - a[1])
      .slice(0, k)
      .map(([itemId, count]) => ({ itemId, score: count, method: 'popularity' }));
  }

  /** Serialize the trained model so it can be persisted (e.g. to MongoDB). */
  toJSON() {
    const mapToObj = (map) => Object.fromEntries([...map.entries()].map(([k, v]) => [k, Object.fromEntries(v)]));
    return {
      itemSimilarity: mapToObj(this.itemSimilarity),
      contentSimilarity: mapToObj(this.contentSimilarity),
      popularity: Object.fromEntries(this.popularity),
      itemsWithSignal: [...this.itemsWithSignal],
      trainedAt: this.trainedAt,
      stats: this.stats
    };
  }

  /** Rehydrate a model previously produced by toJSON(). */
  static fromJSON(data) {
    const r = new Recommender();
    const objToMap = (obj) => new Map(Object.entries(obj || {}).map(([k, v]) => [k, new Map(Object.entries(v))]));
    r.itemSimilarity = objToMap(data.itemSimilarity);
    r.contentSimilarity = objToMap(data.contentSimilarity);
    r.popularity = new Map(Object.entries(data.popularity || {}));
    r.itemsWithSignal = new Set(data.itemsWithSignal || []);
    r.trainedAt = data.trainedAt ? new Date(data.trainedAt) : null;
    r.stats = data.stats || { orders: 0, users: 0, items: 0 };
    return r;
  }
}

export { Recommender, cosineSimilarity, contentVector };
