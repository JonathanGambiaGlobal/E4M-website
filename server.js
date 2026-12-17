const http = require("http");
const fs = require("fs/promises");
const path = require("path");

const PORT = Number(process.env.PORT || 4174);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Estate4Mission2026";
const ROOT = __dirname;
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, "assets");
const PROPERTIES_FILE = path.join(DATA_DIR, "properties.json");
const LEADS_FILE = path.join(DATA_DIR, "leads.json");
const DEFAULT_PROPERTIES_FILE = path.join(ROOT, "assets", "properties.json");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".avif": "image/avif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

const getCacheControl = (extension) => {
  if ([".avif", ".jpg", ".jpeg", ".png", ".webp", ".svg"].includes(extension)) {
    return "public, max-age=31536000";
  }

  if ([".css", ".js"].includes(extension)) {
    return "no-cache";
  }

  if (extension === ".html") {
    return "no-cache";
  }

  return "no-store";
};

const defaultProperties = [
  {
    id: "pacholing-3",
    active: true,
    order: 1,
    status: "available",
    category: "plots",
    kicker: "New plot release",
    title: "Pacholing 3 Residential Plots",
    location: "North East of Sanyang, close to Tulip Gardens",
    price: "From D500,000 GMD",
    image: "images/properties/pacholing-3-e4m.png",
    imageAlt: "Pacholing plots for sale plan",
    advertButtonLabel: "View Plan",
    totalPlots: 28,
    soldPlots: 0,
    polygonCoordinates: [[13.287398482278613,-16.736866204867297],[13.288282727116357,-16.73709398175614],[13.288083846149723,-16.738421472539233],[13.287199350898115,-16.738230603393752]],
    meta: ["400-621 m2", "Road access", "Multiple plot sizes"],
    details: [
      ["Location", "North East of Sanyang"],
      ["Nearby", "Close to Tulip Gardens"],
      ["Plot sizes", "400 m2, 460 m2, 540 m2 and 621 m2"],
      ["Pricing", "D500,000, D540,000, D590,000 and D650,000 GMD"],
      ["Access", "Internal road network"],
    ],
    investmentTitle: "A flexible land release near Sanyang's growth corridor.",
    description:
      "Pacholing 3 offers multiple plot sizes for buyers seeking residential land in a developing area close to Sanyang and Tulip Gardens. The release is suitable for private homes, staged investment and buyers who want a clear entry point into The Gambia's coastal property market.",
    highlights: ["Multiple price points", "Residential potential", "Close to Sanyang", "Road access"],
    whatsappText: "Hello Estate4Mission, I would like more information about the Pacholing 3 Residential Plots.",
  },
  {
    id: "pacholing-2",
    active: true,
    order: 2,
    status: "available",
    category: "plots",
    kicker: "Title verified",
    title: "Pacholing 2 Residential Plots",
    location: "Between Sanyang and Jabanjelly, near TAF Tulip Gardens",
    price: "D440,000 GMD",
    image: "images/properties/pacholing-2-e4m.png",
    imageAlt: "Pacholing 2 plots for sale advert",
    advertButtonLabel: "View Advert",
    totalPlots: 18,
    soldPlots: 0,
    polygonCoordinates: [[13.291938057144991,-16.736557052527335],[13.291764659293767,-16.73547606495118],[13.29110423092014,-16.735563654225167],[13.29126865342775,-16.736635346310226]],
    meta: ["22 x 21.3 m", "468.6 m2", "Residential use"],
    details: [
      ["Location", "Between Sanyang and Jabanjelly"],
      ["Nearby", "Near TAF Tulip Gardens"],
      ["Plot size", "22 x 21.3 m"],
      ["Area", "468.6 m2"],
      ["Use", "Residential"],
      ["Title", "Verified"],
    ],
    investmentTitle: "Verified residential plots in an accessible location.",
    description:
      "Pacholing 2 is positioned between Sanyang and Jabanjelly, close to TAF Tulip Gardens. The offer is clear and easy to understand: residential plots of 468.6 m2 with verified title information and direct local support from the Estate4Mission network.",
    highlights: ["Verified title", "Residential use", "468.6 m2 plots", "Near TAF Tulip Gardens"],
    whatsappText: "Hello Estate4Mission, I would like more information about the Pacholing 2 Residential Plots.",
  },
  {
    id: "kunkajang",
    active: true,
    order: 3,
    status: "available",
    category: "plots",
    kicker: "Strategic location",
    title: "Kunkajang Residential Plots",
    location: "Kunkajang, peaceful and accessible community",
    price: "From D395,000 GMD",
    image: "images/properties/kunkajang-e4m.png",
    imageAlt: "Kunkajang plots for sale advert",
    advertButtonLabel: "View Advert",
    totalPlots: 50,
    soldPlots: 0,
    polygonCoordinates: [[13.305036588803265,-16.757397379331437],[13.305108292217254,-16.75879148596195],[13.303535003758828,-16.758872424627945],[13.303462916768487,-16.75753369839894]],
    meta: ["400-496 m2", "8 m roads", "Title verified"],
    details: [
      ["Location", "Kunkajang"],
      ["Plot types", "20 x 20 m, 16 x 31 m and 15 x 31 m"],
      ["Areas", "400 m2, 496 m2 and 465 m2"],
      ["Pricing", "D395,000, D445,000 and D495,000 GMD"],
      ["Roads", "8 meter internal road network"],
      ["Title", "Verified"],
    ],
    investmentTitle: "A larger residential land opportunity with strong access roads.",
    description:
      "Kunkajang offers a broad release of residential plots in a peaceful and accessible community. With multiple plot types, 8 meter internal roads and verified title positioning, it is designed for buyers who want room for future growth and long-term value.",
    highlights: ["8 meter roads", "Multiple plot types", "Verified title", "Future growth potential"],
    whatsappText: "Hello Estate4Mission, I would like more information about the Kunkajang Residential Plots.",
  },
];

