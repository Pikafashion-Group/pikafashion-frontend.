import { PageMeta } from "@/components/shared/page-meta";
import Error404 from "./index";

export default function Error404Page() {
  return (
    <div>
      <PageMeta
        title="PikaGestión | Pikafashion Group S.A.S."
        description="Gestión de Pikafashion Group S.A.S."
      />
      <Error404 />
    </div>
  );
}
