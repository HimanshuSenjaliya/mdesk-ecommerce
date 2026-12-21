import { useState } from "react";
import { uploadsApi } from "../../api/admin.api";
import { imageSrc, toImageList } from "../../utils/images";
import Alert from "../common/Alert";

const MAX_IMAGES = 6;
const MAX_MB = 5;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

/**
 * Upload product images (saved on the server). value = array of image paths, onChange gets the new array.
 * The first image is the main one shown on the store; any image can be made the main one.
 */
export default function ImageUploader({ value, onChange }) {
  const images = toImageList(value);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const pick = async (e) => {
    const files = [...e.target.files].slice(0, MAX_IMAGES - images.length);
    e.target.value = ""; // lets the same file be chosen again later
    if (!files.length) return;
    const invalid = files.find(
      (f) => !ALLOWED.includes(f.type) || f.size > MAX_MB * 1024 * 1024,
    );
    if (invalid)
      return setError(
        `${invalid.name}: only JPG, PNG or WebP up to ${MAX_MB} MB.`,
      );

    setBusy(true);
    setError("");
    try {
      const urls = [];
      for (const file of files)
        urls.push((await uploadsApi.productImage(file)).url);
      onChange([...images, ...urls]);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const makeMain = (url) => onChange([url, ...images.filter((u) => u !== url)]);
  const remove = (url) => onChange(images.filter((u) => u !== url));

  return (
    <div className="uploader">
      {images.map((url, i) => (
        <div className="tile" key={url}>
          <div
            className="pic"
            style={{ backgroundImage: `url(${imageSrc(url)})` }}
          />
          {i === 0 ? (
            <small>Main image</small>
          ) : (
            <button
              type="button"
              className="ghost"
              onClick={() => makeMain(url)}
            >
              Make main
            </button>
          )}
          <button
            type="button"
            className="ghost danger"
            onClick={() => remove(url)}
          >
            Remove
          </button>
        </div>
      ))}
      {images.length < MAX_IMAGES && (
        <label className="add">
          {busy ? "Uploading..." : "+ Add image"}
          <input
            type="file"
            accept=".jpg, .jpeg, .png, .webp"
            multiple
            hidden
            disabled={busy}
            onChange={pick}
          />
        </label>
      )}
      <Alert>{error}</Alert>
    </div>
  );
}
