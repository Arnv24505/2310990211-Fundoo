import mongoose, { Schema, Document } from 'mongoose';

const labelSchema = new mongoose.Schema(
  {
    name:{
      type: String,
      required: true,
      trim: true
    },

    userId:{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required:true,
    },
  },
  {
    timestamps: true,
  }
)

const Label = mongoose.models.Label || mongoose.model("Label", labelSchema);

export default Label