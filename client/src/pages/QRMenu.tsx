import { ArrowLeft, Download, Printer } from "lucide-react";

export default function QRMenu() {
  const target = typeof window === "undefined" ? "https://igymholic.com/#plans" : `${window.location.origin}/#plans`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=900x900&data=${encodeURIComponent(target)}`;
  return <main className="qr-page"><div className="qr-page-card"><a className="back-link" href="/"><ArrowLeft size={16} /> Back to site</a><div className="qr-lockup"><span>I</span><strong>GYMHOLIC</strong><em>2.0</em></div><p className="eyebrow">Digital menu / reception ready</p><h1>Scan to explore<br /><span>our plans.</span></h1><p className="qr-page-copy">Point your phone at the code to open memberships, student offers, the gallery and enquiry form.</p><img className="qr-large" src={qrUrl} alt="QR code to open I GYMHOLIC 2.0 plans" /><p className="qr-url">{target}</p><div className="qr-actions"><a className="button button--red" href={qrUrl} download="igymholic-qr.png"><Download size={16} /> Download PNG</a><button className="button button--outline" onClick={() => window.print()}><Printer size={16} /> Print QR card</button></div><small>Keep this page connected to the deployed website URL before printing reception copies.</small></div></main>;
}
