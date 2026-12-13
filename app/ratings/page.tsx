import AdminNav from '@/lib/AdminNav'
import {requireAdmin} from '@/lib/admin'
export const dynamic='force-dynamic'
type Review={request_id:string;rating:number;edited:boolean;reviewed_at:string;playlist:{title:string;seconds:number;tracks:{name:string;artist:string}[]}}
export default async function Ratings(){
 const {db}=await requireAdmin()
 const {data,error}=await db.rpc('rotation_playlist_reviews').order('reviewed_at',{ascending:false}).limit(300)
 const rows=(data||[]) as Review[]
 const original=rows.filter(r=>!r.edited)
 return <main><AdminNav/><p className="eyebrow">IN ROTATION / FEEDBACK</p><h1>Playlist ratings</h1>
 {error?<p className="error">Cannot load playlist ratings. {error.message}</p>:<>
 <p>Latest 300 rated AI playlists. The average covers unchanged playlists only.</p>
 <div className="grid"><div className="stat">Rated playlists<strong>{rows.length}</strong></div><div className="stat">Original average<strong>{original.length?(original.reduce((sum,r)=>sum+r.rating,0)/original.length).toFixed(1)+" / 5":"—"}</strong></div><div className="stat">Edited before rating<strong>{rows.length-original.length}</strong></div></div>
 <section className="panel">{!rows.length?<p>No AI playlist ratings yet. Generate a signed-in crate and save a star rating.</p>:<div className="table-scroll"><table><thead><tr><th>Original suggestion</th><th>Score</th><th>Version rated</th><th>Updated</th></tr></thead><tbody>{rows.map(r=><tr key={r.request_id}><td><details><summary>{r.playlist.title} · {Math.round(r.playlist.seconds/60)} min</summary><ol>{r.playlist.tracks.map((t,i)=><li key={i}>{t.name} — {t.artist}</li>)}</ol><small>{r.request_id}</small></details></td><td>{r.rating}/5</td><td>{r.edited?"Runner edit":"Original"}</td><td>{new Date(r.reviewed_at).toLocaleDateString("en-US")}</td></tr>)}</tbody></table></div>}</section></>}</main>
}