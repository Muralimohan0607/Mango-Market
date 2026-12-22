import type { Metadata } from "next";
import { CropCareClient } from "@/components/crop-care/CropCareClient";

export const metadata: Metadata = {
  title: "Mango Diseases, Solutions & Treatment Liquids | Mango Market",
  description:
    "Identify common Indian mango diseases like Anthracnose, Powdery Mildew, and Bacterial Canker, compare organic and targeted spray plans, and buy treatment liquids online.",
};

export default function CropCarePage() {
  return <CropCareClient />;
}
