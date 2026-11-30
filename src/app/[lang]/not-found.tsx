import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <h1>Page not found</h1>
      <p className="mt-3 text-muted-foreground">This car may have been sold, or the link is wrong.</p>
      <Link href="/" className="btn-amber mt-6">Back to home</Link>
    </div>
  );
}
