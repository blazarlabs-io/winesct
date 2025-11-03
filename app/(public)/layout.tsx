import { ReactNode } from "react";
import { PublicNav } from "@/components/shared/PublicNav";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PublicNav />
      {children}
    </>
  );
}
