import Image from "next/image";
export function Portrait({ photo }: { photo?: string }) {
  return (
    <div className="studio-portrait" aria-hidden="true">
      <Image loading="eager"
        src={photo ? "/local-cover/" + photo : "/akash-portrait.png"}
        width={620}
        height={700}
        unoptimized
        alt=""
      />
      <div className="beam" />
      <div className="scope" />
    </div>
  );
}
