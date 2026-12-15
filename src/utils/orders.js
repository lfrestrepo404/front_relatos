// Reglas de pedidos (RF-11/12). Supuestos pendientes de confirmar con el negocio:
// se puede solicitar cancelación mientras el pedido no se haya enviado y tenga
// libros físicos (el acceso a los digitales se habilita al pagar, no se cancela).
export const CANCELLABLE_STATUSES = ['paid', 'preparing']

export const hasPhysicalItems = (order) =>
  order.items.some((item) => item.format === 'fisico')

export const canRequestCancellation = (order) =>
  CANCELLABLE_STATUSES.includes(order.status) && hasPhysicalItems(order)

// Siguiente estado en el flujo de atención (RF-12). Un pedido solo digital
// pasa directo de pagado a entregado (el acceso se habilita al pagar).
export const nextStatus = (order) => {
  if (order.status === 'paid') return hasPhysicalItems(order) ? 'preparing' : 'delivered'
  if (order.status === 'preparing') return 'shipped'
  if (order.status === 'shipped') return 'delivered'
  return null
}

// El personal puede cancelar un pedido físico que aún no se envió
export const canCancelByStore = (order) =>
  ['paid', 'preparing'].includes(order.status) && hasPhysicalItems(order)
