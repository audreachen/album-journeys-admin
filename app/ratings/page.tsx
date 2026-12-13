import AdminNav from '@/lib/AdminNav'
import {requireAdmin} from '@/lib/admin'
export const dynamic='force-dynamic'
type Review={request_id:string;rating:number;edited:boolean;reviewed_at:string;playlist:{title:string;seconds:number;tracks:{name:string;artist:string}[]}}
export default async function Ratings(){
 const {db}=await requireAdmin()
 const {data,error}=await db.rpc('rotation_playlist_reviews').order('reviewed_at',{ascending:false}).limit(300)
 const rows=(data||[]) as Review[]
 const {data:other,error:missing}=await db.rpc('rotation_unlinked_scores')
 const counts=(other||[]) as {stars:number,total:number}[]
 const total=counts.reduce((s,c)=>s+Number(c.total),0)
 const original=rows.filter(r=>!r.edited)
 return <main><AdminNav/><p className="eyebrow">IN ROTATION / FEEDBACK</p><h1>Playlist ratings</h1>
 {error?<p className="error">Cannot load playlist ratings. {error.message}</p>:<>
 <p>Latest 300 linked AI playlists. The average covers unchanged playlists only.</p>
 <div className="grid"><div className="stat">Linked AI playlists<strong>{rows.length}</strong></div><div className="stat">Original average<strong>{original.length?(original.reduce((sum,r)=>sum+r.rating,0)/original.length).toFixed(1)+" / 5":"—"}</strong></div><div className="stat">Edited before rating<strong>{rows.length-original.length}</strong></div></div>
 <section className="panel"><h2>Other rated crates · {missing?"—":total}</h2><p>Earlier, shared or curated playlists without a matching AI request. These scores are excluded from the original AI average.</p>
 {missing?<p>Score breakdown unavailable.</p>:<div className="toolbar">{[5,4,3,2,1].map(n=><strong key={n}>{n} ★ · {counts.find(c=>c.stars===n)?.total??0}</strong>)}</div>}</section>
 <section className="panel"><h2>Linked AI playlists</h2>{!rows.length?<p>No linked ratings yet. <a href="https://assignment1-git-album-journeys-designfor-gen-ai.vercel.app/journey">Open In Rotation</a>, sign in, generate a crate marked AI PLAYLIST and save your rating.</p>:<div className="table-scroll"><table><thead><tr><th>Original suggestion</th><th>Score</th><th>Version rated</th><th>Updated</th></tr></thead><tbody>{rows.map(r=><tr key={r.request_id}><td><details><summary>{r.playlist.title} · {Math.round(r.playlist.seconds/60)} min</summary><ol>{r.playlist.tracks.map((t,i)=><li key={i}>{t.name} — {t.artist}</li>)}</ol><small>{r.request_id}</small></details></td><td>{r.rating}/5</td><td>{r.edited?"Runner edit":"Original"}</td><td>{new Date(r.reviewed_at).toLocaleDateString("en-US")}</td></tr>)}</tbody></table></div>}</section></>}</main>
}