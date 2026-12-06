export const AUTH_TIMER = 24;
export const MORGAN_FORMAT = `:method :url :response-time [:status] \n`;

/** Delivery is free from this order total (USD), otherwise DELIVERY_FEE is added */
export const FREE_DELIVERY_THRESHOLD = 10000;
export const DELIVERY_FEE = 100;

import mongoose from "mongoose";

export const shapeIntoMongooseObjectId = (target: any) => {
  return typeof target === "string"
    ? new mongoose.Types.ObjectId(target)
    : target;
};

/** Makes user text safe to use inside a RegExp (search box) */
export const escapeRegex = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
