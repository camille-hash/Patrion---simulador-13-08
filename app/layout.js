export const metadata = {
  title: "Patrion Asset | Simulador Responsivo Corrigido",
  description: "Versão completa responsiva com rendas calculadas sobre o crédito líquido",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body style={{ margin: 0, fontFamily: "Inter, Arial, sans-serif", background: "#050c18" }}>
        {children}
      </body>
    </html>
  );
}
