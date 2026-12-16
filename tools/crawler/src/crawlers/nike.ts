import puppeteer from "puppeteer";
import { maxProducts, timeout } from "../constants.js";
import { crawler } from "../crawler-runner.js";

const nikeRetriever = async (page: puppeteer.Page, url: string) => {
  await timeout(150);
  await page.goto(url);

  return await page.evaluate((maxProducts) => {
    const getRandomInt = (min: number, max: number) => {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    };

    const productsDiv = document.querySelector("#skip-to-products");
    if (!productsDiv) {
      throw new Error("Products not found");
    }

    return Array.from(productsDiv.children)
      .slice(0, maxProducts)
      .map((child) => {
        return {
          name: child.querySelector(".product-card__title")?.innerHTML,
          price:
            child.querySelector(".product-price")?.innerHTML ??
            getRandomInt(20, 75).toString(),
          imageUrl: child
            .querySelector(".product-card__hero-image")
            ?.getAttribute("src") as string | undefined,
        };
      })
      .filter((product) => product.name && product.price && product.imageUrl);
  }, maxProducts);
};

export const nikeCrawler: crawler = async (page: puppeteer.Page) => {
  const shirts = (
    await nikeRetriever(
      page,
      "https://www.nike.com/ca/w/mens-tops-t-shirts-9om13znik1"
    )
  ) // men's t shirt
    .concat(
      await nikeRetriever(
        page,
        "https://www.nike.com/ca/w/mens-hoodies-sweatshirts-6riveznik1"
      )
    ) // men's hoodies
    .concat(
      await nikeRetriever(
        page,
        "https://www.nike.com/ca/w/womens-tops-t-shirts-5e1x6z9om13"
      )
    ) // women's t shirt
    .concat(
      await nikeRetriever(
        page,
        "https://www.nike.com/ca/w/womens-hoodies-sweatshirts-5e1x6z6rive"
      )
    ); // women's hoodies

  const pants = (
    await nikeRetriever(
      page,
      "https://www.nike.com/ca/w/mens-trousers-tights-2kq19znik1"
    )
  ) // men's trousers
    .concat(
      await nikeRetriever(
        page,
        "https://www.nike.com/ca/w/womens-trousers-tights-2kq19z5e1x6"
      )
    ); // women's trousers

  const shoes = (
    await nikeRetriever(page, "https://www.nike.com/ca/w/mens-shoes-nik1zy7ok")
  ) // mens shoes
    .concat(
      await nikeRetriever(
        page,
        "https://www.nike.com/ca/w/womens-shoes-5e1x6zy7ok"
      )
    ); // women's shoes

  return {
    Shirts: shirts,
    Pants: pants,
    Shoes: shoes,
  };
};
