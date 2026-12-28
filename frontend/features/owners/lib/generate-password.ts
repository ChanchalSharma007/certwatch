const PASSWORD_LENGTH = 12;
const PASSWORD_ALPHABET =
  "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

export function generatePassword(): string {
  const alphabetLength = PASSWORD_ALPHABET.length;
  const randomValues = new Uint32Array(PASSWORD_LENGTH);
  crypto.getRandomValues(randomValues);
  return Array.from(randomValues, (value) => {
    return PASSWORD_ALPHABET[value % alphabetLength];
  }).join("");
}
