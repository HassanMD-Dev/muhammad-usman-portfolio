import './globals.css';

export const metadata = {
  title: 'Muhammad Usman — Amazon Product Researcher',
  description:
    'Muhammad Usman — Amazon Product Researcher from Sargodha, Pakistan. Product hunting, competitor analysis, keyword research, supplier sourcing and listing optimization.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="color-scheme" content="dark" />
        <link rel="icon" href="data:," />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
