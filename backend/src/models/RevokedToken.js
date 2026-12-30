import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  tokenId: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});
export default mongoose.model('RevokedToken', schema);