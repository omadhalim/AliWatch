/**
 * Fills the AliWatch database with the store admin, demo collectors and
 * the men's watch catalogue. Safe to run again: existing watches are updated
 * by brand + name, nothing is duplicated.
 *
 *   npm run seed
 *
 * Photos: Unsplash (free licence), stored in uploads/products.
 * The admin password is generated on the first run and written to .env
 * (ADMIN_SEED_NICK / ADMIN_SEED_PASSWORD), which is not committed.
 */
import fs from "fs";
import path from "path";
import crypto from "crypto";
import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import * as bcrypt from "bcryptjs";
import ProductModel from "../src/schema/Product.model";
import MemberModel from "../src/schema/Member.model";
import { MemberStatus, MemberType } from "../src/libs/enums/member.enum";
import {
  ProductBrand as B,
  ProductCollection as C,
  ProductMaterial as M,
  ProductMovement as V,
  ProductStatus,
} from "../src/libs/enums/product.enum";

type Seed = {
  brand: B;
  name: string;
  category: C;
  price: number;
  old?: number;
  stock: number;
  size: number;
  material: M;
  movement: V;
  water: number;
  views: number;
  images: string[];
  desc: string;
};

const img = (...names: string[]) => names.map((n) => `uploads/products/${n}.jpg`);