const sendJson = (res, status, payload) => {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(payload));
};

const readBody = (req) =>
  new Promise((resolve, reject) => {
    let body = "";
    let tooLarge = false;
    req.setEncoding("utf8");

    req.on("data", (chunk) => {
      if (tooLarge) return;
      body += chunk;
      if (body.length > 12_000_000) {
        tooLarge = true;
        body = "";
        reject(Object.assign(new Error("Images too large. Choose smaller files and retry."), { status: 413 }));
      }
    });

    req.on("end", () => {
      if (tooLarge) return;
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
  });

const slugify = (value = "") =>
  String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

const toText = (value, fallback = "") => {
  const text = String(value || "").trim();
  return text || fallback;
};

const toInteger = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, Math.round(number)) : fallback;
};

const toList = (value, fallback = []) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item || "").trim()).filter(Boolean);
  }

  return String(value || "")
    .split(/\n|,/)
    .map((item) => item.trim())
    .filter(Boolean)
    .length
    ? String(value || "")
        .split(/\n|,/)
        .map((item) => item.trim())
        .filter(Boolean)
    : fallback;
};

const toPairs = (value, fallback = []) => {
  if (Array.isArray(value)) {
    const pairs = value
      .map((item) => {
        if (Array.isArray(item)) {
          return [toText(item[0]), toText(item[1])];
        }

        const [label, ...rest] = String(item || "").split(":");
        return [toText(label), toText(rest.join(":"))];
      })
      .filter(([label, detail]) => label && detail);

    return pairs.length ? pairs : fallback;
  }

  const pairs = String(value || "")
    .split("\n")
    .map((line) => {
      const [label, ...rest] = line.split(":");
      return [toText(label), toText(rest.join(":"))];
    })
    .filter(([label, detail]) => label && detail);

  return pairs.length ? pairs : fallback;
};

const isSafeImage = (value = "") =>
  /^images\/properties\/[\w./-]+\.(avif|jpg|jpeg|png|webp)$/i.test(value) ||
  /^data:image\/(avif|jpeg|jpg|png|webp);base64,[a-z0-9+/=]+$/i.test(value);

const isSafeMapUrl = (value = "") => {
  const text = String(value || "").trim();

  if (!text) {
    return true;
  }

  try {
    const url = new URL(text);
    return (
      url.protocol === "https:" &&
      ["www.google.com", "google.com", "maps.google.com", "www.google.nl", "maps.app.goo.gl"].includes(url.hostname)
    );
  } catch {
    return false;
  }
};

const sanitizePolygonCoordinates = (value) =>
  Array.isArray(value)
    ? value
        .map((point) => (Array.isArray(point) ? point.slice(0, 2).map(Number) : null))
        .filter((point) => point && point.length === 2 && point.every(Number.isFinite))
    : [];

const sortProperties = (properties) =>
  [...properties].sort((a, b) => Number(a.order || 0) - Number(b.order || 0));

const toPlotNumbers = (value, totalPlots) => {
  const source = Array.isArray(value)
    ? value
    : String(value || "")
        .split(/[\n,]/)
        .map((item) => item.trim());

  return [
    ...new Set(
      source
        .map((item) => Number(item))
        .filter((number) => Number.isInteger(number) && number >= 1 && number <= totalPlots)
    ),
  ].sort((a, b) => a - b);
};

