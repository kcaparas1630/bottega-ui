import { Breadcrumb, Breadcrumbs } from "../index";

export function DeliveryAddress({ name }: { name?: string | undefined }) {
  return (
    <Breadcrumbs name={name}>
      <Breadcrumb href="/">Home</Breadcrumb>
      <Breadcrumb href="/orders">Orders</Breadcrumb>
      <Breadcrumb href="/orders/2041">Order #2041</Breadcrumb>
      <Breadcrumb current>Delivery address</Breadcrumb>
    </Breadcrumbs>
  );
}
