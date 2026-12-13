"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Eye, NotebookPen, Pencil, Pin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { PostDialog } from "@/components/dashboard/blog/post-dialog";
import { POSTS_PAGE_SIZE, POSTS_QUERY_KEY, SOURCE_LABELS, type AdminPost, type AdminPostsMeta, type AdminPostsPage } from "@/components/dashboard/blog/types";
import { SearchInput } from "@/components/dashboard/search-input";
import { SectionVisibilitySwitch } from "@/components/dashboard/section-visibility-switch";
import { StatusTabs } from "@/components/dashboard/status-tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { adminApi, adminApiWithMeta, AdminApiError } from "@/lib/admin-api";
import { cn } from "@/lib/utils";

const CHIP = "rounded-base border border-border px-2 py-0.5 text-xs font-bold text-main-foreground";
const TH = "h-auto px-3 py-2.5 text-xs font-bold uppercase text-main-foreground";
const SOURCE_COLORS = { original: "bg-accent-yellow", linkedin: "bg-main", facebook: "bg-accent-pink" } as const;

const TAB_ITEMS = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "featured", label: "Featured" },
  { value: "draft", label: "Drafts" },
];

export function PostsTable() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const status = searchParams.get("status") ?? "all";
  const q = searchParams.get("q") ?? "";

  const { data, error, isPending } = useQuery({
    queryKey: [...POSTS_QUERY_KEY, status, q],
    queryFn: () => {
      const params = new URLSearchParams({ status, limit: String(POSTS_PAGE_SIZE) });
      if (q) params.set("q", q);
      return adminApiWithMeta<AdminPost[], AdminPostsMeta>(`/posts?${params.toString()}`).then(({ data: items, meta }): AdminPostsPage => ({ items, meta }));
    },
    placeholderData: (prev) => prev,
  });
  const items = data?.items ?? [];

  const togglePin = useMutation({
    mutationFn: ({ post, featured }: { post: AdminPost; featured: boolean }) => adminApi<AdminPost>(`/posts/${post._id}`, { method: "PUT", body: { featured } }),
    onMutate: async ({ post, featured }) => {
      await queryClient.cancelQueries({ queryKey: POSTS_QUERY_KEY });
      const previous = queryClient.getQueriesData<AdminPostsPage>({ queryKey: POSTS_QUERY_KEY });
      queryClient.setQueriesData<AdminPostsPage>({ queryKey: POSTS_QUERY_KEY }, (page) =>
        page ? { items: page.items.map((p) => (p._id === post._id ? { ...p, featured } : p)), meta: { ...page.meta, counts: { ...page.meta.counts, featured: page.meta.counts.featured + (featured ? 1 : -1) } } } : page,
      );
      return { previous };
    },
    onError: (err, _vars, ctx) => {
      ctx?.previous.forEach(([key, value]) => queryClient.setQueryData(key, value));
      toast.add({ type: "error", title: "Could not update pin", description: err.message });
    },
    onSettled: () => void queryClient.invalidateQueries({ queryKey: POSTS_QUERY_KEY }),
  });

  const dialogTarget = searchParams.get("new") === "1" ? "new" : searchParams.get("edit");
  const closeDialog = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("new");
    params.delete("edit");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [router, pathname, searchParams]);

  /** The write/edit dialog lives in the URL: `?new=1` / `?edit=<id>`. */
  const openDialog = (key: "new" | "edit", value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("new");
    params.delete("edit");
    params.set(key, value);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-[28px]/8 tracking-[-0.5px] md:text-[40px]/[46px] md:tracking-[-1px]">Blog Posts</h1>
            <SectionVisibilitySwitch sectionKey="blog" show="chip" chipLabel="Section Visible" />
          </div>
          <p className="mt-1 text-base text-muted-foreground">Write, edit, and manage technical articles displayed on your Home &amp; Blog pages.</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <SectionVisibilitySwitch sectionKey="blog" show="control" />
          <Button type="button" className="h-11 bg-accent-yellow px-4" onClick={() => openDialog("new", "1")}>
            <NotebookPen aria-hidden="true" />
            Write New Post
          </Button>
          {/* Every post save is already live, so Stitch's "Publish Changes" opens the public blog instead. */}
          <Button className="h-11 px-6" render={<Link href="/blog" target="_blank" />}>
            <ExternalLink aria-hidden="true" />
            View Blog
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusTabs pills items={TAB_ITEMS} counts={data?.meta.counts} />
        <SearchInput placeholder="Search blog posts..." className="min-w-60 bg-secondary-background sm:w-72" />
      </div>

      {error && !data ? (
        <Alert variant="destructive">
          <AlertDescription className="text-white">{error instanceof AdminApiError ? error.message : "Could not load posts."}</AlertDescription>
        </Alert>
      ) : isPending ? (
        <Skeleton className="h-72 w-full" aria-busy="true" />
      ) : items.length === 0 ? (
        <p className="rounded-base border-2 border-dashed border-border bg-secondary-background p-10 text-center text-sm font-bold text-muted-foreground">
          {q || status !== "all" ? "No posts match this filter." : "No posts yet. Use “Write New Post” to publish the first one."}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-base border-2 border-border bg-secondary-background shadow-shadow">
          <Table className="min-w-190">
            <TableHeader className="border-b-2 border-border bg-main">
              <TableRow className="hover:bg-main">
                <TableHead className={TH}>Post</TableHead>
                <TableHead className={TH}>Source &amp; Time</TableHead>
                <TableHead className={TH}>Views</TableHead>
                <TableHead className={TH}>Pin</TableHead>
                <TableHead className={TH}>Status</TableHead>
                <TableHead className={cn(TH, "text-right")}>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((post) => {
                const published = post.status === "published";
                return (
                  <TableRow key={post._id} className="bg-secondary-background">
                    <TableCell className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded-base border-2 border-border bg-background">
                          {post.coverImage ? <Image src={post.coverImage.url} alt="" fill unoptimized sizes="56px" className="object-cover" /> : null}
                        </div>
                        <div className="min-w-0">
                          <div className="font-heading text-base font-bold">{post.title}</div>
                          <div className="font-mono text-xs text-muted-foreground">/blog/{post.slug}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-3 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        <span className={cn(CHIP, SOURCE_COLORS[post.source])}>{SOURCE_LABELS[post.source]}</span>
                        <span className="font-mono text-xs text-muted-foreground">{post.readingTime} min read</span>
                      </div>
                    </TableCell>
                    <TableCell className="px-3 py-3 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums">
                        <Eye aria-hidden="true" className="size-4" />
                        {post.views.toLocaleString("en-US")}
                      </span>
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      <Button
                        type="button"
                        size="icon-lg"
                        variant={post.featured ? "default" : "neutral"}
                        className={cn(post.featured ? "bg-accent-yellow text-main-foreground" : "bg-background")}
                        aria-pressed={post.featured}
                        aria-label={`${post.featured ? "Unpin" : "Pin"} ${post.title}`}
                        onClick={() => togglePin.mutate({ post, featured: !post.featured })}
                      >
                        <Pin aria-hidden="true" />
                      </Button>
                    </TableCell>
                    <TableCell className="px-3 py-3 whitespace-nowrap">
                      <span className={cn(CHIP, published ? "bg-accent-green" : "bg-accent-yellow")}>{published ? "Published" : "Draft"}</span>
                    </TableCell>
                    <TableCell className="px-3 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button type="button" variant="neutral" className="h-11 bg-background px-2 text-xs" onClick={() => openDialog("edit", post._id)}>
                          <Pencil aria-hidden="true" className="size-4" />
                          Edit
                        </Button>
                        {published ? (
                          <Button variant="neutral" size="icon-lg" className="bg-background" aria-label={`Open ${post.title} on the site`} render={<Link href={`/blog/${post.slug}`} target="_blank" />}>
                            <ExternalLink aria-hidden="true" />
                          </Button>
                        ) : (
                          <Button variant="neutral" size="icon-lg" className="bg-background" disabled aria-label={`${post.title} is a draft and is not public yet`}>
                            <ExternalLink aria-hidden="true" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
      {data && data.meta.total > POSTS_PAGE_SIZE ? <p className="text-sm text-muted-foreground">Showing the first {POSTS_PAGE_SIZE} of {data.meta.total} posts.</p> : null}

      <PostDialog target={dialogTarget} onClose={closeDialog} />
    </div>
  );
}
