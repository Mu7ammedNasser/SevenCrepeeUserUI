// import { defineConfig } from "vite";
// import react from "@vitejs/plugin-react";
// import tailwindcss from "@tailwindcss/vite";
// import tsconfigPaths from "vite-tsconfig-paths";
// import sitemap from "vite-plugin-sitemap";
// import fs from "node:fs";
// import path from "node:path";
// import { fileURLToPath } from "node:url";

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);
// const routesDir = path.join(__dirname, "src", "routes");

// const isRouteFile = (entry: string) => entry.endsWith(".tsx") && !entry.startsWith("__");

// const toRoutePath = (filePath: string) => {
//   const rel = path.relative(routesDir, filePath);
//   const withoutExt = rel.replace(/\.tsx$/, "");
//   const segments = withoutExt.split(path.sep).filter(Boolean);
//   const visibleSegments = segments
//     .filter((segment) => !segment.startsWith("_"))
//     .map((segment) => (segment === "index" ? "" : segment));

//   const route = `/${visibleSegments.filter(Boolean).join("/")}`;
//   return route === "/" ? "/" : route;
// };

// const collectRoutes = (dir: string): string[] => {
//   if (!fs.existsSync(dir)) return [];
//   const entries = fs.readdirSync(dir, { withFileTypes: true });
//   const routes: string[] = [];

//   for (const entry of entries) {
//     const fullPath = path.join(dir, entry.name);
//     if (entry.isDirectory()) {
//       routes.push(...collectRoutes(fullPath));
//       continue;
//     }
//     if (entry.isFile() && isRouteFile(entry.name)) {
//       routes.push(toRoutePath(fullPath));
//     }
//   }

//   return Array.from(new Set(routes)).sort();
// };

// const dynamicRoutes = collectRoutes(routesDir);

// export default defineConfig({
//   plugins: [
//     react(),
//     tailwindcss(),
//     tsconfigPaths(),
//     sitemap({
//       hostname: "https://seven-crepee-user-ui.vercel.app",
//       dynamicRoutes,
//     }),
//   ],
// });
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import sitemap from "vite-plugin-sitemap";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const routesDir = path.join(__dirname, "src", "routes");

const isRouteFile = (entry: string) => entry.endsWith(".tsx") && !entry.startsWith("__");

const toRoutePath = (filePath: string) => {
  const rel = path.relative(routesDir, filePath);
  const withoutExt = rel.replace(/\.tsx$/, "");
  const segments = withoutExt.split(path.sep).filter(Boolean);
  const visibleSegments = segments
    .filter((segment) => !segment.startsWith("_"))
    .map((segment) => (segment === "index" ? "" : segment));

  const route = `/${visibleSegments.filter(Boolean).join("/")}`;
  return route === "/" ? "/" : route;
};

const collectRoutes = (dir: string): string[] => {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const routes: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      routes.push(...collectRoutes(fullPath));
      continue;
    }
    if (entry.isFile() && isRouteFile(entry.name)) {
      routes.push(toRoutePath(fullPath));
    }
  }

  return Array.from(new Set(routes)).sort();
};

const PRIVATE_ROUTES = [
  "/login",
  "/signup",
  "/profile",
  "/orders",
  "/checkout",
  "/change-password",
  "/confirm-email",
  "/forget-password",
  "/reset-password",
];

const dynamicRoutes = collectRoutes(routesDir)
  .filter((route) => !PRIVATE_ROUTES.includes(route))
  .filter((route, index, self) => self.indexOf(route) === index);
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    tsconfigPaths(),
    sitemap({
      hostname: "https://seven-crepee-user-ui.vercel.app",
      dynamicRoutes,
    }),
  ],
});