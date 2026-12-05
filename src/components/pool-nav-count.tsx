"use client";

import { useEffect, useState } from "react";
import { POOLS_UPDATED_EVENT, readCreatedPools } from "@/lib/pool-storage";

export function PoolNavCount() {
  const [count, setCount] = useState(2);
  useEffect(() => {
    const refresh = () => setCount(2 + readCreatedPools().length);
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener(POOLS_UPDATED_EVENT, refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(POOLS_UPDATED_EVENT, refresh);
    };
  }, []);
  return <span className="nav-count">{count}</span>;
}
