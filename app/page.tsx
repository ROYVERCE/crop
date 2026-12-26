import Link from "next/link";
import "./home.css";

const features = [
  ["Send", "Move test cTZS to any wallet on Avalanche Fuji."],
  ["Request", "Share a link with the amount already filled in."],
  ["Verify", "Check every transfer on the public explorer."],
];

export default function Home() {
  return (
    <div className="home">
      <section>
        <img src="/ctzs-coin.svg" alt="cTZS coin" width={120} height={120} />
        <h1>Send digital shillings on Avalanche</h1>
        <p>cTZS is a test token from CROP. It runs on Fuji testnet, has no monetary value and is not backed by Tanzanian shillings.</p>
        <div><Link href="/wallet">Open wallet</Link><Link href="/create">Request cTZS</Link></div>
      </section>
      <ul>{features.map(([title, body]) => <li key={title}><h2>{title}</h2><p>{body}</p></li>)}</ul>
    </div>
  );
}
