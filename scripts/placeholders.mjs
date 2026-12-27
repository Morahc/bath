// Adds placeholder categories and products to the Supabase project, or removes them.
//
//   Preview: node --env-file=.env scripts/placeholders.mjs --dry-run
//   Add:     node --env-file=.env scripts/placeholders.mjs
//   Remove:  node --env-file=.env scripts/placeholders.mjs --remove
//
// Adding or removing needs the service role key (Supabase dashboard → Project
// Settings → API Keys). Set it for one terminal session only — never save it in
// a file, commit it, or give it a NEXT_PUBLIC_ prefix:
//
//   PowerShell:  $env:SUPABASE_SERVICE_ROLE_KEY="your-key"
//
// Every placeholder image is stored under placeholder/ in the images bucket.
// That prefix is how --remove finds placeholders, so real items are never touched.

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

const PREFIX = "placeholder/";
const DESCRIPTION =
  "Placeholder listing. Message us on WhatsApp for the current model, finish and price.";

// Real items are listed newest first; dating placeholders earlier keeps them after real ones.
const BASE_DATE = Date.parse("2025-01-01T00:00:00Z");

// Labels for existing categories must match the live ones so they are reused, not duplicated.
const catalog = [
  {
    label: "Toilets",
    products: [
      ["Rimless Wall-Hung WC", 285000],
      ["Close-Coupled WC, Gloss White", 165000],
      ["One-Piece WC, Matte Black", 395000],
      ["Back-to-Wall WC with Concealed Cistern", 340000],
    ],
  },
  {
    label: "Sinks",
    products: [
      ["Round Countertop Vessel Basin", 95000],
      ["Pedestal Basin, Gloss White", 78000],
      ["Compact Wall-Hung Basin", 62000],
      ["Marble-Effect Countertop Basin", 145000],
    ],
  },
  {
    label: "Vanities",
    products: [
      ["Floating Vanity Unit, Walnut, 80cm", 520000],
      ["Double Vanity Unit with Twin Basins", 1150000],
      ["Vanity Unit with Mirror Cabinet", 780000],
    ],
  },
  {
    label: "Storage Shelves",
    products: [
      ["Corner Shower Caddy, Brushed Brass", 28000],
      ["Glass Bathroom Shelf, 60cm", 22000],
      ["Two-Tier Wall Shelf, Matte Black", 35000],
    ],
  },
  {
    label: "Jacuzzi",
    products: [
      ["Two-Person Corner Jacuzzi", 2450000],
      ["Freestanding Whirlpool Bath", 3200000],
    ],
  },
  {
    label: "Soaking Tubs",
    products: [
      ["Freestanding Oval Tub, Gloss White", 980000],
      ["Slipper Bath, Matte Black", 1350000],
      ["Built-In Rectangular Bath, 170cm", 420000],
    ],
  },
  {
    label: "Taps and Mixers",
    products: [
      ["Basin Mixer Tap, Chrome", 45000],
      ["Tall Basin Mixer, Brushed Gold", 98000],
      ["Wall-Mounted Basin Spout and Mixer", 135000],
      ["Freestanding Bath Filler", 380000],
      ["Pillar Taps, Pair", 38000],
    ],
  },
  {
    label: "Showers",
    products: [
      ["Thermostatic Rain Shower Set", 420000],
      ["Ceiling Rain Head, 300mm", 160000],
      ["Handheld Shower Kit", 42000],
      ["Concealed Two-Outlet Shower Valve", 210000],
    ],
  },
  {
    label: "Shower Enclosures",
    products: [
      ["Walk-In Glass Screen, 90cm", 360000],
      ["Quadrant Shower Enclosure", 540000],
      ["Sliding Door Enclosure, 120cm", 690000],
      ["Fluted Glass Shower Screen", 450000],
    ],
  },
  {
    label: "Mirrors",
    products: [
      ["Arched LED Mirror, 60 × 90cm", 185000],
      ["Round Backlit Mirror, 80cm", 160000],
      ["Mirror Cabinet with Demister", 240000],
      ["Brass-Framed Rectangular Mirror", 120000],
    ],
  },
  {
    label: "Bathroom Accessories",
    products: [
      ["Heated Towel Rail, Chrome", 145000],
      ["Toilet Roll Holder, Brushed Gold", 18000],
      ["Wall-Mounted Soap Dispenser", 15000],
      ["Robe Hook Set", 12000],
      ["Towel Ring, Matte Black", 16000],
    ],
  },
  {
    label: "Water Heaters",
    products: [
      ["Instant Water Heater, 5.5kW", 75000],
      ["Storage Water Heater, 50 Litres", 185000],
      ["Storage Water Heater, 80 Litres", 245000],
    ],
  },
  {
    label: "Bidets",
    products: [
      ["Wall-Hung Bidet", 175000],
      ["Floor-Standing Bidet", 140000],
    ],
  },
  {
    label: "Floor Drains",
    products: [
      ["Linear Shower Drain, 60cm", 48000],
      ["Square Floor Drain, Brushed Steel", 14000],
      ["Tile-Insert Floor Drain", 26000],
    ],
  },
];

