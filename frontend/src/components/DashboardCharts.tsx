import type { BookFilter, Category, Transaction } from '../domain/types';
import { annualTrend, expenseCategories } from '../domain/charts';
import { rupiah } from '../domain/finance';
import { FinanceChart } from './FinanceChart';

const palette = ['#2563eb','#16a34a','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#f97316','#84cc16','#eab308','#ec4899','#14b8a6','#6366f1'];
const fixed: Record<string, string> = {'belanja dapur':'#16a34a','tagihan rumah':'#2563eb','transportasi':'#f59e0b','pendidikan':'#8b5cf6','kesehatan':'#ef4444','makan di luar':'#f97316','cicilan':'#6366f1','hiburan':'#ec4899','internet & telepon':'#06b6d4','listrik':'#eab308','air':'#14b8a6','iuran':'#84cc16','lainnya':'#64748b'};
export function categoryColor(name: string, categories: Category[], book: BookFilter) {
  const key = name.trim().toLowerCase().replace(/\s+/g, ' ');
  const match = categories.find((category) => category.name.trim().toLowerCase() === key && category.type === 'EXPENSE' && (book === 'ALL' || category.book === book));
  if (match?.color) return match.color;
  let hash = 0; for (const char of key) hash = ((hash << 5) - hash) + char.charCodeAt(0);
  return fixed[key] || palette[Math.abs(hash) % palette.length];
}

export function DashboardCharts({ allTransactions, filteredTransactions, categories, book, year }: {
  allTransactions: Transaction[]; filteredTransactions: Transaction[]; categories: Category[]; book: BookFilter; year: number;
}) {
  const trend = annualTrend(allTransactions, book, year);
  const expenses = expenseCategories(filteredTransactions).slice(0, 8);
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);
  const colors = expenses.map((item) => categoryColor(item.name, categories, book));
  const title = book === 'ALL' ? 'Keseluruhan' : book === 'STUDIO' ? 'AR Studio' : 'Rumah Tangga';
  return <div className="chart-grid">
    <article className="panel span-2"><div className="panel-head"><div><p className="eyebrow">12 BULAN</p><h3>Arus Kas {title}</h3></div></div>
      <div className="chart-wrap"><FinanceChart label={`Arus kas ${title} tahun ${year}`} config={{type:'bar', data:{labels:trend.map((point) => point.label),datasets:[{label:'Pemasukan',data:trend.map((point) => point.income),borderWidth:0,borderRadius:6},{label:'Pengeluaran',data:trend.map((point) => point.expense),borderWidth:0,borderRadius:6}]},options:{responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{position:'bottom'}},scales:{x:{grid:{display:false}},y:{ticks:{callback:(value) => new Intl.NumberFormat('id-ID',{notation:'compact'}).format(Number(value))}}}}}} /></div>
    </article>
    <article className="panel"><div className="panel-head"><div><p className="eyebrow">KATEGORI</p><h3>Pengeluaran</h3></div></div>
      <div className="chart-wrap"><FinanceChart label="Komposisi pengeluaran per kategori" config={{type:'doughnut',data:{labels:expenses.map((item)=>item.name),datasets:[{data:expenses.map((item)=>item.amount),backgroundColor:colors,hoverBackgroundColor:colors,borderWidth:3,borderColor:'#fff',hoverOffset:8}]},options:{responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:(ctx)=>`${ctx.label}: ${rupiah(Number(ctx.raw))}`}}},cutout:'68%'}}} /></div>
      <div className="chart-legend-list">{expenses.map((item,index)=><div className="chart-legend-item" key={item.name}><span className="chart-dot" style={{background:colors[index]}}/><span className="chart-legend-name">{item.name}</span><strong>{rupiah(item.amount)}</strong><small>{(total ? item.amount / total * 100 : 0).toLocaleString('id-ID',{maximumFractionDigits:1})}%</small></div>)}</div>
    </article>
  </div>;
}
