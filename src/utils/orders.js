// Reglas de pedidos (RF-11/12). Supuestos pendientes de confirmar con el negocio:
// se puede solicitar cancelación mientras el pedido no se haya enviado y tenga
// libros físicos (el acceso a los digitales se habilita al pagar, no se cancela).
export const CANCELLABLE_STATUSES = ['paid', 'preparing']

export const hasPhysicalItems = (order) =>
  order.items.some((item) => item.format === 'fisico')

export const canRequestCancellation = (order) =>
  CANCELLABLE_STATUSES.includes(order.status) && hasPhysicalItems(order)
