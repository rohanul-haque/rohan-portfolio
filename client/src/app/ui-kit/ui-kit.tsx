"use client";

import { ConfirmDelete } from "@/components/dashboard/confirm-delete";
import { EditorDialog } from "@/components/dashboard/editor-dialog";
import { FileUploader } from "@/components/dashboard/file-uploader";
import { ImageUploader } from "@/components/dashboard/image-uploader";
import { LinesTextarea } from "@/components/dashboard/lines-textarea";
import { SearchInput } from "@/components/dashboard/search-input";
import { SectionVisibilitySwitch } from "@/components/dashboard/section-visibility-switch";
import { StatusTabs } from "@/components/dashboard/status-tabs";
import { TagInput } from "@/components/dashboard/tag-input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import ImageCard from "@/components/ui/image-card";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import Marquee from "@/components/ui/marquee";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatDate } from "@/lib/utils";
import type { MediaRef } from "@rohan/shared";
import { Search } from "lucide-react";
import { useTheme } from "next-themes";
import * as React from "react";
import { useForm } from "react-hook-form";
import { Bar, BarChart, XAxis } from "recharts";

const chartConfig = {
  views: { label: "Views", color: "var(--chart-1)" },
} satisfies ChartConfig;
const chartData = [
  { day: "Mon", views: 120 },
  { day: "Tue", views: 200 },
  { day: "Wed", views: 150 },
  { day: "Thu", views: 280 },
];

function Block({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl">{title}</h2>
      <div className="flex flex-wrap items-start gap-4">{children}</div>
    </section>
  );
}

