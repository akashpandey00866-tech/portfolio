import sharp from "sharp";
export async function prepareUpload(file: File, kind: "media" | "resume") {
  if (!(file instanceof File) || file.size > 5242880 || !file.size)
    throw Error("File size");
  const suffix = /\.([a-z0-9]+)$/i.exec(file.name)?.[1].toLowerCase();
  if (!suffix || /[\x00-\x1f\x7f]/.test(file.name)) throw Error("File name");
  if (kind === "resume" ? suffix !== "pdf" : !["jpg","jpeg","png","webp"].includes(suffix))
    throw Error("File extension");
  const bytes = Buffer.from(await file.arrayBuffer());
  if (kind === "resume") {
    if (
      file.type !== "application/pdf" ||
      bytes.subarray(0, 5).toString() !== "%PDF-" ||
      !bytes.subarray(-1024).includes("%%EOF")
    )
      throw Error("Invalid PDF");
    return bytes;
  }
  const image = sharp(bytes, { limitInputPixels: 16000000 });
  const { format, pages } = await image.metadata();
  if (
    !format ||
    !["jpeg", "webp", "png"].includes(format) ||
    (suffix === "jpg" ? "jpeg" : suffix) !== format ||
    file.type !== "image/" + format ||
    (pages ?? 1) > 1
  )
    throw Error("Invalid image");
  const webp = await image
    .rotate()
    .resize({ width: 1920, withoutEnlargement: true })
    .webp()
    .toBuffer();
  if (webp.length > 5242880) throw Error("Converted file too large");
  return webp;
}
