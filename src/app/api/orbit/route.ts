import { NextResponse } from "next/server";

import { generateOrbitPlan, validateOrbitRequest } from "@/lib/orbit-engine";
import type { OrbitRequest } from "@/lib/orbit-types";

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<OrbitRequest>;
  const validated = validateOrbitRequest(body);

  if ("error" in validated) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  return NextResponse.json(generateOrbitPlan(validated.request));
}
