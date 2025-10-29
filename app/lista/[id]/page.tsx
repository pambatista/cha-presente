import { ListaPublicaClient } from './lista-publica-client'

export default async function ListaPublicaPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return <ListaPublicaClient userId={id} />
}
