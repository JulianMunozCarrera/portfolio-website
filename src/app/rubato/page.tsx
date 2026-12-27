import type { Metadata } from "next";
import Link from "next/link";
import { RubatoProject } from "@/components/projects";
import { me } from "@/config/portfolio";

const description = "You play guitar. The drums and bass follow you.";

export const metadata: Metadata = {
  title: "Rubato",
  description,
  openGraph: { title: "Rubato", description, type: "website", url: "/rubato" },
};

export default function RubatoPage() {
  return (
    <main className="rubato-page">
      <h1 className="for-readers">Rubato by {me.name}</h1>
      <RubatoProject />
      <p className="back">
        Made by {me.name}. <Link href="/">See everything else</Link>
      </p>
    </main>
  );
}
