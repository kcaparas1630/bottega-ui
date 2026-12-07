import {
  Accordion,
  AccordionItem,
  Breadcrumb,
  Breadcrumbs,
  Button,
  Carousel,
  CarouselSlide,
  Checkbox,
  CheckboxGroup,
  CodeBlock,
  Combobox,
  Confirm,
  Dialog,
  DialogClose,
  Field,
  List,
  Menu,
  MenuGroup,
  MenuItem,
  MenuSeparator,
  Pager,
  Popover,
  PopoverClose,
  ListRow,
  Radio,
  RadioGroup,
  Select,
  Sheet,
  Stepper,
  Switch,
  Table,
  TableBody,
  TableFooter,
  TableRow,
  Tabs,
  Textarea,
  TextInput,
  ToastProvider,
  Tooltip,
} from "bottega-ui";
import { highlightCode } from "bottega-ui/highlight";

export default async function Page() {
  const code = "const total = 1;";
  const colouredLines = await highlightCode(code, "typescript");

  return (
    <ToastProvider>
      <main>
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb render={<a href="/orders" />}>Orders</Breadcrumb>
          <Breadcrumb current>Order #2041</Breadcrumb>
        </Breadcrumbs>
        <Button>Save</Button>
        <Button variant="link">Resend code</Button>
        <Button render={<a href="/orders" />}>Your orders</Button>
        <Carousel label="Photos">
          <CarouselSlide label="Front">Front</CarouselSlide>
          <CarouselSlide label="Back">Back</CarouselSlide>
        </Carousel>
        <Checkbox label="Gift wrap" />
        <CheckboxGroup legend="Extras">
          <Checkbox label="Card" value="card" />
        </CheckboxGroup>
        <Field label="Name">
          <TextInput />
        </Field>
        <Field label="Note">
          <Textarea />
        </Field>
        <Field label="City">
          <Select options={[{ value: "madrid", label: "Madrid" }]} />
        </Field>
        <Field label="Country">
          <Combobox options={[{ value: "pt", label: "Portugal" }]} />
        </Field>
        <List label="Addresses" empty="None">
          <ListRow title="12 Calle Mayor" />
        </List>
        <RadioGroup legend="Delivery">
          <Radio value="post" label="Post" />
        </RadioGroup>
        <Stepper label="Checkout" steps={["Cart", "Pay"]} current={0} />
        <Switch label="Updates" />
        <Sheet trigger={<Button>Menu</Button>} title="Menu">
          <p>Links</p>
        </Sheet>
        <Dialog
          trigger={<Button>Rename</Button>}
          title="Rename"
          actions={<DialogClose render={<Button>Cancel</Button>} />}
        >
          <p>Body</p>
        </Dialog>
        <Confirm
          trigger={<Button>Delete</Button>}
          title="Delete this address?"
          cancel={<Button>Cancel</Button>}
          confirm={<Button variant="destructive">Delete address</Button>}
        />
        <Tabs
          label="About"
          tabs={[{ value: "a", label: "A", panel: <p>A</p> }]}
        />
        <Accordion>
          <AccordionItem value="delivery" title="Delivery">
            Two to four working days.
          </AccordionItem>
        </Accordion>
        <CodeBlock
          code={code}
          language="typescript"
          colouredLines={colouredLines}
          lineNumbers
        />
        <Table
          caption="Orders"
          columns={[
            { id: "order", label: "Order" },
            { id: "total", label: "Total", numeric: true },
          ]}
        >
          <TableBody>
            <TableRow cells={{ order: "#1042", total: "€84.00" }} />
          </TableBody>
          <TableFooter>
            <TableRow cells={{ order: "Total", total: "€84.00" }} />
          </TableFooter>
        </Table>
        <p>
          Fee
          <Tooltip title="Fee">Free above €50.</Tooltip>
        </p>
        <Popover trigger={<Button>Share</Button>} title="Share this order">
          <Button>Copy link</Button>
          <PopoverClose render={<Button>Cancel</Button>} />
        </Popover>
        <Menu trigger={<Button>Order #2041</Button>} label="Order actions">
          <MenuGroup label="Order">
            <MenuItem>Duplicate order</MenuItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuItem destructive>Cancel order</MenuItem>
        </Menu>
        <Pager
          previous={{ title: "Getting started", href: "/start" }}
          next={{ title: "Button", render: <a href="/button" /> }}
        />
      </main>
    </ToastProvider>
  );
}
