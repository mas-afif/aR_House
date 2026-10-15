import type { User } from '../domain/types';
import type { Page } from '../domain/navigation';
const groups: {label:string;items:[Page,string,string][]}[] = [
  {label:'DASHBOARD',items:[['ALL','⌂','Keseluruhan'],['STUDIO','◈','AR Studio'],['HOUSE','⌂','Rumah Tangga']]},
  {label:'KEUANGAN',items:[['transactions','↕','Transaksi'],['routines','↻','Pengeluaran Rutin'],['savings','◇','Saving / Tabungan'],['accounts','◫','Akun & Saldo'],['categories','◉','Kategori']]},
  {label:'AKUN',items:[['profile','◎','Profil']]},
];
export function Sidebar({ user, page, onNavigate, onLogout, logoutBusy, live, open }: { user: User; page: Page; onNavigate: (page: Page) => void; onLogout: () => void; logoutBusy: boolean; live: boolean; open: boolean }) {
  return <aside className={`sidebar ${open?'open':''}`}>
    <div className="sidebar-brand"><div className="brand-mark small">AR</div><div><strong>AR Family</strong><span>Finance</span></div></div>
    <nav aria-label="Navigasi utama">{groups.map((group)=><div className="nav-section" key={group.label}><p className="nav-group">{group.label}</p>{group.items.map(([id,icon,label])=><button key={id} className={`nav-link ${page===id?'active':''}`} aria-current={page===id?'page':undefined} onClick={()=>onNavigate(id)}><span aria-hidden="true">{icon}</span>{label}</button>)}</div>)}</nav>
    <div className="sidebar-footer"><div className="user-chip"><div className="avatar" style={user.photo?{backgroundImage:`url(${user.photo})`}:undefined}>{user.photo?'':(user.name||user.username||'A').trim().charAt(0).toUpperCase()}</div><div><strong>{user.name||user.username}</strong><span>{live?user.role:'MODE CONTOH'}</span></div></div><button className="btn ghost full" onClick={onLogout} disabled={logoutBusy}>Keluar</button></div>
  </aside>;
}
