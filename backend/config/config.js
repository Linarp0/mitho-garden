import dotenv from 'dotenv';
dotenv.config();

const config = {
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/mitho_garden_db',
  jwtSecret: process.env.JWT_SECRET || 'mitho_garden_secret_key_change_me',
  jwtExpire: process.env.JWT_EXPIRE || '7d',
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  restaurantName: 'Mitho Garden'
};

export default config;
