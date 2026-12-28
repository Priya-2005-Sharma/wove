export const MIN_PASSWORD_LENGTH = 8

/*
  What is wrong with an answer, in words for the person, or '' if it is fine.
  These are only quick checks to help while typing. Once there are real
  accounts, the server has to check everything again.
*/
export function checkEmail(email) {
  if (!email) return 'Your email goes here.'
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
    ? ''
    : 'That address is missing something, like name@mail.com.'
}

export function checkPassword(password) {
  return password.length < MIN_PASSWORD_LENGTH
    ? `At least ${MIN_PASSWORD_LENGTH} characters.`
    : ''
}
