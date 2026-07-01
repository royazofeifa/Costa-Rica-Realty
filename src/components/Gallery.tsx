"use client";

import { useState } from "react";

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(images[0]);
  if (!images.length) return null;
  return (
    <div className="gallery">
      <div className="gallery-main">
        <img src={active} alt={title} />
      </div>
      <div className="gallery-thumbs">
        {images.map((image) => (
          <button
            key={image}
            className={image === active ? "active" : ""}
            onClick={() => setActive(image)}
            type="button"
          >
            <img src={image} alt={title} />
          </button>
        ))}
      </div>
    </div>
  );
}
