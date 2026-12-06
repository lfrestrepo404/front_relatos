// Minúsculas y sin tildes, para buscar "garcia" y encontrar "García"
export const normalize = (text) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
