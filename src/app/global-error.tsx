"use client";

// Shown when the root layout itself fails, so it cannot rely on providers or global styles
export default function GlobalError() {
  return (
    <html lang="ar" dir="rtl">
      <body style={{ margin: 0, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "system-ui, sans-serif", background: "#f8fafc", color: "#123534", textAlign: "center", padding: 16 }}>
        <main>
          <h1>حصلت مشكلة مؤقتة</h1>
          <p>جرّب تحمّل الصفحة تاني بعد شوية.</p>
          <p dir="ltr">Something went wrong. Please try again shortly.</p>
          <button type="button" onClick={() => window.location.reload()} style={{ border: 0, borderRadius: 12, padding: "12px 24px", background: "#08736f", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
            حاول تاني / Retry
          </button>
        </main>
      </body>
    </html>
  );
}
