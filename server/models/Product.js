import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    stock: { type: Number, required: true, default: 0 },
    reorderPoint: { type: Number, default: 5 },
    image: { type: String, default: 'https://placehold.co/400x300?text=ShopEZ+Product' },
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);