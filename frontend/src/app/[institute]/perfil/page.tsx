import type { Metadata } from "next";
import { ProfileCard } from "@/domains/users/components/ui/ProfileCard";
import ProfileTabs from "@/shared/components/common/ProfileTabs";
import { NO_INDEX_ROBOTS } from "@/shared/config/seo";

export const metadata: Metadata = {
  title: "Perfil",
  description: "Revisa tu perfil, cursos y solicitudes dentro de tu instituto",
  robots: NO_INDEX_ROBOTS,
};

interface PerfilPageProps {
  params: Promise<{
    institute: string;
  }>;
  searchParams: Promise<{
    tab?: string;
  }>;
}

export default async function PerfilPage({ params, searchParams }: PerfilPageProps) {
  const { institute } = await params;
  const { tab } = await searchParams;

  return (
    <div className="grid gap-6">
      <ProfileCard institute={institute} />

      <ProfileTabs institute={institute} activeTab={tab} />
    </div>
  );
}
