import Link from 'next/link';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="py-6 text-sm text-gray-300 bg-gray-950 text-center">
      <div className="flex justify-center gap-4">
        <span>© {year} SuiVerse</span>
        <Link href="mailto:contact@suiverse.org" className="hover:underline">
          Help
        </Link>
      </div>
    </footer>
  );
}
