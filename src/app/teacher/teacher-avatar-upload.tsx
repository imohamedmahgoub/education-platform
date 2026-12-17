"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { updateTeacherAvatarAction } from "@/lib/auth/teacher-profile-actions";

type Props = {
  avatarUrl: string | null;
  name: string;
  language: "ar" | "en";
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 512;

export default function TeacherAvatarUpload({ avatarUrl, name, language }: Props) {
  const isArabic = language === "ar";
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState(avatarUrl);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setPreviewUrl(avatarUrl);
  }, [avatarUrl]);

  async function compressImage(file: File): Promise<string> {
    if (!file.type.startsWith("image/")) {
      throw new Error(isArabic ? "اختار ملف صورة صحيح." : "Please choose a valid image file.");
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new Error(isArabic ? "حجم الصورة لازم يكون أقل من 5 ميجابايت." : "Image size must be under 5 MB.");
    }

    const objectUrl = URL.createObjectURL(file);

    try {
      const image = new Image();
      image.src = objectUrl;
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error(isArabic ? "تعذر قراءة الصورة." : "Could not read this image."));
      });

      const scale = Math.min(
        1,
        MAX_IMAGE_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight),
      );
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error(isArabic ? "تعذر تجهيز الصورة." : "Could not process the image.");
      }

      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.78);

      if (dataUrl.length > 350_000) {
        throw new Error(isArabic ? "الصورة كبيرة جدًا بعد الضغط. اختار صورة أصغر." : "Image is still too large after compression. Choose a smaller image.");
      }

      return dataUrl;
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");
    setSuccess(false);

    try {
      const compressed = await compressImage(file);
      setPreviewUrl(compressed);
      setPendingImage(compressed);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : (isArabic ? "تعذر تجهيز الصورة." : "Could not prepare the image."));
    } finally {
      event.target.value = "";
    }
  }

  function savePhoto() {
    if (!pendingImage) return;

    setError("");
    setSuccess(false);

    startTransition(async () => {
      try {
        await updateTeacherAvatarAction(pendingImage);
        setPendingImage(null);
        setSuccess(true);
      } catch {
        setError(isArabic ? "حصلت مشكلة أثناء حفظ الصورة. حاول مرة تانية." : "Could not save the photo. Please try again.");
        setPreviewUrl(avatarUrl);
        setPendingImage(null);
      }
    });
  }

  function cancelPhoto() {
    setPreviewUrl(avatarUrl);
    setPendingImage(null);
    setError("");
    setSuccess(false);
  }

  return (
    <div className="flex w-full flex-col items-center gap-3 sm:w-auto">
      <div className="h-24 w-24 overflow-hidden rounded-full border-4 border-white bg-slate-100 shadow-md">
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={previewUrl} alt={name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-3xl font-extrabold text-[#14213D]">
            {name.trim().charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={handleFileChange}
        disabled={isPending}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={isPending}
        className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#14213D] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending
          ? (isArabic ? "جاري حفظ الصورة..." : "Saving photo...")
          : (isArabic ? "تغيير الصورة" : "Change photo")}
      </button>
      {pendingImage ? (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={savePhoto}
            disabled={isPending}
            className="rounded-xl bg-[#14213D] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#20365f] disabled:opacity-60"
          >
            {isPending ? (isArabic ? "جاري الحفظ..." : "Saving...") : (isArabic ? "حفظ الصورة" : "Save photo")}
          </button>
          <button
            type="button"
            onClick={cancelPhoto}
            disabled={isPending}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 disabled:opacity-60"
          >
            {isArabic ? "إلغاء" : "Cancel"}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isPending}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#14213D] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isArabic ? "اختيار صورة" : "Choose photo"}
        </button>
      )}
      <p className="text-center text-[11px] text-slate-500">
        {isArabic ? "JPG أو PNG أو WebP · حتى 5 ميجابايت" : "JPG, PNG or WebP · Up to 5 MB"}
      </p>
      {error && <p role="alert" className="max-w-56 text-center text-xs font-semibold text-red-600">{error}</p>}
      {success && <p role="status" className="text-xs font-semibold text-emerald-600">{isArabic ? "تم تحديث الصورة بنجاح." : "Profile photo updated."}</p>}
    </div>
  );
}
