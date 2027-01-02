"use client";
export default function ErrorScreen({ reset }: { error: Error; reset: () => void }) {
  return <div className="agree"><div>
    <img src="/crop-mark.svg" width="52" height="52" alt="CROP" />
    <h1>Something went wrong</h1><p>Check your connection and try again. If you had just confirmed a transaction, check it in your wallet before trying again.</p>
    <button type="button" className="req-go" onClick={reset}>Try again</button>
  </div></div>;
}
