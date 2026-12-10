import { Field, FieldLabel } from "@/components/ui/field";
import { FileInput } from "@/components/ui/file-input";

export default function DefaultFileInput() {
  return (
    <Field>
      <FieldLabel>Subir archivo</FieldLabel>
      <FileInput />
    </Field>
  );
}
