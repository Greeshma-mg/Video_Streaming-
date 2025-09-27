"use client";

import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import axios from "axios";

interface VideoPlayerProps {
  id: string;
  userEmail?: string;
}

export default function VideoPlayer({ id, userEmail }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  const [playlistUrl, setPlaylistUrl] = useState<string | null>(null);
  const [pos, setPos] = useState({ top: 20, left: 20 });

  const displayEmail = userEmail || "greeshma@gmail.com";

  useEffect(() => {
      console.log("Fetching signed URL for video:", id);

    async function fetchSignedUrl() {
      try {
        const jwt = localStorage.getItem("JWT");
        const res = await axios.get(`http://localhost:4000/api/sign/${id}`, {
          headers: { Authorization: `Bearer ${jwt}` },
        });
        const token = res.data.token;
        setPlaylistUrl(`http://localhost:4000/api/video/${id}/playlist.m3u8?token=${token}`);
      } catch (err) {
        console.error("Failed to fetch signed playlist URL:", err);
      }
    }
    fetchSignedUrl();
  }, [id]);

  useEffect(() => {
    if (!videoRef.current || !playlistUrl) return;

    const video = videoRef.current;

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = playlistUrl;
      video.load();
    } else if (Hls.isSupported()) {
      const hls = new Hls({
        maxBufferLength: 30,
        maxMaxBufferLength: 60,
        backBufferLength: 20,
        startFragPrefetch: true,
        autoStartLoad: true,
        xhrSetup: (xhr) => xhr.setRequestHeader("Cache-Control", "no-cache"),
      });

      hls.on(Hls.Events.ERROR, (_evt, data) => {
        console.error("HLS.js error:", data);
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              hls.recoverMediaError();
              break;
            default:
              hls.destroy();
              break;
          }
        }
      });

      hls.loadSource(playlistUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => video.play().catch(() => console.warn("Autoplay blocked")));
      hlsRef.current = hls;
    }

    return () => {
      hlsRef.current?.destroy();
      hlsRef.current = null;
    };
  }, [playlistUrl]);

  // Analytics logger
  const logAnalytics = async (event: string) => {
    try {
      console.log("Logging analytics:", event, displayEmail);
      await axios.post("http://localhost:4000/api/analytics", {
        videoId: id,
        event,
        userEmail: displayEmail,
        timestamp: new Date(),
      });
    } catch (err) {
      console.error("Failed to log analytics:", err);
    }
  };

  // Attach analytics events
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handlers = {
      play: () => logAnalytics("play"),
      pause: () => logAnalytics("pause"),
      ended: () => logAnalytics("ended"),
    };

    video.addEventListener("play", handlers.play);
    video.addEventListener("pause", handlers.pause);
    video.addEventListener("ended", handlers.ended);

    return () => {
      video.removeEventListener("play", handlers.play);
      video.removeEventListener("pause", handlers.pause);
      video.removeEventListener("ended", handlers.ended);
    };
  }, [videoRef.current]);

  useEffect(() => {
    const interval = setInterval(() => {
      setPos({ top: Math.random() * 80, left: Math.random() * 80 });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ position: "relative", padding: "20px" }}>
      <h1>Playing video: {id}</h1>
      <div style={{ position: "relative" }}>
        <video
          ref={videoRef}
          controls
          muted
          autoPlay
          playsInline
          style={{ width: "100%", maxHeight: "500px", background: "#000" }}
        />
        {/* Watermark */}
        <div
          style={{
            position: "absolute",
            top: `${pos.top}%`,
            left: `${pos.left}%`,
            color: "rgba(255,255,255,0.6)",
            fontSize: "14px",
            pointerEvents: "none",
            userSelect: "none",
            fontWeight: "bold",
            textShadow: "1px 1px 2px #000",
          }}
        >
          {displayEmail}
        </div>
      </div>
    </div>
  );
}
