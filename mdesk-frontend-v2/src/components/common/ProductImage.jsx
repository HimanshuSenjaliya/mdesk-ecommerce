import { COLOR_SWATCHES } from "../../constants/options";
import { imageSrc } from "../../utils/images";

/** Product photo, or a colour block with the product type when there is no image. variant: 'card' | 'thumb'. */
export default function ProductImage({
  image,
  color,
  label,
  variant = "card",
}) {
  const style = image
    ? { backgroundImage: `url(${imageSrc(image)})` }
    : { background: COLOR_SWATCHES[(color || "").toLowerCase()] || "#d8d3c8" };

  return (
    <div
      className={`${variant === "thumb" ? "thumb" : "img"}${image ? "" : " ph"}`}
      style={style}
    >
      {!image && variant === "card" && <span>{label}</span>}
    </div>
  );
}
