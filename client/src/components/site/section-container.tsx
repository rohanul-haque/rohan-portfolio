import { cn } from "@/lib/utils";

type SectionContainerProps = {
  id: string;
  children: React.ReactNode;
  className?: string;
};

export function SectionContainer({ id, children, className }: SectionContainerProps) {
  return (
    <section id={id} className={cn("mx-auto max-w-[1200px] scroll-mt-20 px-4 md:px-6 py-16 md:py-24", className)}>
      {children}
    </section>
  );
}
