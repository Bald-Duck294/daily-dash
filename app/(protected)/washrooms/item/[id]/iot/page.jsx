"use client";

import React from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useCompanyId } from "@/providers/CompanyProvider";
import WashroomIotDashboardV2 from "@/features/iotDevices/components/WashroomIotDashboardV2";

export default function WashroomIotDashboardPage() {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const { companyId: providerCompanyId } = useCompanyId();

  const companyId = searchParams.get("companyId") || providerCompanyId;

  return <WashroomIotDashboardV2 companyId={companyId} locationId={id} />;
}
