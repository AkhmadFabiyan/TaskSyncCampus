import Link from "next/link";

export const metadata = { title: "Halaman tidak ditemukan" };

export default function NotFound() {
  return (
    <div className="empty panel">
      <h1 style={{ fontSize: "1.5rem" }}>Halaman tidak ditemukan</h1>
      <p>Alamat ini tidak ada di TaskSync Campus. Mungkin salah ketik, atau tautannya sudah lama.</p>
      <Link className="btn btn-p" href="/">Ke Beranda</Link>
    </div>
  );
}