const sanitizeProperties = (properties) => {
  const source = Array.isArray(properties) ? properties : defaultProperties;
  const seen = new Set();

  return sortProperties(source).map((property, index) => {
    const title = toText(property.title, `Plot Opportunity ${index + 1}`);
    const baseId = slugify(property.id || title) || `plot-${Date.now()}-${index + 1}`;
    let id = baseId;
    let suffix = 2;

    while (seen.has(id)) {
      id = `${baseId}-${suffix}`;
      suffix += 1;
    }

    seen.add(id);

    const totalPlots = toInteger(property.totalPlots, 0);
    const soldPlotNumbers = toPlotNumbers(property.soldPlotNumbers, totalPlots);
    const soldPlots = soldPlotNumbers.length || Math.min(toInteger(property.soldPlots, 0), totalPlots);
    const status = ["available", "reserved", "sold"].includes(property.status) ? property.status : "available";
    const image = isSafeImage(property.image) ? property.image : "images/properties/pacholing-3-e4m.png";

    return {
      id,
      active: property.active !== false,
      order: toInteger(property.order, index + 1),
      status,
      category: "plots",
      kicker: toText(property.kicker, "Current plot release"),
      title,
      location: toText(property.location, "The Gambia"),
      price: toText(property.price, "Price on request"),
      image,
      imageAlt: toText(property.imageAlt, `${title} advert`),
      advertButtonLabel: toText(property.advertButtonLabel, "View Advert"),
      totalPlots,
      soldPlots,
      soldPlotNumbers,
      availabilityPending: property.availabilityPending === true && !soldPlots,
      meta: toList(property.meta, ["Residential plots"]),
      details: toPairs(property.details, [["Location", toText(property.location, "The Gambia")]]),
      investmentTitle: toText(property.investmentTitle, `${title} investment opportunity.`),
      description: toText(
        property.description,
        "A verified plot opportunity managed by Estate4Mission with local support and a focus on long-term impact."
      ),
      highlights: toList(property.highlights, ["Verified opportunity", "Local support"]),
      whatsappText: toText(property.whatsappText, `Hello Estate4Mission, I would like more information about ${title}.`),
      mapEmbedUrl: isSafeMapUrl(property.mapEmbedUrl) ? toText(property.mapEmbedUrl) : "",
      mapLinkUrl: isSafeMapUrl(property.mapLinkUrl) ? toText(property.mapLinkUrl) : "",
      mapNote: toText(property.mapNote),
      polygonCoordinates: sanitizePolygonCoordinates(property.polygonCoordinates),
    };
  });
};

const writeJson = async (file, value) => {
  const temp = file + "." + require("crypto").randomUUID() + ".tmp";
  try {
    await fs.writeFile(temp, JSON.stringify(value, null, 2) + "\n", { flag: "wx", mode: 0o600 });
    await fs.rename(temp, file);
  } finally {
    await fs.rm(temp, { force: true });
  }
};

const readArray = async (file) => {
  const data = JSON.parse(await fs.readFile(file, "utf8"));
  if (!Array.isArray(data)) throw new Error("Invalid data in " + path.basename(file));
  return data;
};

const readProperties = async () => sanitizeProperties(await readArray(PROPERTIES_FILE));
const readLeads = () => readArray(LEADS_FILE);
const writeProperties = async (properties) => {
  if (!Array.isArray(properties)) throw new Error("Missing property list");
  const sanitized = sanitizeProperties(properties);
  if (!sanitized.length) throw new Error("Cannot save an empty catalogue.");
  const current = await readArray(PROPERTIES_FILE);
  if (current.length) {
    // Keep five previous versions outside the public file tree, including uploaded images.
    const folder = path.join(DATA_DIR, ".catalogue-history");
    await fs.mkdir(folder, { recursive: true, mode: 0o700 });
    const versions = (await fs.readdir(folder)).filter(name => /^\d+-[a-f0-9-]+\.json$/.test(name)).sort();
    await writeJson(path.join(folder, Date.now() + "-" + require("crypto").randomUUID() + ".json"), current);
    for (const old of versions.slice(0, -4)) await fs.unlink(path.join(folder, old));
  }
  await writeJson(PROPERTIES_FILE, sanitized);
  return sanitized;
};
const revisionOf = items => require("crypto").createHash("sha256").update(JSON.stringify(items)).digest("hex");
let catalogueQueue = Promise.resolve();
const withCatalogueLock = (fn) => {
  const operation = catalogueQueue.then(fn);
  catalogueQueue = operation.catch(() => {});
  return operation;
};

