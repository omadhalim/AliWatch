import { ObjectId } from "mongoose";
import Errors, { HttpCode, Message } from "../libs/Errors";
import {
  DELIVERY_FEE,
  FREE_DELIVERY_THRESHOLD,
  shapeIntoMongooseObjectId,
} from "../libs/types/config";
import { Member } from "../libs/types/member";
import {
  Order,
  OrderInquiry,
  OrderItemInput,
  OrderUpdateInput,
} from "../libs/types/order";
import OrderModel from "../schema/Order.model";
import OrderItemModel from "../schema/OrderItem.model";
import ProductModel from "../schema/Product.model";
import { OrderStatus } from "../libs/enums/order.enum";
import { ProductStatus } from "../libs/enums/product.enum";
import MemberService from "./Member.service";

/** Which status an order may move to from its current one */
const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.PAUSE]: [OrderStatus.PROCESS, OrderStatus.DELETE],
  [OrderStatus.PROCESS]: [OrderStatus.FINISH],
  [OrderStatus.FINISH]: [],
  [OrderStatus.DELETE]: [],
};

export const calculateDelivery = (amount: number) =>
  amount >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;

export class OrderService {
  private readonly orderModel;
  private readonly orderItemModel;
  private readonly productModel;
  private readonly memberService;

  constructor() {
    this.orderModel = OrderModel;
    this.orderItemModel = OrderItemModel;
    this.productModel = ProductModel;
    this.memberService = new MemberService();
  }

  /**
   * Creates an order from the basket.
   * Prices come from the database (never from the client) and stock is
   * reserved; if anything fails, the reserved stock is given back.
   */
  public async createOrder(
    member: Member,
    input: OrderItemInput[]
  ): Promise<Order> {
    const memberId = shapeIntoMongooseObjectId(member._id);
    if (!Array.isArray(input) || input.length === 0)
      throw new Errors(HttpCode.BAD_REQUEST, Message.EMPTY_ORDER);

    // Same watch twice in the basket -> one line with the total quantity
    const quantities = new Map<string, number>();
    for (const item of input) {
      const quantity = Math.floor(Number(item.itemQuantity));
      if (!item.productId || !(quantity >= 1))
        throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
      const key = String(item.productId);
      quantities.set(key, (quantities.get(key) ?? 0) + quantity);
    }

    const productIds = [...quantities.keys()].map(shapeIntoMongooseObjectId);
    const products = await this.productModel
      .find({ _id: { $in: productIds }, productStatus: ProductStatus.PROCESS })
      .lean()
      .exec();
    if (products.length !== productIds.length)
      throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    const reserved: { id: unknown; quantity: number }[] = [];
    let createdOrderId: unknown = null;
    try {
      for (const product of products) {
        const quantity = quantities.get(String(product._id)) as number;
        const update = await this.productModel
          .updateOne(
            { _id: product._id, productLeftCount: { $gte: quantity } },
            { $inc: { productLeftCount: -quantity } }
          )
          .exec();
        if (update.modifiedCount !== 1)
          throw new Errors(HttpCode.BAD_REQUEST, Message.OUT_OF_STOCK);
        reserved.push({ id: product._id, quantity });
      }

      const amount = products.reduce(
        (sum, product) =>
          sum + product.productPrice * (quantities.get(String(product._id)) as number),
        0
      );
      const delivery = calculateDelivery(amount);

      const newOrder = (await this.orderModel.create({
        orderTotal: amount + delivery,
        orderDelivery: delivery,
        memberId: memberId,
      })) as unknown as Order;
      createdOrderId = newOrder._id;

      await this.orderItemModel.insertMany(
        products.map((product) => ({
          itemQuantity: quantities.get(String(product._id)),
          itemPrice: product.productPrice,
          productId: product._id,
          orderId: newOrder._id,
        }))
      );

      return newOrder;
    } catch (err) {
      console.log("Error, model:createOrder:", err);
      await Promise.all(
        reserved.map((r) =>
          this.productModel
            .updateOne({ _id: r.id }, { $inc: { productLeftCount: r.quantity } })
            .exec()
        )
      );
      if (createdOrderId) {
        await this.orderModel.deleteOne({ _id: createdOrderId }).exec();
        await this.orderItemModel.deleteMany({ orderId: createdOrderId }).exec();
      }
      if (err instanceof Errors) throw err;
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }

  public async getMyOrders(
    member: Member,
    inquiry: OrderInquiry
  ): Promise<Order[]> {
    const memberId = shapeIntoMongooseObjectId(member._id);
    const matches = { memberId: memberId, orderStatus: inquiry.orderStatus };
    const page = Math.max(1, Number(inquiry.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(inquiry.limit) || 5));

    const result = await this.orderModel
      .aggregate([
        { $match: matches },
        { $sort: { updatedAt: -1 } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        {
          $lookup: {
            from: "orderItems",
            localField: "_id",
            foreignField: "orderId",
            as: "orderItems",
          },
        },
        {
          $lookup: {
            from: "products",
            localField: "orderItems.productId",
            foreignField: "_id",
            as: "productData",
          },
        },
      ])
      .exec();

    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    return result;
  }

  /**
   * Moves an order to its next status. Only forward moves are allowed:
   * PAUSE -> PROCESS (paid, +1 point), PAUSE -> DELETE (cancelled, stock returned),
   * PROCESS -> FINISH (received).
   */
  public async updateOrder(
    member: Member,
    input: OrderUpdateInput
  ): Promise<Order> {
    const memberId = shapeIntoMongooseObjectId(member._id),
      orderId = shapeIntoMongooseObjectId(input.orderId),
      orderStatus = input.orderStatus;

    const current = await this.orderModel
      .findOne({ _id: orderId, memberId: memberId })
      .lean()
      .exec();
    if (!current) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    const allowed = NEXT_STATUSES[current.orderStatus as OrderStatus] ?? [];
    if (!allowed.includes(orderStatus))
      throw new Errors(HttpCode.BAD_REQUEST, Message.WRONG_ORDER_STATUS);

    // Matching on the old status makes a double click change it only once
    const result = await this.orderModel
      .findOneAndUpdate(
        { _id: orderId, memberId: memberId, orderStatus: current.orderStatus },
        { orderStatus: orderStatus },
        { new: true }
      )
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);

    if (orderStatus === OrderStatus.PROCESS) {
      await this.memberService.addUserPoint(member, 1);
    }

    if (orderStatus === OrderStatus.DELETE) {
      await this.restoreStock(orderId);
    }

    return result as unknown as Order;
  }

  /** Gives the watches of a cancelled order back to stock */
  private async restoreStock(orderId: ObjectId): Promise<void> {
    const items = await this.orderItemModel.find({ orderId }).lean().exec();
    await Promise.all(
      items.map((item) =>
        this.productModel
          .updateOne(
            { _id: item.productId },
            { $inc: { productLeftCount: item.itemQuantity } }
          )
          .exec()
      )
    );
  }
}

export default OrderService;
