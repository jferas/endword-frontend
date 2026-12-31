"use client";

import Link from "next/link";
import { useAdminToken } from "@/lib/admin-api";

export default function AdminLink() {
  const token = useAdminToken();
  return token ? <Link href="/admin">Admin</Link> : null;
}