const saveCatalogue = async (body, res) => {
  const current = await readProperties();
  const fail = (message) => sendJson(res, 409, { ok: false, message });
  if (body.revision !== revisionOf(current)) {
    return fail("Listings changed or this tab is outdated. Reopen Admin to load the latest version before saving.");
  }
  const next = body.properties;
  if (!Array.isArray(next) || !next.length || !next.some(item => item?.active === true)) {
    return fail("Keep at least one listing published. Nothing was saved.");
  }
  if (next.some(item => !item?.id || typeof item.active !== "boolean" || !item.title?.trim() || !isSafeImage(item.image))) {
    return fail("A listing is incomplete. Check the title, image and publication status.");
  }
  const ids = new Set(next.map(item => item.id));
  const removed = new Set(Array.isArray(body.removedIds) ? body.removedIds : []);
  if (ids.size !== next.length || current.some(item => !ids.has(item.id) && !removed.has(item.id))) {
    return fail("Some listings are missing. No adverts were removed. Reopen Admin and retry.");
  }
  const properties = await writeProperties(next);
  sendJson(res, 200, { ok: true, properties, revision: revisionOf(properties) });
};

const writeLeads = (leads) => writeJson(LEADS_FILE, leads);

const initializeStorage = async () => {
  if (process.env.RENDER === "true") {
    const mounts = (await fs.readFile("/proc/self/mountinfo", "utf8")).split("\n");
    if (DATA_DIR !== "/var/data" || !mounts.some(line => line.split(" ")[4] === DATA_DIR)) {
      throw new Error("Persistent disk missing. Check DATA_DIR and the Render mount at /var/data.");
    }
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  const marker = path.join(DATA_DIR, ".initialized");
  const files = await fs.readdir(DATA_DIR);
  if (!files.includes(".initialized")) {
    if (!files.includes("properties.json")) {
      if (files.includes("leads.json")) throw new Error("Missing existing properties.json");
      await writeJson(PROPERTIES_FILE, await readArray(DEFAULT_PROPERTIES_FILE));
    }
    if (!files.includes("leads.json")) await writeJson(LEADS_FILE, []);
    await Promise.all([readProperties(), readLeads()]);
    if (DATA_DIR !== path.join(ROOT, "assets")) await fs.writeFile(marker, "1\n", { flag: "wx" });
  }
  await Promise.all([readProperties(), readLeads()]);
  // One-time recovery for the empty production catalogue. Never replace existing listings.
  if (DATA_DIR !== path.join(ROOT, "assets") && !files.includes(".ads-restored-20261217")) {
    if ((await readArray(PROPERTIES_FILE)).length === 0) {
      await fs.copyFile(PROPERTIES_FILE, PROPERTIES_FILE + ".before-20261217", fs.constants.COPYFILE_EXCL);
      await writeProperties(await readArray(DEFAULT_PROPERTIES_FILE));
    }
    await fs.writeFile(path.join(DATA_DIR, ".ads-restored-20261217"), "1", { flag: "wx" });
  }
};

const cleanLeadText = (value, max = 500) => String(value || "").trim().slice(0, max);

const leadAction = (value) => ["whatsapp", "buy", "availability"].includes(value) ? value : "whatsapp";

const readSales = async () => {
  const properties = await readProperties();
  return Object.fromEntries(properties.map((property) => [property.id, property.soldPlots]));
};

const writeSales = async (sales) => {
  const properties = await readProperties();
  const updatedProperties = properties.map((property) => ({
    ...property,
    soldPlots: Math.min(toInteger(sales[property.id], property.soldPlots), property.totalPlots),
  }));

  await writeProperties(updatedProperties);
};

const sanitizeSales = (sales) => {
  return Object.fromEntries(
    Object.entries(sales || {}).map(([key, value]) => [slugify(key), toInteger(value, 0)])
  );
};

const serveStatic = async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const requestedPath = decodeURIComponent(url.pathname);
  const filePath = path.normalize(path.join(ROOT, requestedPath === "/" ? "index.html" : requestedPath));

  const relative = path.relative(ROOT, filePath);
  if (!/^(?:index\.html|plot\.html|(?:css|js|images)\/[^.].*)$/.test(relative)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  try {
    const file = await fs.readFile(filePath);
    const extension = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[extension] || "application/octet-stream",
      "Cache-Control": getCacheControl(extension),
    });
    res.end(file);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
};

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === "GET" && req.url === "/api/health") {
      sendJson(res, 200, { ok: true, service: "Estate4Mission" });
      return;
    }

    if (req.method === "GET" && req.url.startsWith("/api/properties")) {
      const url = new URL(req.url, `http://${req.headers.host}`);
      const properties = await readProperties();
      const id = url.searchParams.get("id");

      if (id) {
        const property = properties.find((item) => item.id === id && item.active);

        if (!property) {
          sendJson(res, 404, { ok: false, message: "Property not found" });
          return;
        }

        sendJson(res, 200, { property });
        return;
      }

      sendJson(res, 200, {
        properties: sortProperties(properties).filter((property) => property.active),
      });
      return;
    }

    if (req.method === "GET" && req.url.startsWith("/api/plot-sales")) {
      sendJson(res, 200, { sales: await readSales() });
      return;
    }

    if (req.method === "POST" && req.url === "/api/leads") {
      const body = await readBody(req);
      const properties = await readProperties();
      const property = properties.find((item) => item.id === cleanLeadText(body.propertyId, 80) && item.active);
      const name = cleanLeadText(body.name, 120);
      const phone = cleanLeadText(body.phone, 80);
      const email = cleanLeadText(body.email, 160);

      if (!property || !name || (!phone && !email) || body.consent !== true) {
        sendJson(res, 400, { ok: false, message: "Name, phone or email, and consent are required." });
        return;
      }

      const leads = await readLeads();
      const lead = {
        id: "lead-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
        createdAt: new Date().toISOString(),
        status: "new",
        propertyId: property.id,
        propertyTitle: property.title,
        action: leadAction(body.action),
        name,
        phone,
        email,
        message: cleanLeadText(body.message, 1000),
      };
      await writeLeads([lead, ...leads].slice(0, 5000));
      sendJson(res, 201, { ok: true, leadId: lead.id });
      return;
    }

    if (req.method === "POST" && req.url === "/api/admin/login") {
      const body = await readBody(req);
      if (body.password !== ADMIN_PASSWORD) return sendJson(res, 401, { ok: false, message: "Incorrect password." });
      const properties = await readProperties();
      sendJson(res, 200, { ok: true, properties, revision: revisionOf(properties) });
      return;
    }

    if (req.method === "POST" && req.url === "/api/admin/properties") {
      const body = await readBody(req);

      if (body.password !== ADMIN_PASSWORD) {
        sendJson(res, 401, { ok: false, message: "Unauthorized" });
        return;
      }

      await withCatalogueLock(() => saveCatalogue(body, res));
      return;
    }

    if (req.method === "POST" && req.url === "/api/admin/plot-sales") {
      const body = await readBody(req);

      if (body.password !== ADMIN_PASSWORD) {
        sendJson(res, 401, { ok: false, message: "Unauthorized" });
        return;
      }

      const sales = sanitizeSales(body.sales || {});
      await withCatalogueLock(() => writeSales(sales));
      sendJson(res, 200, { ok: true, sales });
      return;
    }

    if (req.method === "POST" && req.url === "/api/admin/leads") {
      const body = await readBody(req);
      if (body.password !== ADMIN_PASSWORD) {
        sendJson(res, 401, { ok: false, message: "Unauthorized" });
        return;
      }
      sendJson(res, 200, { ok: true, leads: await readLeads() });
      return;
    }

    if (req.method === "POST" && req.url === "/api/admin/leads/update") {
      const body = await readBody(req);
      if (body.password !== ADMIN_PASSWORD) {
        sendJson(res, 401, { ok: false, message: "Unauthorized" });
        return;
      }
      const statuses = ["new", "contacted", "follow_up", "won", "closed"];
      const leads = await readLeads();
      const index = leads.findIndex((lead) => lead.id === body.id);
      if (index < 0 || !statuses.includes(body.status)) {
        sendJson(res, 400, { ok: false, message: "Lead or status not found" });
        return;
      }
      leads[index] = { ...leads[index], status: body.status };
      await writeLeads(leads);
      sendJson(res, 200, { ok: true, lead: leads[index] });
      return;
    }

    await serveStatic(req, res);
  } catch (error) {
    sendJson(res, error.status || 500, { ok: false, message: error.status ? error.message : "Server error. Please try again." });
  }
});

initializeStorage().then(() => server.listen(PORT, () => {
  console.log(`Estate4Mission server running at http://localhost:${PORT}`);
})).catch(error => {
  console.error("Storage initialization failed:", error.message);
  process.exitCode = 1;
});
