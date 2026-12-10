import { BoxIcon } from "@/icons";
import { useEffect, useState } from "react";
import { getProductImage } from "./image-storage";

interface ProductImageProps {
  imageId?: string | null;
  alt: string;
  className?: string;
  iconClassName?: string;
}

export default function ProductImage({ imageId, alt, className = "", iconClassName = "size-5" }: ProductImageProps) {
  const [loadedImage, setLoadedImage] = useState<{ id: string; url: string } | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    if (imageId) {
      void getProductImage(imageId).then((blob) => {
        if (!active || !blob) return;
        objectUrl = URL.createObjectURL(blob);
        setLoadedImage({ id: imageId, url: objectUrl });
      }).catch(() => undefined);
    }
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [imageId]);

  const imageUrl = loadedImage?.id === imageId ? loadedImage?.url ?? null : null;

  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800 ${className}`}>
      {imageUrl ? (
        <img src={imageUrl} alt={alt} className="size-full object-cover" />
      ) : (
        <BoxIcon className={`${iconClassName} text-gray-400 dark:text-gray-500`} aria-hidden="true" />
      )}
    </span>
  );
}
