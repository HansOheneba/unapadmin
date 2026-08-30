"use client";

import type { ImageLoaderProps } from "next/image";

const UPLOAD_SEGMENT = "/image/upload/";

/** A transform segment this loader emitted, e.g. `f_auto,q_auto,w_640,c_limit`. */
const GENERATED_TRANSFORMS = /^[a-z]+_[^/,]+(?:,[a-z]+_[^/,]+)+$/;

function withoutGeneratedTransforms(deliveryPath: string): string {
  const separatorIndex = deliveryPath.indexOf("/");
  if (separatorIndex === -1) return deliveryPath;
  const firstSegment = deliveryPath.slice(0, separatorIndex);
  return GENERATED_TRANSFORMS.test(firstSegment)
    ? deliveryPath.slice(separatorIndex + 1)
    : deliveryPath;
}

/**
 * Cloudinary serves the untouched original unless the delivery URL asks for a
 * transform, and the catalog masters are around 7900x10500 — roughly 300MB of
 * decoded bitmap each, enough to kill a mobile browser tab on a single product
 * page. Rewriting the URL makes Cloudinary resize at the edge, which gives
 * next/image a real srcset without routing anything through Vercel Image
 * Optimization (the reason optimization was disabled here in the first place).
 *
 * Anything that isn't a Cloudinary delivery URL — local logos, other hosts —
 * passes through untouched.
 */
export default function cloudinaryImageLoader({
  src,
  width,
  quality,
}: ImageLoaderProps): string {
  const uploadIndex = src.indexOf(UPLOAD_SEGMENT);
  if (uploadIndex === -1) return src;

  const deliveryStart = uploadIndex + UPLOAD_SEGMENT.length;
  const origin = src.slice(0, deliveryStart);
  const deliveryPath = withoutGeneratedTransforms(src.slice(deliveryStart));
  // c_limit keeps Cloudinary from upscaling past the original.
  const transforms = `f_auto,q_${quality ?? "auto"},w_${width},c_limit`;

  return `${origin}${transforms}/${deliveryPath}`;
}
