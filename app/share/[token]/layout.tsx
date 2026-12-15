import { Logo } from "@/components/ui/logo";

export default function SharedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      {/* <header className="py-4 px-4 flex justify-center">
        <Logo size="sm" />
      </header> */}
      <main className="max-w-2xl mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
