import { ObjectId } from "mongoose";
import {
  ProductBrand,
  ProductCollection,
  ProductMaterial,
  ProductMovement,
  ProductStatus,
} from "../enums/product.enum";

export interface Product {
  _id: ObjectId;
  productStatus: ProductStatus;
  productCollection: ProductCollection;
  productBrand: ProductBrand;
  productName: string;
  productPrice: number;
  productOldPrice: number;
  productLeftCount: number;
  productCaseSize: number;
  productMaterial: ProductMaterial;
  productMovement: ProductMovement;
  productWaterResistance: number;
  productDesc: string;
  productImages: string[];
  productViews: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductInquiry {
  order: string;
  page: number;
  limit: number;
  productCollection?: ProductCollection;
  productBrand?: ProductBrand;
  search?: string;
}

export interface ProductInput {
  productStatus?: ProductStatus;
  productCollection: ProductCollection;
  productBrand: ProductBrand;
  productName: string;
  productPrice: number;
  productOldPrice?: number;
  productLeftCount: number;
  productCaseSize: number;
  productMaterial?: ProductMaterial;
  productMovement?: ProductMovement;
  productWaterResistance?: number;
  productDesc: string;
  productImages?: string[];
  productViews?: number;
}

export interface ProductUpdateInput {
  _id?: ObjectId;
  productStatus?: ProductStatus;
  productCollection?: ProductCollection;
  productBrand?: ProductBrand;
  productName?: string;
  productPrice?: number;
  productOldPrice?: number;
  productLeftCount?: number;
  productCaseSize?: number;
  productMaterial?: ProductMaterial;
  productMovement?: ProductMovement;
  productWaterResistance?: number;
  productDesc?: string;
  productImages?: string[];
  productViews?: number;
}
