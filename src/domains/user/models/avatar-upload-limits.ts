export const ACCEPTED_AVATAR_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export const ACCEPTED_AVATAR_EXTENSIONS = [
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
] as const;

export const ACCEPTED_AVATAR_ATTRIBUTE = [
  ...ACCEPTED_AVATAR_MIME_TYPES,
  ...ACCEPTED_AVATAR_EXTENSIONS,
].join(",");

export const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

export const MAX_AVATAR_MEGABYTES = MAX_AVATAR_BYTES / (1024 * 1024);

export const ACCEPTED_AVATAR_TYPES_LABEL = "PNG, JPG or WebP";

export const AVATAR_UPLOAD_HINT = `${ACCEPTED_AVATAR_TYPES_LABEL}, up to ${MAX_AVATAR_MEGABYTES} MB`;

export const describeRejectedAvatar = (file: File): string | null => {
  if (!hasAcceptedExtension(file.name)) {
    return `${ACCEPTED_AVATAR_TYPES_LABEL} only`;
  }

  if (file.size > MAX_AVATAR_BYTES) {
    return `Image must be ${MAX_AVATAR_MEGABYTES} MB or smaller`;
  }

  return null;
};

const hasAcceptedExtension = (fileName: string) =>
  ACCEPTED_AVATAR_EXTENSIONS.some((extension) =>
    fileName.toLowerCase().endsWith(extension)
  );
