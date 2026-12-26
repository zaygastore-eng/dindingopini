import React from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { DocumentaryArchive } from "@/components/DocumentaryArchive";
import { PublicOpinionSection } from "@/components/PublicOpinionSection";
import { EditorialFooter } from "@/components/EditorialFooter";
import { DOCUMENTARY_EVENTS } from "@/data/documentaryData";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#0A0A0A] text-white">
      <SiteHeader />
      <main className="flex-1">
        <DocumentaryArchive events={DOCUMENTARY_EVENTS} />
        <PublicOpinionSection />
      </main>
      <EditorialFooter />
    </div>
  );
}
