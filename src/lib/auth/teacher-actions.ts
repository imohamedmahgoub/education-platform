"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseIdentifier } from "./identifier";
import {
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  hashPassword,
} from "./password";
import { createSession } from "./session";

export type TeacherRegisterState = {
  error?: "name" | "email" | "phone" | "password" | "bio" | "qualification" | "experience" | "subjects" | "taken";
  values?: { name?: string; email?: string; phone?: string; qualification?: string; experienceYears?: string; bio?: string; subjectIds?: string[] };
};

function isUniqueViolation(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  );
}

export async function teacherRegisterAction(
  _prev: TeacherRegisterState,
  formData: FormData
): Promise<TeacherRegisterState> {
  const name = String(formData.get("name") ?? "").trim();
  const rawEmail = String(formData.get("email") ?? "");
  const rawPhone = String(formData.get("phone") ?? "");
  const password = String(formData.get("password") ?? "");
  const bio = String(formData.get("bio") ?? "").trim();
  const qualification = String(formData.get("qualification") ?? "").trim();
  const experienceValue = String(formData.get("experienceYears") ?? "");
  const experienceYears = Number(experienceValue);
  const subjectIds = [...new Set(formData.getAll("subjectIds").map(String))];
  const values = { name, email: rawEmail, phone: rawPhone, qualification, experienceYears: experienceValue, bio, subjectIds };

  if (name.length < 2 || name.length > 80) return { error: "name", values };

  const emailIdentifier = parseIdentifier(rawEmail);
  const phoneIdentifier = parseIdentifier(rawPhone);
  if (!emailIdentifier || emailIdentifier.kind !== "email") return { error: "email", values };
  if (!phoneIdentifier || phoneIdentifier.kind !== "phone") return { error: "phone", values };

  if (
    password.length < PASSWORD_MIN_LENGTH ||
    password.length > PASSWORD_MAX_LENGTH
  ) {
    return { error: "password", values };
  }

  if (bio.length < 20 || bio.length > 1000) return { error: "bio", values };
  if (qualification.length < 2 || qualification.length > 150) {
    return { error: "qualification", values };
  }

  if (
    experienceValue.trim() === "" ||
    !Number.isInteger(experienceYears) ||
    experienceYears < 0 ||
    experienceYears > 60
  ) {
    return { error: "experience", values };
  }

  if (subjectIds.length === 0 || subjectIds.length > 10) {
    return { error: "subjects", values };
  }

  const subjects = await prisma.subject.findMany({
    where: { id: { in: subjectIds }, curriculum: { some: { category: "MAIN" } } },
    select: { id: true },
  });

  if (subjects.length !== subjectIds.length) return { error: "subjects", values };

  const passwordHash = await hashPassword(password);

  try {
    const user = await prisma.user.create({
      data: {
        name,
        passwordHash,
        role: "TEACHER",
        email: emailIdentifier.value,
        phone: phoneIdentifier.value,
        teacherProfile: {
          create: {
            bio,
            qualification,
            experienceYears,
            subjects: {
              connect: subjectIds.map((id) => ({ id })),
            },
          },
        },
      },
      select: { id: true },
    });

    await createSession(user.id);
  } catch (error) {
    if (isUniqueViolation(error)) return { error: "taken", values };
    throw error;
  }

  redirect("/teacher/pending");
}
