export function getSafeRedirectTo(value: unknown): string {
  if (
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.includes("\\")
  ) {
    return value;
  }

  return "/";
}

export function getRoleHomePath(user: {
  role: string;
  teacherProfile?: { applicationStatus: string } | null;
}): string {
  if (user.role === "ADMIN") return "/admin";
  if (user.role === "TEACHER") return user.teacherProfile?.applicationStatus === "APPROVED" ? "/teacher" : "/teacher/pending";
  if (user.role === "STUDENT") return "/student";
  return "/";
}
