"use client";

import dynamic from "next/dynamic";

const SharkBackground = dynamic(() => import("@/components/SharkBackground"), {
  ssr: false,
});

export default SharkBackground;
