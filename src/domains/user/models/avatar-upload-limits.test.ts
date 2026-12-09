import { describe, expect, it } from "vitest";
import {
  ACCEPTED_AVATAR_ATTRIBUTE,
  AVATAR_UPLOAD_HINT,
  MAX_AVATAR_BYTES,
  describeRejectedAvatar,
} from "./avatar-upload-limits";

const fileOf = (name: string, size = 1024) => {
  const file = new File(["x"], name, { type: "image/png" });
  Object.defineProperty(file, "size", { value: size });
  return file;
};

describe("describeRejectedAvatar", () => {
  it.each([["a.png"], ["a.jpg"], ["a.jpeg"], ["a.webp"], ["A.PNG"]])(
    "accepts %s",
    (name) => {
      expect(describeRejectedAvatar(fileOf(name))).toBeNull();
    }
  );

  it.each([["a.svg"], ["a.gif"], ["a.html"], ["a.exe"], ["a"]])(
    "rejects %s",
    (name) => {
      expect(describeRejectedAvatar(fileOf(name))).toBe(
        "PNG, JPG or WebP only"
      );
    }
  );

  it("accepts a double extension ending in an allowed type", () => {
    expect(describeRejectedAvatar(fileOf("payload.php.png"))).toBeNull();
  });

  it("rejects a file over the size cap", () => {
    expect(describeRejectedAvatar(fileOf("a.png", MAX_AVATAR_BYTES + 1))).toBe(
      "Image must be 5 MB or smaller"
    );
  });

  it("accepts a file exactly at the size cap", () => {
    expect(
      describeRejectedAvatar(fileOf("a.png", MAX_AVATAR_BYTES))
    ).toBeNull();
  });
});

describe("avatar upload copy", () => {
  it("names every accepted type in the hint", () => {
    expect(AVATAR_UPLOAD_HINT).toBe("PNG, JPG or WebP, up to 5 MB");
  });

  it("offers both mime types and extensions to the file picker", () => {
    expect(ACCEPTED_AVATAR_ATTRIBUTE).toBe(
      "image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
    );
  });
});
