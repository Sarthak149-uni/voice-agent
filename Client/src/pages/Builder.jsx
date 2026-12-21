import axios from 'axios';
import React, { useState } from 'react'
import { FiCopy, FiPlus, FiTrash2 } from 'react-icons/fi';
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



     const embedCode = `<script src="${CLIENT_URL}/assistant.js" data-api-url="${ServerUrl}" data-user-id="${user?.id}"></script>`;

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

  <script src="${CLIENT_URL}/assistant.js" data-user-id="${user?.id}"></script>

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

          <div className='rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-[#111d35] to-[#0c1428] p-6 shadow-xl'>
            <h2 className="text-lg font-semibold text-white">How does your assistant learn about your company?</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">It starts with your business details, then uses relevant text extracted from uploaded company documents. You control which documents are included.</p>
            {user?.isAdmin && <button type="button" onClick={()=>window.location.assign("/knowledge")} className="mt-4 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-3 text-sm font-semibold text-white">Manage private company documents ↗</button>}
            <ol className="mt-4 grid gap-3 text-sm text-slate-300 sm:grid-cols-3">
              <li className="rounded-xl border border-white/10 bg-white/[.03] p-3"><b className="text-cyan-200">1. Add details</b><p className="mt-1 text-slate-400">Name, services, website and contact details.</p></li>
              <li className="rounded-xl border border-white/10 bg-white/[.03] p-3"><b className="text-cyan-200">2. Upload files</b><p className="mt-1 text-slate-400">PDF, Word, Excel, CSV, JSON or text documents.</p></li>
              <li className="rounded-xl border border-white/10 bg-white/[.03] p-3"><b className="text-cyan-200">3. Ask and verify</b><p className="mt-1 text-slate-400">Gemini uses matching document passages and avoids inventing missing facts.</p></li>
            </ol>
          </div>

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
               {${user?.geminiStatus === "active" ? "A Gemini key is already configured. Leave this blank to keep it, or paste a replacement." : "Your key is encrypted on the server and is never returned to the browser."}} Quick setup: open Google AI Studio → Create API key → copy it → paste it here → Save Assistant.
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
