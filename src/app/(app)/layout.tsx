import { AppSchil } from "@/components/shell/app-schil";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return <AppSchil>{children}</AppSchil>;
}
