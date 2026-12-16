import puppeteer from "puppeteer";
import { nikeCrawler } from "./crawlers/nike.js";
import { adidasCrawler } from "./crawlers/adidas.js";
import { writeFileSync } from "fs";
import { getRandomInt } from "./constants.js";

export interface Product {
  name?: string;
  price?: string | number;
  imageUrl?: string;
  id?: number;
}

export type crawler = (page: puppeteer.Page) => Promise<{
  Shirts: Product[];
  Pants: Product[];
  Shoes: Product[];
}>;

const floatingPointRegex = /[+-]?\d+(\.\d+)?/g;
const parsePrice = (price: number | string) => {
  if (typeof price === "number" && price >= 0) {
    return price;
  } else if (typeof price === "string") {
    const match = price.match(floatingPointRegex);

    if (match) {
      return parseFloat(match[0]);
    }
  }

  return getRandomInt(20, 75);
};

const JSONToFile = (obj: object, filename: string) =>
  writeFileSync(`${filename}.json`, JSON.stringify(obj, null, 2));

export async function runCrawlers(page: puppeteer.Page) {
  console.log("Starting crawlers...");

  const products = {
    Nike: await nikeCrawler(page),
    Adidas: await adidasCrawler(page),
  };

  // Assign ids to each product
  // and also fix their prices
  let id = 0;
  for (const brand of Object.values(products)) {
    for (const category of Object.values(brand)) {
      for (const product of category) {
        product.price = parsePrice(product.price as string);
        product.id = id;
        id++;
      }
    }
  }

  JSONToFile(products, "products");
}
