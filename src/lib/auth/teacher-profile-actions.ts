"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";

function read(data: FormData, key: string) {
  return String(data.get(key) ?? "").trim();
}

async function getApprovedTeacherProfile() {
  const user = await requireRole("TEACHER", "/");
  const profile = await prisma.teacherProfile.findUnique({
    where: { userId: user.id },
    select: { id: true, applicationStatus: true },
  });

  if (!profile || profile.applicationStatus !== "APPROVED") {
    throw new Error("Approved teacher account required.");
  }

  return profile;
}

function revalidateTeacherProfile() {
  revalidatePath("/teacher");
  revalidatePath("/teachers");
  revalidatePath("/");
}

export async function updateTeacherProfileAction(data: FormData) {
  const profile = await getApprovedTeacherProfile();

  const bio = read(data, "bio");
  const qualification = read(data, "qualification");
  const experienceValue = read(data, "experienceYears");
  const experienceYears = experienceValue === "" ? null : Number(experienceValue);

  if (bio.length > 1000) {
    throw new Error("Bio must not exceed 1000 characters.");
  }
  if (qualification.length > 160) {
    throw new Error("Qualification must not exceed 160 characters.");
  }
  if (
    experienceYears !== null &&
    (!Number.isInteger(experienceYears) || experienceYears < 0 || experienceYears > 60)
  ) {
    throw new Error("Experience must be a whole number between 0 and 60.");
  }

  await prisma.teacherProfile.update({
    where: { id: profile.id },
    data: {
      bio: bio || null,
      qualification: qualification || null,
      experienceYears,
    },
  });

  revalidateTeacherProfile();
}

export async function updateTeacherAvatarAction(avatarDataUrl: string) {
  const profile = await getApprovedTeacherProfile();

  if (
    typeof avatarDataUrl !== "string" ||
    !/^data:image\\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(avatarDataUrl) ||
    avatarDataUrl.length > 350_000
  ) {
    throw new Error("Invalid profile image. Please choose a smaller image.");
  }

  await prisma.teacherProfile.update({
    where: { id: profile.id },
    data: { avatarUrl: avatarDataUrl },
  });

  revalidateTeacherProfile();
}
