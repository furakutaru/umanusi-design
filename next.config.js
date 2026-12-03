// 推測されがちなURLを、実在するページへ 301 で寄せる（AI や人が階層を推測して外した場合の救済）。
const toPrices = ["pricing", "price", "cost", "packages", "package", "plans"];
const toItems = ["products", "product", "shop", "store", "catalog", "catalogue", "collection", "collections", "items/all"];

// 商品の別名 → 実在する商品ページ
const itemAliases = {
  "trading-card": ["trading-cards", "card", "cards", "tradingcard", "tradingcards", "trading_card"],
  "acrylic-stand": ["acrylic-stands", "acrylic", "stand", "stands", "acrylicstand", "acrylic_stand", "acrylic-standee"],
  "otaku-set": ["otaku", "otakuset", "otaku_set", "fan-set"],
  tapestry: ["tapestries", "banner", "banners", "winners-tapestry", "winner-tapestry"],
};

function buildRedirects() {
  const rules = [];
  const add = (source, destination) => rules.push({ source, destination, permanent: true });

  toPrices.forEach((name) => add(`/en/${name}`, "/en/prices"));
  toItems.forEach((name) => add(`/en/${name}`, "/en/items"));
  add("/en/items/", "/en/items");

  Object.entries(itemAliases).forEach(([slug, aliases]) => {
    aliases.forEach((alias) => {
      add(`/en/items/${alias}`, `/en/items/${slug}`);
      add(`/en/${alias}`, `/en/items/${slug}`);
    });
    add(`/en/${slug}`, `/en/items/${slug}`);
  });

  // ロゴは /en/logo
  ["logo-design", "logos"].forEach((alias) => {
    add(`/en/items/${alias}`, "/en/logo");
    add(`/en/${alias}`, "/en/logo");
  });
  add("/en/items/logo", "/en/logo");

  // トップページ内のセクション
  add("/en/syndicates", "/en#syndicates");
  add("/en/syndicate", "/en#syndicates");
  add("/en/clubs", "/en#syndicates");
  add("/en/faq", "/en#faq");
  add("/en/how-it-works", "/en#how");
  add("/en/about", "/en");

  // 注文・問い合わせ・規約
  ["buy", "checkout", "order-now"].forEach((name) => add(`/en/${name}`, "/en/order"));
  ["contact-us", "enquiry", "inquiry"].forEach((name) => add(`/en/${name}`, "/en/contact"));
  ["terms-of-sale", "terms-and-conditions", "tos"].forEach((name) => add(`/en/${name}`, "/en/terms"));
  ["privacy-policy"].forEach((name) => add(`/en/${name}`, "/en/privacy"));

  return rules;
}

module.exports = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.builder.io' },
      { protocol: 'https', hostname: 'assets.st-note.com' },
    ],
  },
  async redirects() {
    return buildRedirects();
  },
};
