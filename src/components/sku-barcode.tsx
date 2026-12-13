"use client";

const patterns: Record<string, string> = {\n  "*":"nwnnwnwnn",
  "0":"nnnwwnwnn","1":"wnnwnnnnw","2":"nnwwnnnnw","3":"wnwwnnnnn","4":"nnnwwnnnw",
  "5":"wnnwwnnnn","6":"nnwwwnnnn","7":"nnnwnnwnw","8":"wnnwnnwnn","9":"nnwwnnwnn",
  A:"wnnnnwnnw",B:"nnwnnwnnw",C:"wnwnnwnnn",D:"nnnnwwnnw",E:"wnnnwwnnn",
  F:"nnwnwwnnn",G:"nnnnnwwnw",H:"wnnnnwwnn",I:"nnwnnwwnn",J:"nnnnwwwnn",
  K:"wnnnnnnww",L:"nnwnnnnww",M:"wnwnnnnwn",N:"nnnnwnnww",O:"wnnnwnnwn",
  P:"nnwnwnnwn",Q:"nnnnnnwwn",R:"wnnnnnwnw",S:"nnwnnnwnw",T:"nnnnwnwnw",
  U:"wwnnnnnnw",V:"nwwnnnnnw",W:"wwwnnnnnn",X:"nwnnwnnnw",Y:"wwn nwnnnn".replace(/ /g,""),Z:"nwwnwnnnn",
  "-":"nwnnnnwnw",".":"wwnnnwnnn"
};

export function SkuBarcode({ value }: { value: string }) {
  const code = `*${value.toUpperCase().replace(/[^A-Z0-9.-]/g, "-")}*`;
  let x = 8;
  const bars: Array<{x:number;width:number}> = [];
  for (const char of code) {
    const pattern = patterns[char];
    if (!pattern) continue;
    for (let i = 0; i < pattern.length; i++) {
      const width = pattern[i] === "w" ? 3 : 1;
      if (i % 2 === 0) bars.push({ x, width });
      x += width;
    }
    x += 1;
  }
  return <svg role="img" aria-label={`Código de barras ${value}`} viewBox={`0 0 ${x + 8} 48`} className="sku-barcode">
    {bars.map((bar, index) => <rect key={index} x={bar.x} y="2" width={bar.width} height="32" fill="currentColor" />)}
    <text x="50%" y="44" textAnchor="middle" fontSize="8" fill="currentColor">{value}</text>
  </svg>;
}
