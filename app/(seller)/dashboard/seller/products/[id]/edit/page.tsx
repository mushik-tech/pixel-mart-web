import { EditProductForm } from "@/components/dashboard/edit-product-form"

export default async function SellerEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  return <EditProductForm productId={id} />
}