const WATCHES: Seed[] = [
  { brand: B.ROLEX, name: "Submariner Date 41", category: C.DIVER, price: 14500, old: 15900, stock: 4, size: 41, material: M.STEEL, movement: V.AUTOMATIC, water: 300, views: 48, images: img("rolex-submariner-date-1", "rolex-submariner-date-2"), desc: "The reference dive watch: black ceramic bezel, Oystersteel case and a calibre built for daily wear, from the boardroom to the sea." },
  { brand: B.ROLEX, name: "Submariner Date \"Bluesy\"", category: C.DIVER, price: 21900, stock: 2, size: 41, material: M.GOLD, movement: V.AUTOMATIC, water: 300, views: 37, images: img("rolex-submariner-bluesy-1"), desc: "Yellow gold and steel with a royal-blue dial and bezel — the most confident way to wear a Submariner." },
  { brand: B.ROLEX, name: "Cosmograph Daytona Platinum", category: C.CHRONOGRAPH, price: 78000, old: 82000, stock: 1, size: 40, material: M.PLATINUM, movement: V.AUTOMATIC, water: 100, views: 61, images: img("rolex-daytona-platinum-1"), desc: "Ice-blue dial and chestnut ceramic bezel, reserved by Rolex for platinum. A collector's chronograph." },
  { brand: B.ROLEX, name: "Day-Date 40 Yellow Gold", category: C.DRESS, price: 42000, stock: 2, size: 40, material: M.GOLD, movement: V.AUTOMATIC, water: 100, views: 33, images: img("rolex-day-date-40-1"), desc: "The \"President\" watch: solid gold, fluted bezel and the day spelled out in full at twelve o'clock." },
  { brand: B.ROLEX, name: "Explorer 40", category: C.SPORT, price: 8100, stock: 5, size: 40, material: M.STEEL, movement: V.AUTOMATIC, water: 100, views: 22, images: img("rolex-explorer-1"), desc: "Clean 3-6-9 dial, no date, no distractions. Built for explorers, worn by people who value restraint." },
  { brand: B.ROLEX, name: "Explorer II", category: C.GMT, price: 10800, stock: 3, size: 42, material: M.STEEL, movement: V.AUTOMATIC, water: 100, views: 19, images: img("rolex-explorer-ii-1"), desc: "White polar dial, orange 24-hour hand and a fixed bezel — a second time zone with a cult following." },
  { brand: B.ROLEX, name: "Submariner Date Green", category: C.DIVER, price: 16800, stock: 2, size: 41, material: M.STEEL, movement: V.AUTOMATIC, water: 300, views: 41, images: img("rolex-submariner-green-1"), desc: "The green-bezel Submariner — instantly recognisable on the wrist and one of the most wanted steel watches." },
  { brand: B.ROLEX, name: "Datejust 41 Everose Rolesor", category: C.DRESS, price: 15200, old: 16100, stock: 3, size: 41, material: M.ROSE_GOLD, movement: V.AUTOMATIC, water: 100, views: 18, images: img("rolex-datejust-41-1", "rolex-datejust-41-2"), desc: "Everose gold and steel with a warm sunray dial. The classic Datejust, dressed for evenings." },
  { brand: B.OMEGA, name: "Speedmaster Moonwatch Professional", category: C.CHRONOGRAPH, price: 7600, old: 8100, stock: 6, size: 42, material: M.STEEL, movement: V.MANUAL, water: 50, views: 44, images: img("omega-speedmaster-1", "omega-speedmaster-2"), desc: "Hand-wound and flight-qualified: the chronograph that went to the Moon, still with its hesalite crystal." },
  { brand: B.OMEGA, name: "Seamaster Diver 300M", category: C.DIVER, price: 5900, stock: 7, size: 42, material: M.STEEL, movement: V.AUTOMATIC, water: 300, views: 29, images: img("omega-seamaster-300m-1", "omega-seamaster-300m-2"), desc: "Laser-engraved wave dial, ceramic bezel and a helium escape valve — a modern diver with a famous past." },
  { brand: B.OMEGA, name: "Seamaster Aqua Terra 150M", category: C.DRESS, price: 6500, stock: 5, size: 41, material: M.STEEL, movement: V.AUTOMATIC, water: 150, views: 14, images: img("omega-aqua-terra-1", "omega-aqua-terra-2"), desc: "Teak-pattern dial and a slim case: Omega's everyday watch for the office and the weekend." },
  { brand: B.PATEK_PHILIPPE, name: "Nautilus 5711/1A", category: C.SPORT, price: 118000, old: 126000, stock: 1, size: 40, material: M.STEEL, movement: V.AUTOMATIC, water: 120, views: 72, images: img("patek-nautilus-1", "patek-nautilus-2"), desc: "Gérald Genta's porthole design with the gradient blue dial — the most sought-after steel sports watch." },
  { brand: B.AUDEMARS_PIGUET, name: "Royal Oak 15202 Yellow Gold", category: C.SPORT, price: 89000, stock: 1, size: 39, material: M.GOLD, movement: V.AUTOMATIC, water: 50, views: 55, images: img("ap-royal-oak-gold-1"), desc: "The \"Jumbo\" Royal Oak in solid gold: octagonal bezel, eight screws and the Petite Tapisserie dial." },
  { brand: B.CARTIER, name: "Roadster Chronograph", category: C.CHRONOGRAPH, price: 8900, stock: 3, size: 43, material: M.STEEL, movement: V.AUTOMATIC, water: 100, views: 11, images: img("cartier-roadster-1"), desc: "A tonneau case shaped like a sports car's dashboard, with Cartier's sense of proportion." },
  { brand: B.CARTIER, name: "Tank Louis Cartier Large", category: C.DRESS, price: 12600, stock: 2, size: 34, material: M.GOLD, movement: V.MANUAL, water: 30, views: 23, images: img("cartier-tank-louis-1"), desc: "Rose-gold brancards, blue sapphire crown and Roman numerals — the rectangle that defined the dress watch." },
  { brand: B.TUDOR, name: "Black Bay 58", category: C.DIVER, price: 4150, stock: 8, size: 39, material: M.STEEL, movement: V.AUTOMATIC, water: 200, views: 38, images: img("tudor-black-bay-58-1", "tudor-black-bay-58-2"), desc: "Vintage-sized at 39 mm with gilt accents and a manufacture calibre. Tudor's best-loved diver." },
  { brand: B.TUDOR, name: "Black Bay 41 Blue", category: C.SPORT, price: 4300, stock: 6, size: 41, material: M.STEEL, movement: V.AUTOMATIC, water: 200, views: 9, images: img("tudor-black-bay-41-1"), desc: "A deep blue dial and steel bracelet: a versatile Black Bay that goes with everything." },
  { brand: B.TUDOR, name: "Pelagos 39", category: C.DIVER, price: 5100, stock: 4, size: 39, material: M.TITANIUM, movement: V.AUTOMATIC, water: 200, views: 16, images: img("tudor-pelagos-1"), desc: "Light titanium case and a matte dial built for real diving, in a size that suits every wrist." },
  { brand: B.IWC, name: "Portugieser Chronograph", category: C.CHRONOGRAPH, price: 8900, stock: 4, size: 41, material: M.STEEL, movement: V.AUTOMATIC, water: 30, views: 27, images: img("iwc-portugieser-1"), desc: "Silver dial, blue hands and long Arabic numerals — elegant, legible and unmistakably IWC." },
  { brand: B.IWC, name: "Big Pilot's Watch 43", category: C.PILOT, price: 11200, stock: 3, size: 43, material: M.STEEL, movement: V.AUTOMATIC, water: 100, views: 21, images: img("iwc-big-pilot-1", "iwc-big-pilot-2"), desc: "The large conical crown and clear dial of a cockpit instrument, made comfortable for every day." },
  { brand: B.BREITLING, name: "Navitimer B01 Chronograph 43", category: C.PILOT, price: 10400, stock: 3, size: 43, material: M.STEEL, movement: V.AUTOMATIC, water: 30, views: 30, images: img("breitling-navitimer-1"), desc: "The slide-rule bezel pilots once used for flight calculations, on an in-house chronograph." },
  { brand: B.BREITLING, name: "Avenger Chronograph 45", category: C.PILOT, price: 5600, stock: 5, size: 45, material: M.STEEL, movement: V.AUTOMATIC, water: 300, views: 8, images: img("breitling-avenger-1"), desc: "Bold numerals, a big case and 300 m water resistance — a tool watch with presence." },
  { brand: B.TAG_HEUER, name: "Formula 1 Green", category: C.SPORT, price: 1750, stock: 10, size: 43, material: M.STEEL, movement: V.QUARTZ, water: 200, views: 12, images: img("tag-formula1-green-1"), desc: "Racing-green dial and a sporty bezel: an easy-wearing entry to Swiss watchmaking." },
  { brand: B.TAG_HEUER, name: "Carrera Chronograph", category: C.CHRONOGRAPH, price: 6350, stock: 5, size: 42, material: M.STEEL, movement: V.AUTOMATIC, water: 100, views: 15, images: img("tag-carrera-1"), desc: "Born from motor racing in the 1960s, the Carrera is a clean, sporty chronograph for the road." },
  { brand: B.SEIKO, name: "Prospex Marinemaster 300", category: C.DIVER, price: 3400, stock: 6, size: 44, material: M.TITANIUM, movement: V.AUTOMATIC, water: 300, views: 10, images: img("seiko-marinemaster-1"), desc: "Seiko's professional diver: monocoque case, bold hands and Japanese finishing at its best." },
  { brand: B.SEIKO, name: "Prospex 62MAS Reissue", category: C.DIVER, price: 3200, stock: 4, size: 40, material: M.STEEL, movement: V.AUTOMATIC, water: 200, views: 7, images: img("seiko-62mas-1"), desc: "A faithful tribute to Seiko's first diver from 1965, with a modern movement inside." },
];

