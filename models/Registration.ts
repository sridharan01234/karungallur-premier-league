import mongoose, { Document, Model, Schema, Types } from "mongoose";

export interface IRegistration {
  playerName: string;
  playerAge: number;
  aadhaarNumber: string;
  phoneNumber: string;
  photoData: string;
  area: Types.ObjectId;
  paymentStatus: "pending" | "paid" | "failed";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  registrationFee?: number;
  smsSent: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IRegistrationDocument extends IRegistration, Document {}

const RegistrationSchema = new Schema<IRegistrationDocument>(
  {
    playerName: { type: String, required: true },
    playerAge: { type: Number, required: true, min: 1, max: 120 },
    aadhaarNumber: {
      type: String,
      required: true,
      match: /^[0-9]{12}$/,
    },
    phoneNumber: {
      type: String,
      required: true,
      match: /^[6-9][0-9]{9}$/,
    },
    photoData: { type: String, required: true },
    area: { type: Schema.Types.ObjectId, ref: "Area", required: true },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    registrationFee: { type: Number },
    smsSent: { type: Boolean, default: false },
  },
  { timestamps: true },
);

RegistrationSchema.index(
  { razorpayOrderId: 1 },
  { unique: true, sparse: true },
);
RegistrationSchema.index({ aadhaarNumber: 1 });

const Registration: Model<IRegistrationDocument> =
  mongoose.models.Registration ||
  mongoose.model<IRegistrationDocument>("Registration", RegistrationSchema);

export default Registration;
