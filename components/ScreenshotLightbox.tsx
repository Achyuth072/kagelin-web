"use client";

import { useEffect } from "react";
import PhotoSwipeLightbox from "photoswipe/lightbox";

export function ScreenshotLightbox() {
  useEffect(() => {
    const lightbox = new PhotoSwipeLightbox({
      gallery: "#screenshot-gallery",
      children: "a[data-pswp-width]",
      pswpModule: () => import("photoswipe"),
    });
    lightbox.addFilter("domItemData", (itemData, element) => {
      const isDark = document.documentElement.classList.contains("dark");
      const visibleImg = element.querySelector<HTMLImageElement>(
        isDark ? 'img[data-theme-img="dark"]' : 'img[data-theme-img="light"]',
      );
      const themedSrc = isDark
        ? element.getAttribute("data-pswp-dark-src")
        : element.getAttribute("data-pswp-light-src");

      if (themedSrc) {
        itemData.src = themedSrc;
      }
      if (visibleImg) {
        itemData.msrc = visibleImg.currentSrc || visibleImg.src;
        itemData.thumbEl = visibleImg;
      }
      itemData.element = element;
      return itemData;
    });
    // PhotoSwipe manages its own overlay but doesn't lock background scroll.
    lightbox.on("beforeOpen", () => {
      import("photoswipe/style.css");
      document.documentElement.style.overflow = "hidden";
    });
    lightbox.on("close", () => {
      document.documentElement.style.overflow = "";
    });
    lightbox.init();
    return () => lightbox.destroy();
  }, []);

  return null;
}