// Portraits: Unsplash (free licence), stored in uploads/members
const COLLECTORS = [
  { memberNick: "Arthur", memberPoints: 7, memberAddress: "Mumbai", memberImage: "uploads/members/collector-arthur.jpg" },
  { memberNick: "Edward", memberPoints: 5, memberAddress: "London", memberImage: "uploads/members/collector-edward.jpg" },
  { memberNick: "Oliver", memberPoints: 4, memberAddress: "Dubai", memberImage: "uploads/members/collector-oliver.jpg" },
  { memberNick: "Henry", memberPoints: 2, memberAddress: "Seoul", memberImage: "uploads/members/collector-henry.jpg" },
];

const randomPassword = () => crypto.randomBytes(9).toString("base64url");

async function ensureAdmin() {
  const envPath = path.join(__dirname, "..", ".env");
  let nick = process.env.ADMIN_SEED_NICK;
  let password = process.env.ADMIN_SEED_PASSWORD;
  if (!nick || !password) {
    nick = "aliwatch";
    password = randomPassword();
    fs.appendFileSync(
      envPath,
      `\n# Test admin created by scripts/seed.ts (local only, not committed)\nADMIN_SEED_NICK=${nick}\nADMIN_SEED_PASSWORD=${password}\n`
    );
  }
  const exists = await MemberModel.findOne({ memberType: MemberType.ADMIN }).exec();
  if (exists) return console.log(`admin already exists: ${exists.memberNick}`);
  await MemberModel.create({
    memberType: MemberType.ADMIN,
    memberStatus: MemberStatus.ACTIVE,
    memberNick: nick,
    memberPhone: "+82-10-0000-0001",
    memberPassword: await bcrypt.hash(password, await bcrypt.genSalt()),
    memberAddress: "Seoul, Gangnam-gu",
    memberDesc: "AliWatch — luxury watches for modern gentlemen.",
  });
  console.log(`admin created: ${nick} (password saved in .env)`);
}

