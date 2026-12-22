import mongoose from 'mongoose';

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    content: { type: String, required: true, trim: true },
    authorId: { type: String, required: true, trim: true },
  },
  { timestamps: true },
);

export default mongoose.model('Post', postSchema);
