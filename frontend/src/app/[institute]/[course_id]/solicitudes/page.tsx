import type { Metadata } from "next";
import { fetchCoursesServer } from "@/domains/courses/services/fetchCoursesServer";
import ListCourseRequestsStudent from "@/domains/users/components/ListCourseRequestsStudents";
import { NO_INDEX_ROBOTS } from "@/shared/config/seo";

export const metadata: Metadata = {
  title: "Solicitudes de Alumnos",
  description: "Revisa las solicitudes de los estudiantes para este curso",
  robots: NO_INDEX_ROBOTS,
};

interface SolicitudesPageProps {
  params: Promise<{
    course_id: string;
    institute: string;
  }>;
}

export default async function SolicitudesPage({ params }: SolicitudesPageProps) {
  const { course_id, institute } = await params;
  const currentCourse =
    (
      await fetchCoursesServer({
        institute,
        ids: [parseInt(course_id, 10)],
      })
    )?.items[0] ?? null;

  return (
    <div className="grid gap-6 w-full max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">{currentCourse?.fullname ?? "Sin nombre"}</h1>
        <h2 className="text-xl">Alumnos que han solicitado unirse</h2>
      </div>

      <ListCourseRequestsStudent course_id={course_id} institute={institute} />
    </div>
  );
}
