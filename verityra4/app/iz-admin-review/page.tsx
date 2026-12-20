import {notFound} from "next/navigation"
import {Frame} from "@/components/admin/shared/frame"
import {Dashboard} from "@/components/admin/overview/dashboard"
import {Masters} from "@/components/admin/masters/overview"
import {Records} from "@/components/admin/shared/listing"
import {Profile} from "@/components/admin/profile/profile"
import {ReviewScreen} from "@/components/admin/submissions/review"
import {Editor} from "@/components/admin/tests/editor"
import {filters,type Collection,type Section} from "@/lib/admin/model"
export default async function Page({searchParams}:{searchParams:Promise<{route:string}>}){
if(process.env.IZONE_PREVIEW!=="1")notFound()
const {route}=await searchParams
const [section,part]=route.split("/")
const k=(section==="masters"&&part?part:section) as Collection
const students=["Ira Shah","Aarav Nair","Zoya Khan","Akash Rao","Tanvi Das","Kabir Jain"]
const tests=["Science II","Physics","Mathematics","Biology","Chemistry","English"]
const series=["SSC · Class 10","JEE Main","CBSE · Class 12","NEET UG","JEE Advanced","ICSE · Class 9"]
const names={boards:["CBSE","Maharashtra SSC","ICSE","ISC","Gujarat Board","NIOS"],subjects:tests,standards:["Class 8","Class 9","Class 10","Class 11","Class 12"],tests,"test-series":series,"question-papers":tests,students,submissions:students,payments:students}
const opts=series.map((title,i)=>({title,id:String(i)}))
const rows=(names[k]||[]).map((name,i)=>({id:String(i),name,subtitle:["students","submissions","payments"].includes(k)?name.split(" ")[0].toLowerCase()+"@example.org":k==="test-series"?"Mock series · 2026":k.includes("test")||k==="question-papers"?series[i]:"Academic catalogue",status:filters[k][i%filters[k].length],cells:({boards:["B0"+i],subjects:["S0"+i],standards:["C"+(8+i),String(i+1)],tests:["180 min","80","₹149"],"test-series":["8","₹499","Hidden"],"question-papers":["2026","80","180 min"],students:["2","3","10 Jun 2026"],payments:["ORD-240"+i,"₹499","12 Jun 2026"],submissions:[tests[i],"1","12 Jun 2026"]})[k]}))
const demo=students.slice(0,3).map((name,i)=>({id:String(i),title:name+" · "+tests[i]+" · Review required"}))
return <Frame preview={k as Section} name="Ananya Shah">{section==="overview"?<Dashboard data={{dates:Array.from({length:7},(_,i)=>"2026-06-"+(10+i)),income:[740000,1460000,1280000,2100000,1640000,2220000,2430000],enrolments:[14,29,25,42,33,44,49],counts:[11760000,236,84,12],previous:[9540000,210],queue:demo,recent:demo.map((x,i)=>({...x,title:students[i]+" · ₹499 · Completed"})),range:"7",start:"",end:""}}/>:section==="profile"?<Profile data={{name:"Ananya Shah",email:"ananya@example.org",createdAt:"2025-06-01",totalReviewsPerformed:64,phoneNumber:"",bio:"Academic coordinator"}}/>:section==="masters"&&!part?<Masters counts={[6,5,12]}/>:part&&section==="submissions"?<ReviewScreen data={{id:"1",name:students[0],test:"Class 10 · Science II",attempt:1,status:"Review required",url:"/samples/class-10-science-sample-answer-sheet.pdf",max:10,notes:"",history:["Run 1 · Review required"],version:"1",questions:["Correctly identifies the function of the nucleus.","Check the labels on the diagram."].map((feedback,i)=>({feedback,id:String(i),questionNumber:String(i+1),marksAwarded:5-i,maxMarks:5,adminNotes:null}))}}/>:part&&(k==="tests"||k==="test-series"||k==="question-papers")?<Editor kind={k} options={{subjects:tests,standards:names.standards,boards:names.boards,series:opts,tests:opts}} item={part==="new"?{}:{id:"1",title:names[k][0],standard:"Class 10",subject:"Science",price:14900,assigned:opts.slice(0,2)}}/>:<Records kind={k} data={{rows,page:1,query:"",sort:"newest",filter:"",total:rows.length}}/>}</Frame>}