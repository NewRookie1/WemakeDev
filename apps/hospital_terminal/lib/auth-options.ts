import { createAuthOptions } from "@swasthara/core";
import type { NextAuthOptions } from "next-auth";

// Terminal auth: lab/clinic/hospital gating (see core factory).
// NOTE: this app keeps its own node_modules copy of next-auth while core
// resolves the hoisted root copy (same version, duplicate type identities),
// so adapt once here instead of touching every getServerSession call site.
export const authOptions: NextAuthOptions = createAuthOptions({
  facilityGating: true,
}) as unknown as NextAuthOptions;
