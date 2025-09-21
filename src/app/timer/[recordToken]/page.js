"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Head from "next/head";

export default function TimerPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { recordToken } = useParams();
  const token = recordToken;
  const [timeLeft, setTimeLeft] = useState(10 * 60);

  useEffect(() => {
    if (timeLeft <= 0) {
      router.push(`/result-generator/${token}`);
      return;
    }
    const interval = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(interval);
  }, [timeLeft, router, token]);

  const minutes = Math.floor(timeLeft / 60)
    .toString()
    .padStart(2, "0")
    .split("");
  const seconds = (timeLeft % 60).toString().padStart(2, "0").split("");

  const numberBoxStyle = {
    backdropFilter: "blur(15px)",
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    padding: "20px 25px",
    borderRadius: "12px",
    boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
    display: "inline-block",
    margin: "0 5px",
    minWidth: "60px",
    textAlign: "center",
  };

  const colonStyle = {
    fontFamily: "'Share Tech Mono', monospace",
    fontSize: "5rem",
    color: "#444",
    margin: "0 5px",
    lineHeight: 1,
  };

  return (
    <>
      <Head>
        <title>Timer</title>
        <link
          href="https://fonts.googleapis.com/css2?family=Share+Tech+Mono&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@500&display=swap"
          rel="stylesheet"
        />
      </Head>

      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",

          justifyContent: "flex-start",
          paddingTop: "150px",
          background:
            "linear-gradient(135deg, #ffd8d8, #ffe8b3, #c3f0ca, #cbe7ff)",
          backgroundSize: "400% 400%",
          animation: "gradientMove 20s ease infinite",
          color: "#333",
        }}
      >
        <style>{`
          @keyframes gradientMove {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
        `}</style>

        <h2
          style={{
            marginBottom: "40px",
            fontSize: "1.5rem",
            fontFamily: "'Vazirmatn', sans-serif",
            fontWeight: 500,
            color: "#555",
            textShadow: "1px 1px 4px rgba(255,255,255,0.7)",
            textAlign: "center",
            lineHeight: 1.4,
          }}
        >
          لطفاً منتظر بمانید
          <br />
          تا گزارش شما آماده شود
        </h2>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            flexDirection: "row-reverse",
          }}
        >
          {/* Minutes */}
          {minutes.map((num, idx) => (
            <div key={idx} style={numberBoxStyle}>
              <span
                style={{
                  fontFamily: "'Share Tech Mono', monospace",
                  fontSize: "5rem",
                  color: "#444",
                }}
              >
                {num}
              </span>
            </div>
          ))}

          {/* Colon */}
          <div style={colonStyle}>:</div>

          {/* Seconds */}
          {seconds.map((num, idx) => (
            <div key={idx} style={numberBoxStyle}>
              <span
                style={{
                  fontFamily: "'Share Tech Mono', monospace",
                  fontSize: "5rem",
                  color: "#444",
                }}
              >
                {num}
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
