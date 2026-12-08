import type { Metadata } from "next";
import { BlueprintWizard } from "@/components/blueprint/wizard";

export const metadata: Metadata = {
  title: "Build your project blueprint",
  description: "Answer a few questions and get an instant timeline, team, tech stack and budget range for your project.",
};

export default function BlueprintPage() {
  return <BlueprintWizard />;
}
