"use client";
import Image from "next/image";
import { ImagePlus } from "lucide-react";
import { useRef, useState, useEffect } from "react";

function Preview({ file }: { file: File }) {
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    if (image.current) image.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <figure>
      <Image
        ref={image}
        unoptimized
        src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=="
        alt={file.name}
        width={240}
        height={130}
      />
      <figcaption>{file.name}</figcaption>
    </figure>
  );
}
export function FrontendUpload({
  projectName,
  cover,
  pages,
  demo,
}: {
  projectName: string;
  cover: string;
  pages: string[];
  demo: string;
}) {
  const [files, select] = useState<{ cover: File[]; pages: File[] }>({
    cover: [],
    pages: [],
  });
  const chosen = [...files.cover, ...files.pages];
  const tooLarge = chosen.reduce((total, f) => total + f.size, 0) > 5242880;
  const panel = useRef<HTMLFieldSetElement>(null);
  useEffect(() => {
    const input = panel.current?.querySelector("input");
    input?.setCustomValidity(tooLarge ? "Choose up to 5 MB per save." : "");
  }, [tooLarge]);
  return (
    <fieldset ref={panel} id="frontend" className="frontend">
      <legend>
        <ImagePlus size={21} /> Upload frontend
      </legend>
      {projectName ? (
        <p>
          Selected project{" "}
          <strong className="text-emerald-200">{projectName}</strong>. Use the
          project list to switch before choosing files.
        </p>
      ) : (
        <p>
          New project. Fill in the project title and summary below before
          saving.
        </p>
      )}
      <p>
        PNG, JPG or WebP. Up to 5 MB per save. The first image becomes the cover
        if you have not uploaded one.
      </p>
      {(["cover", "pages"] as const).map((name) => (
        <label key={name}>
          {name === "cover"
            ? "Main page / cover"
            : "More frontend pages (select multiple)"}
          <input
            type="file"
            name={name}
            multiple={name === "pages"}
            accept="image/jpeg,image/webp,image/png"
            onChange={(e) =>
              select({
                ...files,
                [name]: Array.from(e.currentTarget.files ?? []),
              })
            }
          />
        </label>
      ))}
      {tooLarge && (
        <p role="alert">
          Selection exceeds 5 MB. Choose fewer or smaller images.
        </p>
      )}
      <div className="shots">
        {!files.cover.length && cover.startsWith("/local-cover/") && (
          <figure>
            <Image
              unoptimized
              src={cover}
              width={240}
              height={130}
              alt="Current project cover"
            />
            <figcaption>Current cover</figcaption>
          </figure>
        )}
        {pages.map((src, i) => (
          <label key={src}>
            <Image
              unoptimized
              src={src}
              width={240}
              height={130}
              alt={"Page " + (i + 1)}
            />
            <span>
              <input
                type="checkbox"
                name="removePage"
                value={src.split("/").pop()}
              />{" "}
              Remove page {i + 1}
            </span>
          </label>
        ))}
        {chosen.map((file, i) => (
          <Preview key={i} file={file} />
        ))}
      </div>
      <label>
        Live website link (optional)
        <input
          type="url"
          name="demo"
          defaultValue={demo}
          maxLength={1500}
          pattern="https://.+"
          placeholder="https://example.com"
        />
      </label>
      <button type="submit" disabled={tooLarge}>
        {projectName ? "Save frontend" : "Save new project"}
      </button>
    </fieldset>
  );
}