const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const removing = args.has("--remove");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
// A dry run only reads, so the public key is enough for it.
const key = serviceKey || (dryRun ? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY : "");

if (!url || !key) {
  console.error(
    "SUPABASE_SERVICE_ROLE_KEY is not set. Set it for this terminal session, then run again:\n" +
      '  PowerShell: $env:SUPABASE_SERVICE_ROLE_KEY="your-key"',
  );
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });

// Same rule as slugify() in lib/utils.ts, so editing a category in the dashboard keeps its URL.
const slugify = (label) => label.toLowerCase().split(" ").join("-");

const palettes = [
  { bg: "#0e2a23", arch: "#b4904f", text: "#f4f5f2", muted: "#b4bcb8" },
  { bg: "#e8ebe6", arch: "#86672f", text: "#0e2a23", muted: "#4a5a54" },
];

const escapeXml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function wrap(text, max) {
  const lines = [];
  for (const word of text.split(" ")) {
    const last = lines.at(-1);
    if (last && `${last} ${word}`.length <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines.slice(0, 3);
}

// A 400×400 "photo coming soon" tile in the site's palette, matching the size the dashboard stores.
function tile({ title, eyebrow, palette }) {
  const lines = wrap(title, 18);
  const text = lines
    .map((line, i) => `<tspan x="200" y="${244 + i * 32}">${escapeXml(line)}</tspan>`)
    .join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
  <rect width="400" height="400" fill="${palette.bg}"/>
  <path d="M172 150V112a28 28 0 0 1 56 0v38M156 150h88" fill="none" stroke="${palette.arch}" stroke-width="1.5"/>
  <text x="200" y="198" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" letter-spacing="3" fill="${palette.arch}">${escapeXml(eyebrow.toUpperCase())}</text>
  <text text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="26" fill="${palette.text}">${text}</text>
  <text x="200" y="360" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" letter-spacing="2.5" fill="${palette.muted}">PHOTO COMING SOON</text>
</svg>`;

  return sharp(Buffer.from(svg)).webp({ quality: 82 }).toBuffer();
}

const previewDir = join(tmpdir(), "clb-placeholders");

async function store(image, name) {
  if (dryRun) {
    await writeFile(join(previewDir, `${name}.webp`), image);
    return `${PREFIX}(preview)`;
  }

  const path = `${PREFIX}${randomUUID()}.webp`;
  const { error } = await supabase.storage
    .from("images")
    .upload(path, image, { contentType: "image/webp", cacheControl: "3600", upsert: false });

  if (error) throw error;
  return path;
}

async function add() {
  const { data: existing, error: existingError } = await supabase
    .from("products")
    .select("id")
    .like("image", `${PREFIX}%`)
    .limit(1);

  if (existingError) throw existingError;
  if (existing.length) {
    console.error("Placeholders are already in the database. Run with --remove first to start over.");
    process.exit(1);
  }

  const { data: categories, error } = await supabase.from("categories").select("id, value");
  if (error) throw error;

  const ids = new Map(categories.map((c) => [c.value, c.id]));
  if (dryRun) await mkdir(previewDir, { recursive: true });

  let newCategories = 0;
  let newProducts = 0;
  let order = 0;

  for (const [index, group] of catalog.entries()) {
    const value = slugify(group.label);
    const palette = palettes[index % palettes.length];
    let categoryId = ids.get(value);

    if (categoryId) {
      console.log(`\n${group.label} (existing category)`);
    } else {
      const image = await tile({ title: group.label, eyebrow: "Classic Luxury Bathrooms", palette });
      const path = await store(image, `category-${value}`);
      const at = new Date(BASE_DATE - order++ * 60_000).toISOString();

      if (!dryRun) {
        const { data, error } = await supabase
          .from("categories")
          .insert({ label: group.label, value, image: path, created_at: at, updated_at: at })
          .select("id")
          .single();

        if (error) throw error;
        categoryId = data.id;
      }

      newCategories++;
      console.log(`\n${group.label} (new category)`);
    }

    for (const [name, price] of group.products) {
      const image = await tile({ title: name, eyebrow: group.label, palette });
      const path = await store(image, `${value}-${slugify(name).replace(/[^a-z0-9-]/g, "")}`);
      const at = new Date(BASE_DATE - order++ * 60_000).toISOString();

      if (!dryRun) {
        const { error } = await supabase.from("products").insert({
          name,
          price,
          description: DESCRIPTION,
          category: categoryId,
          featured: false,
          image: path,
          created_at: at,
          updated_at: at,
        });

        if (error) throw error;
      }

      newProducts++;
      console.log(`  + ${name} — ₦${price.toLocaleString("en-NG")}`);
    }
  }

  console.log(
    `\n${dryRun ? "Would add" : "Added"} ${newCategories} categories and ${newProducts} products.` +
      (dryRun ? `\nPreview images: ${previewDir}` : ""),
  );
}

async function remove() {
  const { data: products, error } = await supabase
    .from("products")
    .select("id")
    .like("image", `${PREFIX}%`);

  if (error) throw error;

  if (!dryRun && products.length) {
    const { error: deleteError } = await supabase
      .from("products")
      .delete()
      .in("id", products.map((p) => p.id));

    if (deleteError) throw deleteError;
  }

  const { data: categories, error: categoriesError } = await supabase
    .from("categories")
    .select("id, label, image")
    .like("image", `${PREFIX}%`);

  if (categoriesError) throw categoriesError;

  const kept = [];
  let removedCategories = 0;

  for (const category of categories) {
    // A placeholder category the owner has since put real products in stays.
    const { count, error: countError } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("category", category.id)
      .not("image", "like", `${PREFIX}%`);

    if (countError) throw countError;

    if (count) {
      kept.push(category);
      console.log(`Kept "${category.label}": it now has ${count} real product(s).`);
      continue;
    }

    if (!dryRun) {
      const { error: deleteError } = await supabase.from("categories").delete().eq("id", category.id);
      if (deleteError) throw deleteError;
    }
    removedCategories++;
  }

  const { data: files, error: listError } = await supabase.storage
    .from("images")
    .list(PREFIX.slice(0, -1), { limit: 1000 });

  if (listError) throw listError;

  const keep = new Set(kept.map((c) => c.image));
  const paths = files.map((f) => `${PREFIX}${f.name}`).filter((p) => !keep.has(p));

  if (!dryRun && paths.length) {
    const { error: removeError } = await supabase.storage.from("images").remove(paths);
    if (removeError) throw removeError;
  }

  console.log(
    `${dryRun ? "Would remove" : "Removed"} ${products.length} products, ${removedCategories} categories and ${paths.length} images.`,
  );
}

try {
  if (dryRun) console.log("Dry run: nothing will be written to Supabase.\n");
  await (removing ? remove() : add());
} catch (error) {
  console.error("\nStopped:", error.message ?? error);
  console.error("Anything already added is tagged as a placeholder; run with --remove to clear it.");
  process.exit(1);
}
