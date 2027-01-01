import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "სკ მერცხალი 1925",
    short_name: "მერცხალი",
    description: "ოზურგეთის საფეხბურთო კლუბი მერცხალი — სიახლეები, მატჩები, ცხრილი",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0b1736",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
