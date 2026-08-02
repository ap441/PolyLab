import './globals.css';

export const metadata = {
  title: 'PolyLab — Virtual Polymer & Chemistry Lab',
  description: 'Build molecules, simulate reactions, and explore polymer science in an interactive virtual lab.',
  keywords: 'chemistry, polymer, simulation, molecules, reactions, lab',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
