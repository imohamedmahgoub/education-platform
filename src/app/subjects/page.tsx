import { getCurriculum } from "@/lib/curriculum";
import SubjectsContent from "./subjects-content";

export default async function SubjectsPage() {
  const entries = await getCurriculum();

  return <SubjectsContent entries={entries} />;
}
