import axios from 'axios';
import React, { useEffect, useState } from 'react'
import { FiCopy, FiPlus, FiTrash2, FiFileText, FiUploadCloud } from 'react-icons/fi';
import { CLIENT_URL, ServerUrl } from '../App';
import toast from 'react-hot-toast';

const THEMES = [
  "light",
  "dark",
  "glass",
  "neon",
];

const TONES = [
  "friendly",
  "professional",
  "sales",
];

function Builder({user , setUser}) {

  const [editAssistant , setEditAssistant] = useState(!user?.isSetupComplete)

  const [assistantName , setAssistantName] = useState(user?.assistantName || "");

  const [businessName , setBusinessName] = useState(user?.businessName || "")
  
  const [businessType , setBusinessType] = useState(user?.businessType || "")

  const [businessDescription , setBusinessDescription] = useState(user?.businessDescription || "")
  const [businessWebsite, setBusinessWebsite] = useState(user?.businessWebsite || "https://sentroxai.com")
  const [businessContactEmail, setBusinessContactEmail] = useState(user?.businessContactEmail || "founder.sentrox@gmail.com")
  const [businessContactPhone, setBusinessContactPhone] = useState(user?.businessContactPhone || "")

  const [theme,setTheme] = useState(user?.theme || "dark")
  const [tone,setTone] = useState(user?.tone || "friendly")

  const [geminiApiKey , setGeminiApiKey] = useState(user?.geminiApiKey || "")

  const [pages, setPages] = useState(user?.pages || []);

  const [pageName, setPageName] = useState("");

  const [pagePath, setPagePath] = useState("");

  const [pageKeywords, setPageKeywords] = useState("");


  const [loading,setLoading]= useState(false)
  const [companyDocuments,setCompanyDocuments]=useState([])
  const [companyFile,setCompanyFile]=useState(null)
  const [uploadingDocument,setUploadingDocument]=useState(false)
  const [embedToken,setEmbedToken]=useState("")

  const loadCompanyDocuments=async()=>{
    try{
      const response=await axios.get(ServerUrl+"/api/knowledge/documents",{withCredentials:true})
      setCompanyDocuments(response.data.documents||[])
    }catch(error){console.error("Could not load company documents",error)}
  }
  useEffect(()=>{loadCompanyDocuments();axios.get(ServerUrl+"/api/user/embed-token").then(response=>setEmbedToken(response.data.embedToken)).catch(error=>console.error("Could not load embed token",error))},[])
  const uploadCompanyDocument=async()=>{
    if(!companyFile)return toast.error("Choose a company document first")
    const formData=new FormData()
    formData.append("file",companyFile)
    setUploadingDocument(true)
    try{
      const response=await axios.post(ServerUrl+"/api/knowledge/documents",formData,{withCredentials:true,headers:{"Content-Type":"multipart/form-data"}})
      toast.success(response.data.message||"Company document indexed")
      setCompanyFile(null)
      const picker=document.getElementById("builder-company-document")
      if(picker)picker.value=""
      await loadCompanyDocuments()
    }catch(error){toast.error(error.response?.data?.message||"Document upload failed")}
    finally{setUploadingDocument(false)}
  }
  const deleteCompanyDocument=async(id)=>{
    try{
      await axios.delete(ServerUrl+"/api/knowledge/documents/"+id,{withCredentials:true})
      setCompanyDocuments(items=>items.filter(item=>item.id!==id))
      toast.success("Document removed from your assistant knowledge")
    }catch(error){toast.error(error.response?.data?.message||"Could not delete document")}
  }

  const addPage = ()=>{
    if(!pageName || !pagePath) return;

    const newPage = {
      name:pageName,
      path:pagePath,
      keywords:pageKeywords.split(",").map((k) => k.trim()) 
      
    
    }

    setPages([...pages,newPage])

    setPageName("")
    setPagePath("")
    setPageKeywords("")
    
  }

  const removePage = (index) =>{
    const updatePages = pages.filter((_,i)=>i !== index)

    setPages(updatePages)
  }


  const saveAssistant = async () => {
    setLoading(true)
    try {
      const data={
        assistantName,
        businessName,
        businessType,
        businessDescription,
        businessWebsite,
        businessContactEmail,
        businessContactPhone,
        tone,
        theme,
        geminiApiKey,
        pages,
      }

      const res = await axios.post(ServerUrl + "/api/user/save-assistant" , data , {withCredentials:true})
      console.log(res.data)
      setUser(res.data.user)
      setEditAssistant(false)
      toast.success("Assistant Saved Successfully")
      setLoading(false)
    } catch (error) {
      toast.error("Failed to save assistant")
      console.log(error)
      setLoading(false)
    }
    
  }

    const remainingMessages =
    Math.max(
      0,
      (user?.requestLimit || 0) -
      (user?.totalMessages || 0)
    );

    const remainingDays =
    user?.proExpiresAt
      ? Math.max(
        0,
        Math.ceil(
          (
            new Date(
              user.proExpiresAt
            ) - new Date()
          ) /
          (1000 * 60 * 60 * 24)
        )
      )
      : 0;



     const embedCode = `<script src="${CLIENT_URL}/assistant.js" data-api-url="${ServerUrl}" data-embed-token="${embedToken}"></script>`;

  return (
    <div className='app-shell min-h-screen bg-[#070b18] px-4 py-8 text-slate-100'>
      <div className='max-w-4xl mx-auto'>
        <div className='mb-8'>
          <h2 className='text-3xl font-bold text-[#081028]'>
            Assistant Builder
          </h2>
          <p className='text-gray-500 mt-1'> Customize your virtual
            assistant</p>
        </div>

        {user.isSetupComplete && !editAssistant &&(
          <div className='bg-white rounded-3xl border border-gray-100 shadow-sm p-6 mb-6'>

           <p className="text-sm text-gray-400">
                Assistant
              </p>

              <h2 className="text-3xl font-bold text-[#081028] mt-1">
                {user.assistantName}
              </h2>

              <p className="text-gray-500 mt-3 leading-7">
                Your assistant is ready
                to use on your website.
              </p>

              <div className='grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6'>


                <div className='rounded-2xl border border-gray-100 bg-[#f8fafc] p-4'>
                  
                  <p className='text-sm text-gray-400'>Current Plan</p>
                  <h2 className='text-xl font-bold text-[#081028] mt-1 capitalize'>{user?.plan}</h2>
                </div>


                <div className='rounded-2xl border border-gray-100 bg-[#f8fafc] p-4'>
                  
                  <p className='text-sm text-gray-400'>Gemini Status</p>
                  <h2 className={`text-xl font-bold mt-1 capitalize ${user?.geminiStatus === "active"
                      ? "text-emerald-600"
                      : user?.geminiStatus === "invalid"
                        ? "text-red-500"
                        : "text-amber-500"
                    }`}>{user?.geminiStatus}</h2>
                </div>

                 <div className='rounded-2xl border border-gray-100 bg-[#f8fafc] p-4'>
                  
                  <p className='text-sm text-gray-400'>{user?.plan === "free"
                      ? "Messages Left"
                      : "Plan Expiry"}</p>
                  <h2 className='text-xl font-bold text-[#081028] mt-1 capitalize'>{user?.plan === "free"
                      ? remainingMessages
                      : `${remainingDays} Days`}</h2>
                </div>
              </div>

              <div className='mt-7'>

                <div className='mt-4 rounded-2xl bg-amber-50 border border-amber-200 p-4'>
                  <p className='text-sm font-semibold text-amber-900'>
                    Where to paste this script?
                  </p>
                  <p className='text-sm text-amber-700 mt-2 leading-6'>
                    Paste this script before the closing
                    {" "}
                    <span className="font-semibold">
                      {"</body>"}
                    </span>
                    {" "}
                    tag of your website HTML file.
                    <br />
                    <br />
                    Example:
                  </p>

                  <pre className='mt-3 bg-[#0b1020] text-emerald-400 rounded-xl p-3 text-xs font-mono overflow-x-auto'>
                     {`<body>

  Your Website Content

  <script src="${CLIENT_URL}/assistant.js" data-api-url="${ServerUrl}" data-embed-token="${embedToken}"></script>

</body>`}
                  </pre>
                </div>

                <p className='text-sm font-medium text-[#081028] mb-3 mt-3'>Embed Code</p>
              </div>

              <div className='relative'>
               <textarea readOnly value={embedCode} className='w-full h-20 bg-[#0b1020] text-emerald-400 rounded-2xl p-4 text-sm font-mono resize-none outline-none'/>
                <button onClick={()=>{
                  navigator.clipboard.writeText(embedCode);
                  toast.success("Copied")
                }} className='absolute top-4 right-4 w-10 h-10 rounded-xl bg-white flex items-center justify-center'><FiCopy/></button>
              </div>


              <button onClick={()=>setEditAssistant(true)} className='mt-6 h-12 px-6 rounded-2xl bg-gradient-to-r from-purple-500 to-emerald-500 text-white font-medium'>Edit Assistant</button>


          </div>

          
        )}

        {editAssistant && <div className='space-y-6'>

          <div className='bg-white rounded-3xl border border-gray-100 shadow-sm p-6'>
            <h2 className='text-lg font-semibold mb-5'>Basic Information</h2>

            <div className='space-y-4'>
              <input type="text" 
              onChange={(e)=>setAssistantName(e.target.value)}
              value={assistantName}
              placeholder="Assistant Name"
              className="w-full border border-gray-200 rounded-2xl px-4 py-3" />

              <input type="text" 
              onChange={(e)=>setBusinessName(e.target.value)}
              value={businessName}
              placeholder="Business Name"
              className="w-full border border-gray-200 rounded-2xl px-4 py-3" />

              <input type="text" 
              onChange={(e)=>setBusinessType(e.target.value)}
              value={businessType}
              placeholder="Business Type"
              className="w-full border border-gray-200 rounded-2xl px-4 py-3" />

              <input type="url" value={businessWebsite} onChange={(e)=>setBusinessWebsite(e.target.value)} placeholder="Official website (https://…)" className="w-full border border-gray-200 rounded-2xl px-4 py-3" />
              <input type="email" value={businessContactEmail} onChange={(e)=>setBusinessContactEmail(e.target.value)} placeholder="Public business contact email" className="w-full border border-gray-200 rounded-2xl px-4 py-3" />
              <input type="tel" value={businessContactPhone} onChange={(e)=>setBusinessContactPhone(e.target.value)} placeholder="Public phone (optional)" className="w-full border border-gray-200 rounded-2xl px-4 py-3" />

              <textarea type="text" 
              rows={4}
              onChange={(e)=>setBusinessDescription(e.target.value)}
              value={businessDescription}
              placeholder="Business Description"
              className="w-full border border-gray-200 rounded-2xl px-4 py-3 resize-none" />


            </div>
          </div>


          <section className='rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-[#111d35] to-[#0c1428] p-6 shadow-xl'>
            <div className='flex flex-wrap items-start justify-between gap-4'>
              <div><p className='text-xs font-semibold uppercase tracking-[.2em] text-cyan-300'>Assistant training</p><h2 className='mt-2 text-xl font-semibold text-white'>Teach your assistant about your company</h2><p className='mt-2 max-w-2xl text-sm leading-6 text-slate-400'>Upload your company profile, service catalogue, FAQs, policies, product sheets or other business documents. Your assistant uses this information to answer visitors with company-specific details.</p></div>
              <div className='rounded-2xl border border-cyan-300/20 bg-cyan-300/10 p-3 text-cyan-200'><FiUploadCloud size={25}/></div>
            </div>
            <div className='mt-5 rounded-2xl border border-white/10 bg-[#080f20]/80 p-4'>
              <label htmlFor='builder-company-document' className='mb-2 block text-sm font-semibold text-slate-200'>Upload company knowledge document</label>
              <p className='mb-3 text-xs leading-5 text-slate-400'>PDF, Word (DOCX), Excel (XLS/XLSX), CSV, JSON, TXT and Markdown · maximum 8 MB per file.</p>
              <div className='flex flex-col gap-3 sm:flex-row'><input id='builder-company-document' type='file' accept='.pdf,.docx,.xlsx,.xls,.csv,.json,.txt,.md' onChange={event=>setCompanyFile(event.target.files?.[0]||null)} className='min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0c1428] p-3 text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-violet-500/20 file:px-3 file:py-2 file:text-violet-200'/><button type='button' onClick={uploadCompanyDocument} disabled={!companyFile||uploadingDocument} className='inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50'>{uploadingDocument?'Processing…':<><FiUploadCloud/> Upload and train</>}</button></div>
              <p className='mt-3 text-xs text-slate-500'>Files are parsed into searchable passages. Each account can only view and manage its own uploaded documents. Scanned PDFs need OCR before upload.</p>
            </div>
            <div className='mt-5'><div className='mb-3 flex items-center justify-between gap-3'><h3 className='font-semibold text-white'>Your assistant's knowledge files</h3><span className='rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs text-cyan-200'>{companyDocuments.length} files</span></div>
              {companyDocuments.length===0?<div className='rounded-2xl border border-dashed border-white/15 px-4 py-7 text-center'><FiFileText className='mx-auto text-2xl text-slate-500'/><p className='mt-2 text-sm text-slate-300'>No company documents uploaded yet</p><p className='mt-1 text-xs text-slate-500'>Add a company PDF or document to give your assistant reliable business knowledge.</p></div>:<div className='space-y-2'>{companyDocuments.map(document=><div key={document.id} className='flex items-center gap-3 rounded-xl border border-white/10 bg-white/[.03] p-3'><FiFileText className='shrink-0 text-cyan-300'/><div className='min-w-0 flex-1'><p className='truncate text-sm font-medium text-slate-200'>{document.filename}</p><p className='text-xs text-slate-500'>{document.chunk_count||0} searchable passages · {new Date(document.created_at).toLocaleDateString()}</p></div><button type='button' onClick={()=>deleteCompanyDocument(document.id)} aria-label={'Remove '+document.filename} className='rounded-lg p-2 text-slate-400 hover:bg-red-400/10 hover:text-red-300'><FiTrash2/></button></div>)}</div>}
            </div>
            <div className='mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4'><p className='text-xs text-slate-400'>Your files are private to your account and are not shared with other customers.</p><button type='button' onClick={()=>window.location.assign("/knowledge")} className='text-sm font-semibold text-cyan-300 hover:text-cyan-200'>Open full knowledge workspace ↗</button></div>
          </section>

          <div className='bg-white rounded-3xl border border-gray-100 shadow-sm p-6'>
            <h2 className='text-lg font-semibold mb-5'>
              Appearance
            </h2>

            <div>
              <label  className='text-sm text-gray-600 mb-3 block'>Theme</label>

              <div className='grid grid-cols-2 sm:grid-cols-4 gap-3'>
                {THEMES.map((item)=>(
                  <button key={item}
                  onClick={()=>setTheme(item)}
                   className={`py-3 rounded-2xl border-2 capitalize ${theme === item
                        ? "border-purple-500 bg-purple-50 text-purple-700"
                        : "border-gray-200"
                        }`}>{item}
                  </button>
                ))}
              </div>
            </div>


            <div className='mt-6'>
              <label  className='text-sm text-gray-600 mb-3 block'>Assistant Tone</label>

              <div className='grid grid-cols-2 sm:grid-cols-3 gap-3'>
                {TONES.map((item)=>(
                  <button key={item}
                  onClick={()=>setTone(item)}
                   className={`py-3 rounded-2xl border-2 capitalize ${tone === item
                        ? "border-purple-500 bg-purple-50 text-purple-700"
                        : "border-gray-200"
                        }`}>{item}
                  </button>
                ))}
              </div>
            </div>

          </div>


          <div className='bg-white rounded-3xl border border-gray-100 shadow-sm p-6'>
            <div className='flex items-center justify-between mb-5 gap-4 flex-wrap'>
              <div>
                <h2 className='text-lg font-semibold'>
                  Gemini API KEY
                </h2>
                <p className='text-sm text-gray-400 mt-1'>
                  Create a free Gemini API key in Google AI Studio, then paste it here.
                </p>
              </div>

              <a href="https://aistudio.google.com/app/apikey"
              target='_blank'
              rel='noopener noreferrer'
              className='px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-emerald-500 text-white text-sm font-medium hover:scale-[1.02] transition-all cursor-pointer'>
                Get free Gemini API key
              </a>
            </div>

            <input type="password" 
            placeholder="AIza..."
            onChange={(e)=>setGeminiApiKey(e.target.value)}
            value={geminiApiKey}
            className="w-full border border-gray-200 rounded-2xl px-4 py-3" />

            <p className='text-xs text-gray-400 mt-3 leading-6'>
               {user?.geminiStatus === "active" ? "A Gemini key is already configured. Leave this blank to keep it, or paste a replacement." : "Your key is encrypted on the server and is never returned to the browser."} Quick setup: open Google AI Studio → Create API key → copy it → paste it here → Save Assistant.
            </p>
          </div>

          <div className='bg-white rounded-3xl border border-gray-100 shadow-sm p-6'>
            <div className='flex items-center justify-between mb-5 flex-wrap'>
              <div>
                <h2 className='text-lg font-semibold'>Navigation Pages</h2>
                <p className='text-sm text-gray-400'>
                  Assistant can redirect users
                </p>
              </div>

              <button onClick={addPage} className='flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-emerald-500 text-white text-sm'>
                <FiPlus/>Add
              </button>
            </div>

            <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
              <input type="text" placeholder='Page Name' className='border border-gray-200 rounded-2xl px-4 py-3'
              onChange={(e)=>setPageName(e.target.value)}
              value={[pageName]}/>

              <input type="text" placeholder='/pricing' className='border border-gray-200 rounded-2xl px-4 py-3'
              onChange={(e)=>setPagePath(e.target.value)}
              value={[pagePath]}/>

              <input type="text" placeholder='Pricing  Plan' className='border border-gray-200 rounded-2xl px-4 py-3'
              onChange={(e)=>setPageKeywords(e.target.value)}
              value={[pageKeywords]}/>
            </div>

            <div className='mt-5 space-y-3'>
              {
                pages.map((page,index)=>(
                  <div key={index}
                  className='flex items-center justify-between border border-gray-100 rounded-2xl p-4'>

                    <div>
                      <p className='font-medium'>{page.name}</p>
                      <p className='text-sm text-gray-400'>{page.path}</p>
                  
                    </div>
                    <button onClick={()=>removePage(index)} className='text-red-500'>
                      <FiTrash2/>

                    </button>
                  </div>
                ))
              }
            </div>
          </div>

          <button onClick={saveAssistant} 
          disabled={loading || 
             !assistantName ||
        !businessName  ||
        !businessType ||
        !businessDescription ||
        !geminiApiKey} className='w-full h-14 rounded-2xl bg-gradient-to-r from-purple-500 to-emerald-500 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed'>
            {
              loading ? "Saving..." : user.isSetupComplete ? "Update Assistant" : "Save Assistant"
            }
          </button>

        </div>}

      </div>
      
    </div>
  )
}

export default Builder
