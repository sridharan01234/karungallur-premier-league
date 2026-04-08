import mongoose, { Document, Model, Schema } from "mongoose";

export interface IArea {
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAreaDocument extends IArea, Document {}

const AreaSchema = new Schema<IAreaDocument>(
  {
    name: { type: String, required: true, unique: true, trim: true },
  },
  { timestamps: true },
);

const Area: Model<IAreaDocument> =
  mongoose.models.Area || mongoose.model<IAreaDocument>("Area", AreaSchema);

export default Area;
