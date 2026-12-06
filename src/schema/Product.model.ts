import mongoose, { Schema } from "mongoose";
import {
  ProductBrand,
  ProductCollection,
  ProductMaterial,
  ProductMovement,
  ProductStatus,
} from "../libs/enums/product.enum";

/** A men's luxury watch */
const productSchema = new Schema(
  {
    productStatus: {
      type: String,
      enum: Object.values(ProductStatus),
      default: ProductStatus.PAUSE,
    },
    productCollection: {
      type: String,
      enum: Object.values(ProductCollection),
      required: true,
    },
    productBrand: {
      type: String,
      enum: Object.values(ProductBrand),
      required: true,
    },
    productName: { type: String, required: true },
    productPrice: { type: Number, required: true, min: 0 },
    /** Price before discount; 0 means there is no discount */
    productOldPrice: { type: Number, default: 0, min: 0 },
    productLeftCount: { type: Number, required: true, min: 0 },
    /** Case diameter in millimetres */
    productCaseSize: { type: Number, required: true, min: 20, max: 60 },
    productMaterial: {
      type: String,
      enum: Object.values(ProductMaterial),
      default: ProductMaterial.STEEL,
    },
    productMovement: {
      type: String,
      enum: Object.values(ProductMovement),
      default: ProductMovement.AUTOMATIC,
    },
    /** Water resistance in metres */
    productWaterResistance: { type: Number, default: 100, min: 0 },
    productDesc: { type: String, required: true },
    productImages: { type: [String], default: [] },
    productViews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ productBrand: 1, productName: 1 }, { unique: true });

export default mongoose.model("Product", productSchema);
