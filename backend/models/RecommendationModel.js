import mongoose from 'mongoose';

// We persist the trained recommender as a single document (small restaurant
// menu => the whole similarity matrix is tiny) so the API can serve
// recommendations instantly without recomputing on every request.
const recommendationModelSchema = new mongoose.Schema({
  key: { type: String, default: 'default', unique: true },
  itemSimilarity: { type: mongoose.Schema.Types.Mixed, default: {} },
  contentSimilarity: { type: mongoose.Schema.Types.Mixed, default: {} },
  popularity: { type: mongoose.Schema.Types.Mixed, default: {} },
  itemsWithSignal: { type: [String], default: [] },
  stats: {
    orders: { type: Number, default: 0 },
    users: { type: Number, default: 0 },
    items: { type: Number, default: 0 }
  },
  evaluation: {
    precisionAtK: Number,
    recallAtK: Number,
    hitRateAtK: Number,
    k: Number,
    testUsers: Number
  },
  trainedAt: { type: Date, default: Date.now }
});

const RecommendationModel = mongoose.model('RecommendationModel', recommendationModelSchema);

export default RecommendationModel;
