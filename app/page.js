'use client';

import { useMemo, useState } from 'react';

const CARTA = [
  { credito: 260000, reduzida222: 1040, cheia222: 1625.62, reduzida202: 1116.54, cheia202: 1760.36, reduzida182: 1210.14, cheia182: 1924.73 },
  { credito: 280000, reduzida222: 1120, cheia222: 1750.67, reduzida202: 1202.43, cheia202: 1895.77, reduzida182: 1303.23, cheia182: 2072.78 },
  { credito: 300000, reduzida222: 1200, cheia222: 1875.72, reduzida202: 1288.32, cheia202: 2031.18, reduzida182: 1396.32, cheia182: 2220.84 },
  { credito: 320000, reduzida222: 1280, cheia222: 2000.77, reduzida202: 1374.21, cheia202: 2166.59, reduzida182: 1489.41, cheia182: 2368.90 },
  { credito: 340000, reduzida222: 1360, cheia222: 2125.82, reduzida202: 1460.10, cheia202: 2302.00, reduzida182: 1582.50, cheia182: 2516.95 },
  { credito: 360000, reduzida222: 1440, cheia222: 2250.86, reduzida202: 1545.99, cheia202: 2437.42, reduzida182: 1675.58, cheia182: 2665.01 },
  { credito: 380000, reduzida222: 1520, cheia222: 2375.91, reduzida202: 1631.87, cheia202: 2572.83, reduzida182: 1768.67, cheia182: 2813.06 },
  { credito: 400000, reduzida222: 1600, cheia222: 2500.96, reduzida202: 1717.76, cheia202: 2708.24, reduzida182: 1861.76, cheia182: 2961.12 },
  { credito: 420000, reduzida222: 1680, cheia222: 2626.01, reduzida202: 1803.65, cheia202: 2843.65, reduzida182: 1954.85, cheia182: 3109.18 },
  { credito: 440000, reduzida222: 1760, cheia222: 2751.06, reduzida202: 1889.54, cheia202: 2979.06, reduzida182: 2047.94, cheia182: 3257.23 },
  { credito: 460000, reduzida222: 1840, cheia222: 2876.10, reduzida202: 1975.42, cheia202: 3114.48, reduzida182: 2141.02, cheia182: 3405.29 },
  { credito: 480000, reduzida222: 1920, cheia222: 3001.15, reduzida202: 2061.31, cheia202: 3249.89, reduzida182: 2234.11, cheia182: 3553.34 },
];

const CREDIT_OPTIONS = [260000,280000,300000,320000,340000,360000,380000,400000,420000,440000,460000,480000];
const EMBUTIDO_OPTIONS = [0, 30, 50];
const WHATSAPP = "5543996742339";

function brl(v){ return new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(v || 0); }
function pct(v){ return `${(v * 100).toFixed(2).replace(".", ",")}%`; }

function buscarTabela(totalCartas, prazo, tipo){
  const linha = CARTA.find((r)=>r.credito===totalCartas);
  if(!linha) return 0;
  if(prazo===222 && tipo==="reduzida") return linha.reduzida222;
  if(prazo===222 && tipo==="cheia") return linha.cheia222;
  if(prazo===202 && tipo==="reduzida") return linha.reduzida202;
  if(prazo===202 && tipo==="cheia") return linha.cheia202;
  if(prazo===182 && tipo==="reduzida") return linha.reduzida182;
  return linha.cheia182;
}

function MetricCard({ label, value, highlight, green, blue, subtext }) {
  let color = "#f8fafc";
  if (green) color = "#86efac";
  if (blue) color = "#7dd3fc";

  return (
    <div className={`metric-card ${highlight ? 'metric-highlight' : ''}`}>
      <div className="metric-label">{label}</div>
      <div className="metric-value" style={{ color }}>{value}</div>
      {subtext ? <div className="metric-subtext">{subtext}</div> : null}
    </div>
  );
}

function NarrativeBlock({ eyebrow, title, body, boxText }) {
  return (
    <section className="narrative-block">
      <div className="eyebrow">{eyebrow}</div>
      <div className="narrative-title">{title}</div>
      <div className="narrative-body">{body}</div>
      <div className="narrative-box">{boxText}</div>
    </section>
  );
}

