import { Suspense } from "react";
import { getSubject } from "@/lib/curriculum";
import SubjectDetailsContent from "./subject-details-content";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    stage?: string;
    grade?: string;
    system?: string;
    track?: string;
  }>;
};

function SubjectDetailsLoading() {
  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="mb-8 h-4 w-40 rounded bg-slate-200" />
        <div className="rounded-3xl bg-slate-200 p-8 sm:p-12">
          <div className="mb-5 h-5 w-28 rounded bg-slate-300" />
          <div className="mb-4 h-10 max-w-md rounded bg-slate-300" />
          <div className="h-4 max-w-lg rounded bg-slate-300" />
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-40 rounded-2xl bg-slate-200"
            />
          ))}
        </div>
      </div>
    </main>
  );
}

async function ResolvedSubjectDetails({
  params,
  searchParams,
}: PageProps) {
  const [{ id }, query] = await Promise.all([
    params,
    searchParams,
  ]);

  const subject = await getSubject(id);

  return (
    <SubjectDetailsContent
      subject={subject}
      stage={query.stage ?? "preparatory"}
      grade={query.grade ?? "1"}
      system={query.system ?? "general"}
      track={query.track ?? "science"}
    />
  );
}

export default function SubjectDetailsPage(props: PageProps) {
  return (
    <Suspense fallback={<SubjectDetailsLoading />}>
      <ResolvedSubjectDetails {...props} />
    </Suspense>
  );
}
