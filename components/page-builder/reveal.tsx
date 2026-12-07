"use client";

import { useEffect } from "react";

/**
 * Lets sections and blocks that have an animation (`design.animation`) arrive: it adds
 * `data-sb-in` to each `[data-sb-anim]` element the first time it is on screen — at load
 * if it is already in view, as the visitor scrolls otherwise. The look is
 * `styles/sb-design.css`; its theme twin is the "reveal" part of `theme/assets/
 * sb-sections.js`. Renders nothing.
 *
 * Elements that appear later (a page change, the editor redrawing a section) are found
 * by a MutationObserver. It plays once per element, so scrolling back up does not replay.
 */
export function Reveal() {
  useEffect(() => {
    const show = (element: Element) => element.setAttribute("data-sb-in", "");

    // No observer (very old browser): nothing may stay hidden.
    if (typeof IntersectionObserver === "undefined") {
      document.querySelectorAll("[data-sb-anim]").forEach(show);
      return;
    }

    const watching = new WeakSet<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          show(entry.target);
          observer.unobserve(entry.target);
        }
      },
      // Threshold 0 with a margin: a section taller than the screen still starts as soon
      // as its top edge is a little way in.
      { threshold: 0, rootMargin: "0px 0px -8% 0px" },
    );

    const watch = (element: Element) => {
      if (watching.has(element) || element.hasAttribute("data-sb-in")) return;
      watching.add(element);
      observer.observe(element);
    };
    const scan = (root: ParentNode) => root.querySelectorAll("[data-sb-anim]").forEach(watch);

    scan(document);

    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === "attributes") {
          if (record.target instanceof Element) watch(record.target);
          continue;
        }
        record.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.hasAttribute("data-sb-anim")) watch(node);
          scan(node);
        });
      }
    });
    mutations.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-sb-anim"],
    });

    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, []);

  return null;
}
