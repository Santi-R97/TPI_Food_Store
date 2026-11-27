import { useQuery } from '@tanstack/react-query'

import { obtenerResumenPedidos } from '../api/pedidos'


// ---------------------------------------------
// CONSULTAR INDICADORES ADMINISTRATIVOS
// ---------------------------------------------

export function useResumenPedidos() {
  return useQuery({
    queryKey: ['resumen-pedidos'],
    queryFn: obtenerResumenPedidos,
    refetchOnMount: 'always',
  })
}