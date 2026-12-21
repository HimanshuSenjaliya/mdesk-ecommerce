import { useState } from "react";
import { imageSrc } from "../../utils/images";
import Lightbox from "../common/LightBox";
import ProductImage from "../common/ProductImage";

/** Big main picture + thumbnails. Click the main picture to open it full screen. */
export default function ImageGallery({ images, name, color, label }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const urls = images.map(imageSrc);

  if (urls.length === 0)
    return (
      <div className="gallery">
        <ProductImage color={color} label={label} />
      </div>
    );

  return (
    <div className="gallery">
      <button
        type="button"
        className="gallery-main"
        aria-label="Enlarge picture"
        onClick={() => setOpen(true)}
      >
        <img src={urls[index]} alt={name} />
        <span className="zoom-hint">Click to enlarge</span>
      </button>
      {urls.length > 1 && (
        <div className="thumbs">
          {urls.map((url, i) => (
            <button
              key={url}
              type="button"
              aria-label={`Show picture ${i + 1}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
            >
              <img src={url} alt="" />
            </button>
          ))}
        </div>
      )}
      {open && (
        <Lightbox
          images={urls}
          index={index}
          onIndex={setIndex}
          onClose={() => setOpen(false)}
          alt={name}
        />
      )}
    </div>
  );
}
