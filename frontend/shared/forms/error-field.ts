export type ErrorFieldRule<Field extends string> = {
  matchedFields: readonly Field[];
  fallbackField: Field;
};

export const EXPIRY_ERROR_FIELD = "expiry";
export const FORM_ERROR_FIELD = "form";
export const NAME_ERROR_FIELD = "name";
export const EMAIL_ERROR_FIELD = "email";
export const PASSWORD_ERROR_FIELD = "password";

export const ASSET_ERROR_FIELDS: ErrorFieldRule<
  typeof EXPIRY_ERROR_FIELD | typeof FORM_ERROR_FIELD
> = {
  matchedFields: [EXPIRY_ERROR_FIELD],
  fallbackField: FORM_ERROR_FIELD,
};

export const OWNER_ERROR_FIELDS: ErrorFieldRule<
  | typeof NAME_ERROR_FIELD
  | typeof EMAIL_ERROR_FIELD
  | typeof PASSWORD_ERROR_FIELD
> = {
  matchedFields: [EMAIL_ERROR_FIELD, PASSWORD_ERROR_FIELD],
  fallbackField: NAME_ERROR_FIELD,
};

export function errorFieldFor<Field extends string>(
  submitError: string,
  { matchedFields, fallbackField }: ErrorFieldRule<Field>,
): readonly Field[] {
  const loweredError = submitError.toLowerCase();
  const matched = matchedFields.filter((field) => loweredError.includes(field));
  return matched.length > 0 ? matched : [fallbackField];
}