function SmallDiagnostic({ items }) {
  return (
    <div className="diagnostic">
      <div className="eyebrow" style={{ marginBottom: 12 }}>Diagnóstico rápido</div>
      <div className="diagnostic-list">
        {items.map((item, idx) => <div key={idx} className="diagnostic-item">• {item}</div>)}
      </div>
    </div>
  );
}

export default function Home() {
  const [valorCarta, setValorCarta] = useState(400000);
  const [prazo, setPrazo] = useState(222);
  const [mesContemplacao, setMesContemplacao] = useState(1);
  const [lanceDinheiro, setLanceDinheiro] = useState(0);
  const [percLanceEmbutido, setPercLanceEmbutido] = useState(0);
  const inccAnual = 0.06;

  const totalCartas = valorCarta;
  const lanceEmbutido = totalCartas * (percLanceEmbutido / 100);
  const parcelaReduzida = buscarTabela(totalCartas, prazo, "reduzida");
  const parcelaCheia = buscarTabela(totalCartas, prazo, "cheia");

  const saidas = useMemo(() => {
    if (!parcelaReduzida || !parcelaCheia || mesContemplacao < 1) {
      return {
        creditoReceber: 0,
        valorInvestido: 0,
        parcelaAteContemplacao: 0,
        parcelaPosContemplacao: 0,
        ganhoVenda: 0,
        ganhoVendaPct: 0,
        alavancagemMultiplicador: 0,
      };
    }

    let valorMaisIncc = parcelaReduzida;
    let cheiaMaisIncc = parcelaCheia;
    let creditoCorrigido = totalCartas;
    let valorInvestido = 0;
    let diferencaAcumulada = 0;

    for (let mes = 1; mes <= prazo; mes++) {
      const aplicarIncc = mes > 1 && (mes - 1) % 12 === 0;
      if (aplicarIncc) {
        valorMaisIncc *= (1 + inccAnual);
        cheiaMaisIncc *= (1 + inccAnual);
        creditoCorrigido *= (1 + inccAnual);
      }

      valorInvestido += valorMaisIncc;
      diferencaAcumulada += (cheiaMaisIncc - valorMaisIncc);

      const baseSaldoDevedor = creditoCorrigido - lanceEmbutido;
      const proporcaoSaldo = creditoCorrigido > 0 ? baseSaldoDevedor / creditoCorrigido : 0;
      const parcelaPosContemplacao = mes < prazo
        ? (cheiaMaisIncc * proporcaoSaldo) + (diferencaAcumulada / Math.max(1, prazo - mes))
        : (cheiaMaisIncc * proporcaoSaldo);

      if (mes === mesContemplacao) {
        const valorInvestidoTotal = valorInvestido + lanceDinheiro;
        const creditoLiquido = creditoCorrigido - lanceEmbutido;
        const valorVendaCarta = creditoLiquido * 0.20;
        const ganhoVenda = valorVendaCarta - valorInvestidoTotal;
        const ganhoVendaPct = valorInvestidoTotal > 0 ? ganhoVenda / valorInvestidoTotal : 0;
        const alavancagemMultiplicador = valorInvestidoTotal > 0 ? creditoLiquido / valorInvestidoTotal : 0;

        return {
          creditoReceber: creditoLiquido,
          valorInvestido: valorInvestidoTotal,
          parcelaAteContemplacao: valorMaisIncc,
          parcelaPosContemplacao,
          ganhoVenda,
          ganhoVendaPct,
          alavancagemMultiplicador,
        };
      }
    }

    return {
      creditoReceber: 0,
      valorInvestido: 0,
      parcelaAteContemplacao: 0,
      parcelaPosContemplacao: 0,
      ganhoVenda: 0,
      ganhoVendaPct: 0,
      alavancagemMultiplicador: 0,
    };
  }, [parcelaReduzida, parcelaCheia, mesContemplacao, prazo, totalCartas, lanceDinheiro, lanceEmbutido]);

  // CORREÇÃO: rendas calculadas sobre o crédito líquido, não sobre o valor da carta
  const rendaTradicionalCreditoLiquido = saidas.creditoReceber * 0.004;
  const rendaTemporadaCreditoLiquido = saidas.creditoReceber * 0.01;

  const mensagem = `Olá, analisei uma simulação na Patrion Asset.\n\n• Crédito líquido: ${brl(saidas.creditoReceber)}\n• Valor investido: ${brl(saidas.valorInvestido)}\n• Parcela até a contemplação: ${brl(saidas.parcelaAteContemplacao)}\n• Parcela pós contemplação: ${brl(saidas.parcelaPosContemplacao)}\n• Renda passiva com locação tradicional: ${brl(rendaTradicionalCreditoLiquido)}\n• Renda passiva com locação por temporada: ${brl(rendaTemporadaCreditoLiquido)}\n• Ganho potencial na venda: ${brl(saidas.ganhoVenda)} (${pct(saidas.ganhoVendaPct)})\n\nQuero estruturar essa estratégia para o meu caso.`;

  const link = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem)}`;

  const diagnostico = [
    `Com ${brl(saidas.valorInvestido)}, o cenário projetado controla ${brl(saidas.creditoReceber)} em patrimônio.`,
    `A renda com locação tradicional projetada é de ${brl(rendaTradicionalCreditoLiquido)} por mês.`,
    `No modelo de temporada, a projeção sobe para ${brl(rendaTemporadaCreditoLiquido)} por mês.`,
  ];

  return (
    <>
      <style jsx global>{`
        * { box-sizing: border-box; }
        .page { min-height: 100vh; padding: 24px; color: #fff; background: radial-gradient(circle at top, rgba(25,43,76,0.95) 0%, rgba(12,21,39,1) 35%, rgba(5,12,24,1) 100%); }
        .wrap { max-width: 1220px; margin: 0 auto; display: grid; gap: 20px; }
        .hero { padding: 34px 30px 30px; border-radius: 28px; background: linear-gradient(135deg, rgba(17,29,52,0.98), rgba(7,13,25,1)); border: 1px solid rgba(245,215,160,0.18); box-shadow: 0 32px 90px rgba(0,0,0,0.34); text-align: center; }
        .hero img { width: 230px; max-width: 68%; display: block; margin: 0 auto 18px; }
        .hero h1 { margin: 0 0 12px; font-size: 42px; line-height: 1.04; }
        .hero p { margin: 0 auto; color: #b5c7df; font-size: 18px; line-height: 1.65; max-width: 920px; }
        .two-col { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 20px; align-items: start; }
        .section-card { padding: 24px; border-radius: 24px; background: linear-gradient(180deg, rgba(11,19,34,1), rgba(8,14,26,1)); border: 1px solid rgba(255,255,255,0.06); box-shadow: 0 16px 45px rgba(0,0,0,0.22); }
        .inputs-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .span-2 { grid-column: 1 / span 2; }
        .label { margin-bottom: 8px; color: #e7eef9; font-weight: 700; font-size: 14px; }
        .control { width: 100%; background: linear-gradient(180deg, #0b1526, #08111f); color: #f8fafc; border: 1px solid rgba(148,163,184,0.16); border-radius: 14px; padding: 13px 14px; font-size: 15px; outline: none; }
        .slider-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
        .slider-value { color: #f5d7a0; font-weight: 800; }
        .helper { margin-top: 8px; color: #8fa5c3; font-size: 13px; line-height: 1.5; }
        .metrics-grid { display: grid; gap: 14px; }
        .metric-card { background: linear-gradient(180deg, rgba(10,18,32,1), rgba(8,14,26,1)); border: 1px solid rgba(148,163,184,0.12); border-radius: 20px; padding: 18px; box-shadow: 0 8px 24px rgba(0,0,0,0.18); min-height: 118px; display: flex; flex-direction: column; justify-content: center; }
        .metric-highlight { background: linear-gradient(180deg, rgba(25,41,71,0.98), rgba(11,19,34,1)); border: 1px solid rgba(245,215,160,0.22); box-shadow: 0 16px 35px rgba(245,215,160,0.10); }
        .metric-label { font-size: 12px; color: #8fa5c3; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
        .metric-value { font-size: 24px; font-weight: 900; line-height: 1.12; }
        .metric-highlight .metric-value { font-size: 30px; }
        .metric-subtext { margin-top: 8px; color: #a8b7cb; font-size: 13px; line-height: 1.5; }
        .income-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .income-card { padding: 24px; border-radius: 24px; background: linear-gradient(180deg, rgba(17,29,52,0.98), rgba(7,13,25,1)); border: 1px solid rgba(125,211,252,0.18); box-shadow: 0 20px 50px rgba(0,0,0,0.26); }
        .eyebrow { color: #f5d7a0; font-size: 12px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; }
        .diagnostic { margin-top: 18px; background: linear-gradient(180deg, rgba(16,28,49,0.95), rgba(10,18,33,1)); border: 1px solid rgba(245,215,160,0.14); border-radius: 20px; padding: 18px; }
        .diagnostic-list { display: grid; gap: 10px; }
        .diagnostic-item { color: #dbe6f5; font-size: 14px; line-height: 1.6; }
        .narrative-block, .cta-block { padding: 26px; border-radius: 24px; background: linear-gradient(135deg, rgba(17,29,52,0.98), rgba(7,13,25,1)); border: 1px solid rgba(245,215,160,0.18); box-shadow: 0 22px 60px rgba(0,0,0,0.28); }
        .narrative-title, .cta-title { font-size: 30px; font-weight: 900; color: #f8fafc; line-height: 1.12; margin-top: 12px; }
        .narrative-body, .cta-body { margin-top: 12px; color: #cbd5e1; font-size: 16px; line-height: 1.7; }
        .narrative-box { margin-top: 18px; background: rgba(6,14,28,0.86); border: 1px solid rgba(148,163,184,0.08); border-radius: 16px; padding: 18px; color: #e5edf8; font-size: 15px; line-height: 1.7; }
        .cta-button { display: block; margin-top: 20px; text-align: center; background: linear-gradient(135deg, #f5d7a0, #caa35f); color: #07111f; padding: 18px 20px; border-radius: 16px; font-weight: 900; font-size: 17px; text-decoration: none; box-shadow: 0 14px 36px rgba(245,215,160,0.20); }
        .cta-helper { margin-top: 12px; color: #8fa5c3; font-size: 13px; line-height: 1.5; }
        @media (max-width: 980px) {
          .two-col, .income-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 720px) {
          .page { padding: 14px; }
          .wrap { gap: 14px; }
          .hero { padding: 24px 18px 22px; border-radius: 22px; }
          .hero img { width: 180px; max-width: 78%; margin-bottom: 14px; }
          .hero h1 { font-size: 28px; line-height: 1.08; }
          .hero p { font-size: 15px; line-height: 1.6; }
          .section-card, .income-card, .narrative-block, .cta-block { padding: 18px; border-radius: 18px; }
          .inputs-grid { grid-template-columns: 1fr; gap: 14px; }
          .span-2 { grid-column: auto; }
          .control { padding: 14px; font-size: 16px; }
          .metrics-grid { gap: 12px; }
          .metric-card { min-height: 0; padding: 16px; border-radius: 16px; }
          .metric-label { font-size: 11px; margin-bottom: 6px; }
          .metric-value { font-size: 22px; }
          .metric-highlight .metric-value { font-size: 26px; }
          .diagnostic { margin-top: 14px; padding: 14px; border-radius: 16px; }
          .diagnostic-item { font-size: 13px; line-height: 1.5; }
          .narrative-title, .cta-title { font-size: 24px; line-height: 1.12; }
          .narrative-body, .cta-body { font-size: 15px; line-height: 1.6; }
          .narrative-box { padding: 14px; border-radius: 14px; font-size: 14px; line-height: 1.6; }
          .cta-button { padding: 16px 14px; border-radius: 14px; font-size: 16px; position: sticky; bottom: 12px; }
        }
      `}</style>

      <main className="page">
        <div className="wrap">
          <section className="hero">
            <img src="/logo.png" alt="Patrion Asset" />
            <h1>Simule aqui seu investimento e descubra sua renda passiva, seu ganho potencial e sua alavancagem patrimonial.</h1>
            <p>A Patrion Asset transforma números em estratégia patrimonial clara, visual e orientada para decisão.</p>
          </section>

          <div className="two-col">
            <section className="section-card">
              <div className="inputs-grid">
                <div>
                  <div className="label">Valor da carta</div>
                  <select className="control" value={valorCarta} onChange={e=>setValorCarta(Number(e.target.value))}>
                    {CREDIT_OPTIONS.map(v => <option key={v} value={v}>{brl(v)}</option>)}
                  </select>
                </div>
                <div>
                  <div className="label">Prazo</div>
                  <select className="control" value={prazo} onChange={e=>setPrazo(Number(e.target.value))}>
                    <option value={222}>222 meses</option>
                    <option value={202}>202 meses</option>
                    <option value={182}>182 meses</option>
                  </select>
                </div>
                <div className="span-2">
                  <div className="slider-top">
                    <div className="label" style={{ marginBottom: 0 }}>Mês da contemplação</div>
                    <div className="slider-value">{mesContemplacao}</div>
                  </div>
                  <input type="range" min="1" max={prazo} step="1" value={mesContemplacao} onChange={e=>setMesContemplacao(Number(e.target.value))} style={{ width:"100%" }} />
                  <div className="helper">Arraste a barra para atualizar automaticamente os valores da simulação.</div>
                </div>
                <div>
                  <div className="label">Lance em dinheiro</div>
                  <input className="control" type="number" value={lanceDinheiro} onChange={e=>setLanceDinheiro(Number(e.target.value)||0)} />
                </div>
                <div>
                  <div className="label">Lance embutido</div>
                  <select className="control" value={percLanceEmbutido} onChange={e=>setPercLanceEmbutido(Number(e.target.value))}>
                    {EMBUTIDO_OPTIONS.map(v => <option key={v} value={v}>{v}%</option>)}
                  </select>
                </div>
              </div>
              <SmallDiagnostic items={diagnostico} />
            </section>

            <section className="section-card">
              <div className="metrics-grid">
                <MetricCard label="Crédito líquido" value={brl(saidas.creditoReceber)} highlight />
                <MetricCard label="Valor investido" value={brl(saidas.valorInvestido)} />
                <MetricCard label="Parcela até a Contemplação" value={brl(saidas.parcelaAteContemplacao)} />
                <MetricCard label="Parcela pós contemplação" value={brl(saidas.parcelaPosContemplacao)} />
                <MetricCard label="Ganho Potencial na Venda da Carta Contemplada" value={`${brl(saidas.ganhoVenda)} • ${pct(saidas.ganhoVendaPct)}`} highlight green subtext="Esse cenário acontece quando a contemplação é bem posicionada." />
                <MetricCard label="Alavancagem patrimonial" value={`${saidas.alavancagemMultiplicador.toFixed(1).replace(".", ",")}x`} />
              </div>
            </section>
          </div>

          <div className="income-grid">
            <section className="income-card">
              <MetricCard label="Renda passiva com locação tradicional" value={brl(rendaTradicionalCreditoLiquido)} highlight green subtext="Calculada sobre o crédito líquido." />
              <div className="helper" style={{ marginTop: 10 }}>Estimativa destacada considerando <strong>{brl(saidas.creditoReceber)}</strong> como crédito líquido recebido.</div>
            </section>
            <section className="income-card">
              <MetricCard label="Renda passiva com locação por temporada" value={brl(rendaTemporadaCreditoLiquido)} highlight blue subtext="Calculada sobre o crédito líquido." />
              <div className="helper" style={{ marginTop: 10 }}>Estimativa destacada considerando <strong>{brl(saidas.creditoReceber)}</strong> como crédito líquido recebido.</div>
            </section>
          </div>

          <NarrativeBlock
            eyebrow="Oportunidade estratégica"
            title="A maioria das pessoas descobre isso tarde demais."
            body="Enquanto muita gente adia decisões, investidores utilizam estruturas como essa para acelerar patrimônio e capturar oportunidades antes do mercado ajustar."
            boxText="A diferença não está em quem tem mais dinheiro — está em quem entende a oportunidade e age primeiro. Você pode começar hoje, com estratégia."
          />

          <NarrativeBlock
            eyebrow="Leitura estratégica"
            title="O ganho potencial só faz sentido quando a estratégia está estruturada do jeito certo."
            body="Você já visualizou patrimônio, parcela, renda e ganho. Agora o ponto mais importante é entender como isso se encaixa no seu perfil, no timing de contemplação e na melhor montagem da operação."
            boxText="Estratégia utilizada por investidores para acelerar a construção de patrimônio com inteligência, previsibilidade e leitura de cenário."
          />

          <section className="cta-block">
            <div className="eyebrow">Próximo passo</div>
            <div className="cta-title">Entenda como aplicar essa estratégia no seu caso e avance com a Patrion Asset.</div>
            <div className="cta-body">Em poucos minutos você consegue validar o melhor caminho, ajustar o cenário ideal e transformar essa simulação em patrimônio real.</div>
            <a href={link} target="_blank" rel="noreferrer" className="cta-button">
              Quero estruturar essa estratégia com a Patrion Asset
            </a>
            <div className="cta-helper">Ao clicar, o WhatsApp abre com sua simulação preenchida.</div>
          </section>
        </div>
      </main>
    </>
  );
}
