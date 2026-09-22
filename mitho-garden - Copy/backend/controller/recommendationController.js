import RecommendationModel from '../models/RecommendationModel.js';
import MenuItem from '../models/MenuItem.js';
import Order from '../models/Order.js';
import { Recommender } from '../ai/recommender.js';

// Small in-process cache so we don't hit MongoDB + rehydrate the model on
// every single request. Cleared automatically after a few minutes so a
// fresh "npm run train:recommender" is picked up without restarting the API.
let cached = null;
let cachedAt = 0;
const CACHE_MS = 5 * 60 * 1000;

const getRecommender = async () => {
  if (cached && Date.now() - cachedAt < CACHE_MS) return cached;

  const doc = await RecommendationModel.findOne({ key: 'default' }).lean();
  if (!doc) return null;

  cached = Recommender.fromJSON(doc);
  cachedAt = Date.now();
  return cached;
};

const hydrateItems = async (recs) => {
  const ids = recs.map((r) => r.itemId);
  const items = await MenuItem.find({ _id: { $in: ids }, isAvailable: true }).lean();
  const byId = new Map(items.map((i) => [String(i._id), i]));

  return recs
    .filter((r) => byId.has(r.itemId))
    .map((r) => ({ ...byId.get(r.itemId), recommendationScore: r.score, recommendationMethod: r.method }));
};

// GET /api/recommendations/for-you  (works for logged-in users; falls back
// to popularity for guests, so it's safe to call from a public page too)
export const getForYou = async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 6, 12);
    const recommender = await getRecommender();

    if (!recommender) {
      return res.status(200).json({ success: true, items: [], message: 'Model not trained yet' });
    }

    let recs;
    if (req.userId) {
      const orders = await Order.find({ user: req.userId, status: { $ne: 'cancelled' } })
        .select('items.menuItem items.quantity')
        .lean();

      const historyCounts = {};
      for (const order of orders) {
        for (const line of order.items) {
          const id = String(line.menuItem);
          historyCounts[id] = (historyCounts[id] || 0) + line.quantity;
        }
      }
      recs = recommender.recommendForUser(historyCounts, limit);
    } else {
      recs = recommender.popular(limit);
    }

    const items = await hydrateItems(recs);
    res.status(200).json({ success: true, count: items.length, items });
  } catch (error) {
    console.error('getForYou error:', error);
    res.status(500).json({ success: false, message: 'Error generating recommendations', error: error.message });
  }
};

// GET /api/recommendations/similar/:itemId  ("Customers who ordered this also ordered")
export const getSimilarItems = async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 4, 10);
    const recommender = await getRecommender();

    if (!recommender) {
      return res.status(200).json({ success: true, items: [], message: 'Model not trained yet' });
    }

    const recs = recommender.similarTo(req.params.itemId, limit);
    const items = await hydrateItems(recs);
    res.status(200).json({ success: true, count: items.length, items });
  } catch (error) {
    console.error('getSimilarItems error:', error);
    res.status(500).json({ success: false, message: 'Error finding similar items', error: error.message });
  }
};

// GET /api/recommendations/popular
export const getPopular = async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 6, 12);
    const recommender = await getRecommender();

    if (!recommender) {
      return res.status(200).json({ success: true, items: [], message: 'Model not trained yet' });
    }

    const recs = recommender.popular(limit);
    const items = await hydrateItems(recs);
    res.status(200).json({ success: true, count: items.length, items });
  } catch (error) {
    console.error('getPopular error:', error);
    res.status(500).json({ success: false, message: 'Error fetching popular items', error: error.message });
  }
};

// GET /api/recommendations/meta — model training/evaluation info, useful
// for an admin "AI model status" panel and handy to screenshot for the report.
export const getModelMeta = async (req, res) => {
  try {
    const doc = await RecommendationModel.findOne({ key: 'default' })
      .select('stats evaluation trainedAt')
      .lean();
    if (!doc) {
      return res.status(200).json({ success: true, trained: false });
    }
    res.status(200).json({ success: true, trained: true, ...doc });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching model metadata', error: error.message });
  }
};
