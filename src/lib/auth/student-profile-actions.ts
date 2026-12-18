"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";

export type StudentProfileState = {
  error?: "name" | "stage" | "grade" | "system" | "track";
  success?: boolean;
};

export async function updateStudentProfileAction(
  _previousState: StudentProfileState,
  formData: FormData
): Promise<StudentProfileState> {
  const user = await requireRole("STUDENT", "/");
  const name = String(formData.get("name") ?? "").trim();
  const stage = String(formData.get("stage") ?? "");
  const gradeValue = String(formData.get("grade") ?? "");
  const grade = Number(gradeValue);
  const systemValue = String(formData.get("system") ?? "GENERAL");
  const trackValue = String(formData.get("track") ?? "");

  if (name.length < 2 || name.length > 80) return { error: "name" };
  if (stage !== "PREPARATORY" && stage !== "SECONDARY") return { error: "stage" };
  if (![1, 2, 3].includes(grade)) return { error: "grade" };

  let system: "GENERAL" | "BACCALAUREATE" = "GENERAL";
  let track:
    | "SCIENCE"
    | "MATH"
    | "LITERATURE"
    | "MEDICINE"
    | "ENGINEERING"
    | "BUSINESS"
    | "ARTS"
    | null = null;

  if (stage === "SECONDARY" && grade === 2) {
    if (systemValue !== "GENERAL" && systemValue !== "BACCALAUREATE") {
      return { error: "system" };
    }
    system = systemValue;
    const allowedTracks =
      system === "GENERAL"
        ? ["SCIENCE", "LITERATURE"]
        : ["MEDICINE", "ENGINEERING", "BUSINESS", "ARTS"];
    if (!allowedTracks.includes(trackValue)) return { error: "track" };
    track = trackValue as typeof track;
  } else if (stage === "SECONDARY" && grade === 3) {
    const allowedTracks = ["SCIENCE", "MATH", "LITERATURE"];
    if (!allowedTracks.includes(trackValue)) return { error: "track" };
    track = trackValue as typeof track;
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { name },
    }),
    prisma.studentProfile.update({
      where: { userId: user.id },
      data: { stage, grade, system, track },
    }),
  ]);

  revalidatePath("/student");
  revalidatePath("/subjects");
  revalidatePath("/courses");
  return { success: true };
}
