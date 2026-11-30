import type { Metadata } from "next";
import Link from "next/link";
import MACTILogo from "@/assets/logos/MactiLogo";
import AccountRequestTeacherForm from "@/domains/register/components/AccountRequestTeacherForm";
import { buildCanonicalUrl } from "@/shared/config/seo";

const PAGE_TITLE = "Registro de Profesor";
const PAGE_DESCRIPTION =
  "Solicita una cuenta de profesor en MACTI UNAM para gestionar cursos y materiales didácticos en tu dependencia.";
const CANONICAL_URL = buildCanonicalUrl("/registro/profesor");

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: CANONICAL_URL,
  },
  openGraph: {
    title: `${PAGE_TITLE} | MACTI`,
    description: PAGE_DESCRIPTION,
    url: CANONICAL_URL,
  },
  twitter: {
    title: `${PAGE_TITLE} | MACTI`,
    description: PAGE_DESCRIPTION,
  },
};

export default function AccountRequestTeacher() {
  return (
    <div className="p-8 rounded-2xl shadow-lg max-w-xl w-full space-y-6 border border-gray-200 mx-auto mt-6 mb-6 bg-background-form text-background-form-foreground">
      <MACTILogo className="w-37.5" />
      <AccountRequestTeacherForm />
      <p className="text-foreground font-medium text-center">
        ¿Eres Estudiante?{" "}
        <Link href="/registro" className="text-blue-500 hover:underline">
          Regístrate aquí
        </Link>
      </p>
    </div>
  );
}
