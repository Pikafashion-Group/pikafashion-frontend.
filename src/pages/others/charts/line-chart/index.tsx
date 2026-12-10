import { ComponentCard } from "@/components/shared/component-card";
import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import LineChartOne from "./components/one";

export default function LineChartPage() {
  return (
    <div>
      <PageMeta
        title="PikaGestión | Pikafashion Group S.A.S."
        description="Gestión de Pikafashion Group S.A.S."
      />
      <PageBreadcrumb pageTitle="Line Chart" />
      <div className="space-y-6 overflow-x-hidden">
        <ComponentCard title="Line Chart 1">
          <LineChartOne />
        </ComponentCard>
      </div>
    </div>
  );
}
