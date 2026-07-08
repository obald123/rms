import { ModuleExperience } from "@/components/modules/module-experience";

export default async function ModulePage({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params;
  return <ModuleExperience module={module} />;
}
