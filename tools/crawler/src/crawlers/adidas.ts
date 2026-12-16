import puppeteer from "puppeteer";
import { maxProducts, timeout } from "../constants.js";
import { crawler } from "../crawler-runner.js";

const adidasRetriever = async (page: puppeteer.Page, url: string) => {
  await timeout(150);
  await page.goto(url);

  return await page.evaluate((maxProducts) => {
    const getRandomInt = (min: number, max: number) => {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    };

    const productsDiv = document.querySelector(".plp-grid___1FP1J");
    if (!productsDiv) {
      throw new Error("Products not found");
    }

    return Array.from(productsDiv.children)
      .slice(0, maxProducts)
      .map((child) => {
        return {
          name: child.querySelector(".glass-product-card__title")?.innerHTML,
          price:
            child.querySelector(".gl-price-item")?.innerHTML ??
            getRandomInt(20, 75).toString(),
          imageUrl: child
            .querySelector(".product-card-image")
            ?.getAttribute("src") as string | undefined,
        };
      })
      .filter((product) => product.name && product.price && product.imageUrl);
  }, maxProducts);
};

export const adidasCrawler: crawler = async (page: puppeteer.Page) => {
  const shirts = (
    await adidasRetriever(page, "https://www.adidas.ca/en/women-shirts")
  ) // men's t shirt
    .concat(
      await adidasRetriever(page, "https://www.adidas.ca/en/women-shirts")
    ); // women's hoodies

  const pants = (
    await adidasRetriever(page, "https://www.adidas.ca/en/men-pants")
  ) // men's trousers
    .concat(
      await adidasRetriever(
        page,
        "https://www.adidas.ca/en/women-leggings-tights"
      )
    ); // women's trousers

  const shoes = (
    await adidasRetriever(page, "https://www.adidas.ca/en/men-shoes")
  ) // mens shoes
    .concat(
      await adidasRetriever(page, "https://www.adidas.ca/en/women-shoes")
    ); // women's shoes

  return {
    Shirts: shirts,
    Pants: pants,
    Shoes: shoes,
  };
};
