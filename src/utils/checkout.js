// Validaciones y formato del checkout. Los errores devuelven claves i18n.

export const digitsOnly = (value) => value.replace(/\D/g, '')

// "4242424242424242" -> "4242 4242 4242 4242"
export const formatCardNumber = (value) =>
  digitsOnly(value)
    .slice(0, 19)
    .replace(/(.{4})/g, '$1 ')
    .trim()

// "1228" -> "12/28"
export const formatExpiry = (value) => {
  const digits = digitsOnly(value).slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

// Algoritmo de Luhn: detecta errores de digitación en el número de tarjeta
const passesLuhn = (number) => {
  let sum = 0
  for (let i = 0; i < number.length; i++) {
    let digit = Number(number[number.length - 1 - i])
    if (i % 2 === 1) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
  }
  return sum % 10 === 0
}

const isExpired = (expiry) => {
  const [month, year] = expiry.split('/').map(Number)
  const now = new Date()
  const currentYear = now.getFullYear() % 100
  return year < currentYear || (year === currentYear && month < now.getMonth() + 1)
}

const PHONE_REGEX = /^\+?[\d\s-]{7,18}$/

export const validateShipping = (form) => {
  const errors = {}
  ;['fullName', 'country', 'city', 'address'].forEach((field) => {
    if (!form[field].trim()) errors[field] = 'checkout.errors.required'
  })
  if (!form.phone.trim()) errors.phone = 'checkout.errors.required'
  else if (!PHONE_REGEX.test(form.phone.trim()))
    errors.phone = 'checkout.errors.phoneInvalid'
  return errors
}

export const validateCard = (card) => {
  const errors = {}
  const number = digitsOnly(card.number)
  if (!number) errors.number = 'checkout.errors.required'
  else if (number.length < 13 || !passesLuhn(number))
    errors.number = 'checkout.errors.cardNumber'

  if (!card.holder.trim()) errors.holder = 'checkout.errors.required'

  if (!card.expiry) errors.expiry = 'checkout.errors.required'
  else if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expiry))
    errors.expiry = 'checkout.errors.expiryInvalid'
  else if (isExpired(card.expiry)) errors.expiry = 'checkout.errors.expiryPast'

  if (!card.cvv) errors.cvv = 'checkout.errors.required'
  else if (!/^\d{3,4}$/.test(card.cvv)) errors.cvv = 'checkout.errors.cvvInvalid'
  return errors
}