export function UiKit() {
  const { resolvedTheme, setTheme } = useTheme();
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const form = useForm<{ name: string }>({ defaultValues: { name: "" } });
  const [image, setImage] = React.useState<MediaRef | null>(null);
  const [cv, setCv] = React.useState("");
  const [tags, setTags] = React.useState<string[]>(["next.js", "mongodb"]);
  const [lines, setLines] = React.useState<string[]>([
    "First line",
    "Second line",
  ]);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [editorOpen, setEditorOpen] = React.useState(false);

  return (
    <TooltipProvider>
      <main className="mx-auto flex max-w-5xl flex-col gap-10 p-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-3xl">UI kit (dev only)</h1>
          <Button
            variant="neutral"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
          >
            Toggle theme
          </Button>
        </div>

        <Block title="button / badge / toggle / toggle-group">
          <Button>Default</Button>
          <Button variant="noShadow">No shadow</Button>
          <Button variant="neutral">Neutral</Button>
          <Button variant="reverse">Reverse</Button>
          <Badge>Badge</Badge>
          <Toggle aria-label="Toggle">Toggle</Toggle>
          <ToggleGroup>
            <ToggleGroupItem value="a">A</ToggleGroupItem>
            <ToggleGroupItem value="b">B</ToggleGroupItem>
          </ToggleGroup>
        </Block>

        <Block title="card / image-card / avatar">
          <Card className="w-72">
            <CardHeader>
              <CardTitle>Card title</CardTitle>
              <CardDescription>Card description</CardDescription>
            </CardHeader>
            <CardContent>Card content</CardContent>
          </Card>
          <ImageCard
            imageUrl="https://placehold.co/400x300"
            caption="Image card"
          />
          <Avatar>
            <AvatarFallback>RR</AvatarFallback>
          </Avatar>
        </Block>

        <Block title="alert / empty / skeleton / spinner / progress">
          <Alert className="w-80">
            <AlertTitle>Heads up</AlertTitle>
            <AlertDescription>Alert description.</AlertDescription>
          </Alert>
          <Empty className="w-72">
            <EmptyHeader>
              <EmptyTitle>No projects match this filter</EmptyTitle>
              <EmptyDescription>Try another category.</EmptyDescription>
            </EmptyHeader>
          </Empty>
          <Skeleton className="h-10 w-40" />
          <Spinner />
          <Progress value={60} className="w-60" />
        </Block>

        <Block title="form controls">
          <Field className="w-64">
            <FieldLabel htmlFor="kit-input">Input</FieldLabel>
            <Input id="kit-input" placeholder="Type…" />
            <FieldDescription>Helper text</FieldDescription>
          </Field>
          <InputGroup className="w-64">
            <InputGroupAddon>
              <Search />
            </InputGroupAddon>
            <InputGroupInput placeholder="Search" />
          </InputGroup>
          <Textarea className="w-64" placeholder="Textarea" />
          <div className="flex items-center gap-2">
            <Checkbox id="kit-check" />
            <Label htmlFor="kit-check">Checkbox</Label>
          </div>
          <Switch aria-label="Switch" />
          <NativeSelect>
            <NativeSelectOption value="a">Native A</NativeSelectOption>
            <NativeSelectOption value="b">Native B</NativeSelectOption>
          </NativeSelect>
          <Select defaultValue="a">
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="a">Select A</SelectItem>
              <SelectItem value="b">Select B</SelectItem>
            </SelectContent>
          </Select>
          <Form {...form}>
            <form
              className="w-64"
              onSubmit={form.handleSubmit(() => undefined)}
            >
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Form field</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </Block>

        <Block title="date-picker (popover + calendar)">
          <Popover>
            <PopoverTrigger render={<Button variant="neutral" />}>
              {date ? formatDate(date) : "Pick a date"}
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar mode="single" selected={date} onSelect={setDate} />
            </PopoverContent>
          </Popover>
        </Block>

        <Block title="tabs / accordion / collapsible">
          <Tabs defaultValue="one" className="w-72">
            <TabsList>
              <TabsTrigger value="one">One</TabsTrigger>
              <TabsTrigger value="two">Two</TabsTrigger>
            </TabsList>
            <TabsContent value="one">First tab</TabsContent>
            <TabsContent value="two">Second tab</TabsContent>
          </Tabs>
          <Accordion className="w-72">
            <AccordionItem value="a">
              <AccordionTrigger>Accordion</AccordionTrigger>
              <AccordionContent>Accordion content</AccordionContent>
            </AccordionItem>
          </Accordion>
          <Collapsible className="w-72">
            <CollapsibleTrigger render={<Button variant="neutral" />}>
              Collapsible
            </CollapsibleTrigger>
            <CollapsibleContent>Hidden content</CollapsibleContent>
          </Collapsible>
        </Block>

        <Block title="overlays">
          <Dialog>
            <DialogTrigger render={<Button />}>Dialog</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Dialog</DialogTitle>
                <DialogDescription>Dialog description.</DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
          <AlertDialog>
            <AlertDialogTrigger render={<Button variant="neutral" />}>
              Alert dialog
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this?</AlertDialogTitle>
                <AlertDialogDescription>
                  This cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction>Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Sheet>
            <SheetTrigger render={<Button variant="neutral" />}>
              Sheet
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Sheet</SheetTitle>
                <SheetDescription>Sheet description.</SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="neutral" />}>
              Dropdown
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Item one</DropdownMenuItem>
              <DropdownMenuItem>Item two</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Tooltip>
            <TooltipTrigger render={<Button variant="neutral" />}>
              Tooltip
            </TooltipTrigger>
            <TooltipContent>Tooltip text</TooltipContent>
          </Tooltip>
          <Button
            variant="neutral"
            onClick={() =>
              toast.add({ title: "Message sent!", description: "Toast works." })
            }
          >
            Toast
          </Button>
        </Block>

        <Block title="navigation / breadcrumb / pagination">
          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuLink href="#">Home</NavigationMenuLink>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuLink href="#">Blog</NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#">Home</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Blog</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious href="#" />
              </PaginationItem>
              <PaginationItem>
                <PaginationLink href="#" isActive>
                  1
                </PaginationLink>
              </PaginationItem>
              <PaginationItem>
                <PaginationNext href="#" />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </Block>

        <Block title="table / scroll-area / marquee">
          <Table className="w-96">
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>First post</TableCell>
                <TableCell>
                  <Badge>published</Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
          <ScrollArea className="h-24 w-60 rounded-base border-2 border-border p-3">
            {Array.from({ length: 12 }, (_, i) => (
              <p key={i}>Scrollable line {i + 1}</p>
            ))}
          </ScrollArea>
          <div className="w-full">
            <Marquee items={["Next.js", "React", "Node.js", "MongoDB"]} />
          </div>
        </Block>

        <Block title="chart">
          <ChartContainer config={chartConfig} className="h-48 w-full max-w-md">
            <BarChart data={chartData}>
              <XAxis dataKey="day" />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="views" fill="var(--color-views)" />
            </BarChart>
          </ChartContainer>
        </Block>

        <Block title="dashboard pieces (FD-04)">
          <React.Suspense>
            <div className="flex w-full flex-wrap items-center gap-4">
              <StatusTabs
                items={[
                  { value: "all", label: "All" },
                  { value: "published", label: "Published" },
                  { value: "draft", label: "Draft" },
                ]}
                counts={{ all: 12, published: 10, draft: 2 }}
              />
              <SearchInput placeholder="Search projects" className="w-64" />
              <SectionVisibilitySwitch sectionKey="projects" />
            </div>
          </React.Suspense>
          <div className="w-72">
            <ImageUploader
              value={image}
              onChange={setImage}
              folder="hero"
              hint="Public Hero Card"
            />
          </div>
          <div className="w-80">
            <FileUploader value={cv} onChange={setCv} />
          </div>
          <div className="w-72">
            <TagInput value={tags} onChange={setTags} max={8} />
          </div>
          <div className="w-72">
            <LinesTextarea value={lines} onChange={setLines} />
          </div>
          <Button variant="neutral" onClick={() => setConfirmOpen(true)}>
            Confirm delete
          </Button>
          <ConfirmDelete
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            itemName="this project"
            onConfirm={() => toast.add({ title: "Deleted" })}
          />
          <Button onClick={() => setEditorOpen(true)}>Editor dialog</Button>
          <EditorDialog
            open={editorOpen}
            onOpenChange={setEditorOpen}
            icon={Search}
            title="Edit Project"
            subtitle="Dirty guard asks before closing with changes."
            dirty={tags.length !== 2}
            onSave={() => setEditorOpen(false)}
          >
            <TagInput value={tags} onChange={setTags} />
          </EditorDialog>
        </Block>

        <Block title="sidebar (menu inside a contained box)">
          <div className="relative h-64 w-72 overflow-hidden rounded-base border-2 border-border [transform:translateZ(0)]">
            <SidebarProvider className="min-h-0">
              <Sidebar collapsible="none">
                <SidebarContent>
                  <SidebarGroup>
                    <SidebarMenu>
                      <SidebarMenuItem>
                        <SidebarMenuButton isActive>Overview</SidebarMenuButton>
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                        <SidebarMenuButton>Messages</SidebarMenuButton>
                      </SidebarMenuItem>
                    </SidebarMenu>
                  </SidebarGroup>
                </SidebarContent>
              </Sidebar>
            </SidebarProvider>
          </div>
        </Block>
      </main>
    </TooltipProvider>
  );
}
