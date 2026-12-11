import "dotenv/config";
import { execFileSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { prisma } from "../src/lib/prisma";
import { parseIdentifier } from "../src/lib/auth/identifier";
import {
  hashPassword,
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
} from "../src/lib/auth/password";

async function readHidden(
  rl: ReturnType<typeof createInterface>,
  prompt: string
) {
  if (!stdin.isTTY) {
    throw new Error("يجب تشغيل السكريبت مباشرة من Terminal.");
  }

  stdout.write(prompt);
  execFileSync("stty", ["-echo"], { stdio: "inherit" });

  try {
    return await rl.question("");
  } finally {
    execFileSync("stty", ["echo"], { stdio: "inherit" });
    stdout.write("\n");
  }
}

async function main() {
  const rl = createInterface({ input: stdin, output: stdout });

  try {
    const existingAdmin = await prisma.user.count({
      where: { role: "ADMIN" },
    });

    if (existingAdmin > 0) {
      throw new Error(
        "يوجد حساب Admin بالفعل. تم إيقاف إنشاء الحساب الأول."
      );
    }

    console.log("\n===== EduHub First Admin Setup =====\n");

    const name = (await rl.question("Admin name: ")).trim();
    const rawIdentifier = (await rl.question(
      "Email or Egyptian mobile: "
    )).trim();

    if (name.length < 2 || name.length > 80) {
      throw new Error("الاسم يجب أن يكون بين حرفين و80 حرفًا.");
    }

    const identifier = parseIdentifier(rawIdentifier);

    if (!identifier) {
      throw new Error("البريد الإلكتروني أو رقم الهاتف غير صالح.");
    }

    const password = await readHidden(rl, "Password: ");
    const confirmation = await readHidden(rl, "Confirm password: ");

    if (
      password.length < PASSWORD_MIN_LENGTH ||
      password.length > PASSWORD_MAX_LENGTH
    ) {
      throw new Error(
        `كلمة المرور يجب أن تكون بين ${PASSWORD_MIN_LENGTH} و${PASSWORD_MAX_LENGTH} حرفًا.`
      );
    }

    if (password !== confirmation) {
      throw new Error("كلمتا المرور غير متطابقتين.");
    }

    const passwordHash = await hashPassword(password);

    const admin = await prisma.user.create({
      data: {
        name,
        passwordHash,
        role: "ADMIN",
        ...(identifier.kind === "email"
          ? { email: identifier.value }
          : { phone: identifier.value }),
      },
      select: { id: true, name: true, role: true },
    });

    console.log("\nتم إنشاء حساب الأدمن بنجاح.");
    console.log(`Name: ${admin.name}`);
    console.log(`Role: ${admin.role}`);
    console.log(`ID: ${admin.id}`);
  } finally {
    rl.close();
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error("\nتعذر إنشاء حساب الأدمن:");
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
