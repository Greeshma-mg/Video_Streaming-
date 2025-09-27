"use client";

import React, { use } from "react";
import VideoPlayer from "./VideoPlayer";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function Page({ params }: PageProps) {
  const { id } = use(params); 

  return (
    <div style={{ padding: "20px" }}>
      <h1>Video Player</h1>
      <VideoPlayer id={id} />
    </div>
  );
}
