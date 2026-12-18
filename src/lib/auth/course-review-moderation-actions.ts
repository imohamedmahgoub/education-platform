"use server";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/guards";
import { prisma } from "@/lib/prisma";
export async function setCourseReviewVisibilityAction(reviewId:string, visible:boolean, _formData?: FormData){
 await requireRole("ADMIN");
 if(!reviewId)return;
 await prisma.courseReview.update({where:{id:reviewId},data:{isVisible:visible}});
 revalidatePath("/admin/reviews");
 revalidatePath("/courses");
}
