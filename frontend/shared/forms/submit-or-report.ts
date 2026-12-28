import { CHECK_CONNECTION } from "../loading/load-messages.ts";
import { detailFromUnknown } from "../api/api-error.ts";

export async function submitOrReport(
  save: () => Promise<unknown>,
  onSaved: () => void | Promise<void>,
  onError: (message: string) => void,
): Promise<void> {
  try {
    await save();
    await onSaved();
  } catch (error: unknown) {
    onError(detailFromUnknown(error, CHECK_CONNECTION));
  }
}
