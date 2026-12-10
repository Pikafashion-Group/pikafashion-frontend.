import { PageMeta } from "@/components/shared/page-meta";
import SignIn from "./index";

export default function SignInPage() {
  return (
    <>
      <PageMeta
        title="PikaGestión | Pikafashion Group S.A.S."
        description="Gestión de Pikafashion Group S.A.S."
      />
      <SignIn />
    </>
  );
}