async function ensureCollectors() {
  for (const [i, c] of COLLECTORS.entries()) {
    const found = await MemberModel.findOne({ memberNick: c.memberNick }).exec();
    if (found) {
      // Keep the portrait in place when the seed runs again
      if (!found.memberImage) await MemberModel.updateOne({ _id: found._id }, { memberImage: c.memberImage }).exec();
      continue;
    }
    await MemberModel.create({
      ...c,
      memberType: MemberType.USER,
      memberStatus: MemberStatus.ACTIVE,
      memberPhone: `+998-90-000-00-0${i + 1}`,
      memberPassword: await bcrypt.hash(randomPassword(), await bcrypt.genSalt()),
    });
  }
  console.log(`demo collectors: ${COLLECTORS.length}`);
}

async function upsertWatches() {
  // Oldest first, so the last ones become the "new arrivals"
  for (const [i, w] of WATCHES.entries()) {
    const createdAt = new Date(Date.now() - (WATCHES.length - i) * 36e5);
    await ProductModel.updateOne(
      { productBrand: w.brand, productName: w.name },
      {
        $set: {
          productStatus: ProductStatus.PROCESS,
          productCollection: w.category,
          productPrice: w.price,
          productOldPrice: w.old ?? 0,
          productLeftCount: w.stock,
          productCaseSize: w.size,
          productMaterial: w.material,
          productMovement: w.movement,
          productWaterResistance: w.water,
          productDesc: w.desc,
          productImages: w.images,
          productViews: w.views,
        },
        $setOnInsert: { createdAt },
      },
      { upsert: true, timestamps: false }
    ).exec();
  }
  await ProductModel.updateMany({ updatedAt: { $exists: false } }, [
    { $set: { updatedAt: "$createdAt" } },
  ]).exec();
  console.log(`watches: ${WATCHES.length}`);
}

(async () => {
  const missing = WATCHES.flatMap((w) => w.images).filter(
    (p) => !fs.existsSync(path.join(__dirname, "..", p))
  );
  if (missing.length) throw new Error("missing images: " + missing.join(", "));

  await mongoose.connect(process.env.MONGO_URL as string);
  console.log("connected to", mongoose.connection.db?.databaseName);
  await ensureAdmin();
  await ensureCollectors();
  await upsertWatches();
  await mongoose.disconnect();
})().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect();
  process.exit(1);
});
